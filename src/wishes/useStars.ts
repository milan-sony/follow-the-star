"use client";

/**
 * The shared wish sky. Approved wishes are loaded from /api/stars, then kept live with a
 * Supabase Realtime subscription to `public_stars` (the public projection: no internal ids,
 * no moderation data). If realtime is unavailable or drops, it falls back to polling.
 */
import { create } from "zustand";
import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";

export interface Star {
  id: string;
  name: string | null;
  message: string;
  category: string;
  featured: boolean;
  approvedAt: string;
  /** set on stars that arrived while the sky was open, for the appear animation */
  fresh?: boolean;
}

export type SkyStatus = "idle" | "loading" | "live" | "polling" | "offline" | "unconfigured";

interface StarStore {
  stars: Star[];
  total: number;
  status: SkyStatus;
  lastUpdated: number | null;
  setAll: (stars: Star[], total: number) => void;
  upsert: (s: Star) => void;
  remove: (id: string) => void;
}

export const useStars = create<StarStore>((set) => ({
  stars: [],
  total: 0,
  status: "idle",
  lastUpdated: null,
  setAll: (stars, total) => set({ stars, total, lastUpdated: Date.now() }),
  upsert: (s) =>
    set((st) => {
      const exists = st.stars.some((x) => x.id === s.id);
      const stars = exists ? st.stars.map((x) => (x.id === s.id ? { ...x, ...s, fresh: x.fresh } : x)) : [{ ...s, fresh: true }, ...st.stars];
      return { stars, total: exists ? st.total : st.total + 1, lastUpdated: Date.now() };
    }),
  remove: (id) =>
    set((st) => (st.stars.some((x) => x.id === id) ? { stars: st.stars.filter((x) => x.id !== id), total: Math.max(0, st.total - 1), lastUpdated: Date.now() } : st)),
}));

const POLL_MS = 45_000;
/** Even while live, re-sync now and then: Realtime does not reliably deliver DELETE events to
 *  anonymous subscribers, so this is what removes hidden/deleted wishes (within a minute). */
const RESYNC_MS = 60_000;
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

let client: SupabaseClient | null = null;
let channel: RealtimeChannel | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let resyncTimer: ReturnType<typeof setInterval> | null = null;
const onVisible = () => {
  if (document.visibilityState === "visible") void refreshStars();
};
let users = 0;

function setStatus(status: SkyStatus) {
  useStars.setState({ status });
}

export async function refreshStars(): Promise<boolean> {
  try {
    const res = await fetch("/api/stars", { cache: "no-store", headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { stars: Star[]; total: number; configured: boolean };
    if (!data.configured) {
      setStatus("unconfigured");
      return false;
    }
    // keep the "fresh" flag on stars already marked
    const fresh = new Set(useStars.getState().stars.filter((s) => s.fresh).map((s) => s.id));
    useStars.getState().setAll(
      data.stars.map((s) => (fresh.has(s.id) ? { ...s, fresh: true } : s)),
      data.total,
    );
    return true;
  } catch {
    if (useStars.getState().stars.length === 0) setStatus("offline");
    return false;
  }
}

function startPolling() {
  if (pollTimer) return;
  if (useStars.getState().status !== "unconfigured") setStatus("polling");
  pollTimer = setInterval(() => {
    if (document.visibilityState === "visible") void refreshStars();
  }, POLL_MS);
}

function stopPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = null;
}

type Row = { public_id: string; display_name: string | null; message: string; category: string; featured: boolean; approved_at: string };
const toStar = (r: Row): Star => ({ id: r.public_id, name: r.display_name, message: r.message, category: r.category, featured: !!r.featured, approvedAt: r.approved_at });

function subscribe() {
  if (!URL || !KEY) {
    startPolling();
    return;
  }
  try {
    client ??= createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    channel = client
      .channel("public-stars")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "public_stars" }, (p) => useStars.getState().upsert(toStar(p.new as Row)))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "public_stars" }, (p) => useStars.getState().upsert(toStar(p.new as Row)))
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "public_stars" }, (p) => {
        const id = (p.old as Partial<Row>).public_id;
        if (id) useStars.getState().remove(id);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          stopPolling();
          setStatus("live");
          void refreshStars(); // catch anything approved between the first load and subscribing
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          startPolling();
        }
      });
  } catch {
    startPolling();
  }
}

/** Start (ref-counted) live updates; returns a stop function. */
export function connectSky(): () => void {
  users++;
  if (users === 1) {
    resyncTimer = setInterval(() => {
      if (!pollTimer && document.visibilityState === "visible") void refreshStars();
    }, RESYNC_MS);
    document.addEventListener("visibilitychange", onVisible);
    if (useStars.getState().status === "idle") setStatus("loading");
    void refreshStars().then((ok) => {
      if (users === 0) return;
      if (ok || useStars.getState().status !== "unconfigured") subscribe();
    });
  }
  return () => {
    users = Math.max(0, users - 1);
    if (users === 0) {
      stopPolling();
      if (resyncTimer) clearInterval(resyncTimer);
      resyncTimer = null;
      document.removeEventListener("visibilitychange", onVisible);
      if (channel && client) void client.removeChannel(channel);
      channel = null;
      if (useStars.getState().status !== "unconfigured") setStatus("idle");
    }
  };
}

/**
 * Stable sky position for a star (0..1 in both axes), derived only from its public id, so
 * stars never move when others arrive or leave. Uniform over an ellipse around the Star of
 * Bethlehem, with a clear ring kept around the Star itself.
 */
export function starPosition(id: string): { x: number; y: number; size: number; delay: number; flare: boolean; speed: number } {
  const rnd = (seed: number) => {
    let h = 2166136261 ^ seed;
    for (let i = 0; i < id.length; i++) {
      h ^= id.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  };
  const a = rnd(1) * Math.PI * 2;
  const rad = Math.sqrt(0.04 + 0.96 * rnd(2)); // keep out of the Star's own glow
  return {
    x: 0.5 + Math.cos(a) * rad * 0.47,
    y: 0.4 + Math.sin(a) * rad * 0.34,
    // many small stars, fewer big ones (like a real night sky)
    size: 0.5 + Math.pow(rnd(3), 2) * 1.5,
    delay: rnd(4) * 5,
    flare: rnd(5) < 0.18,
    speed: 2.6 + rnd(6) * 4.4,
  };
}

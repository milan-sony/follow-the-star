"use client";

/**
 * "Share your light" form and the accessible "Browse wishes" list. Rendered at the game root
 * so the crib scene and the finale can both open them. Visitor text is rendered as plain
 * React text only.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/src/state/store";
import { Modal } from "@/src/game/Overlays";
import { Button } from "@/src/ui/kit";
import { audio } from "@/src/audio/engine";
import { CATEGORY_LABEL, MESSAGE_MAX, NAME_MAX, WISH_CATEGORIES, wishInputSchema, moderate, type WishCategory } from "./schema";
import { connectSky, useStars } from "./useStars";
import s from "./wishes.module.css";

export const SUCCESS_TEXT = "Thank you for sharing your light. Your Christmas wish has been received and is awaiting approval.";

type Phase = { kind: "checking" } | { kind: "edit" } | { kind: "sending" } | { kind: "done" } | { kind: "shared" } | { kind: "error"; message: string };

export const ALREADY_TEXT = "You’ve already shared your Christmas wish. Each visitor can add one light to the sky, so every voice has room to shine.";

export function WishForm() {
  const open = useGame((st) => st.ui.wishForm);
  if (!open) return null;
  return <WishFormDialog />;
}

function WishFormDialog() {
  const close = () => useGame.getState().setUi({ wishForm: false });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<WishCategory>("general");
  const [website, setWebsite] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const [touched, setTouched] = useState(false);
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = performance.now();
    // one wish per visitor: ask the server whether this browser has already shared one
    let alive = true;
    fetch("/api/wishes", { headers: { accept: "application/json" }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { shared: false }))
      .catch(() => ({ shared: false }))
      .then((d: { shared?: boolean }) => alive && setPhase(d.shared ? { kind: "shared" } : { kind: "edit" }));
    return () => {
      alive = false;
    };
  }, []);

  const localError = useMemo(() => {
    const p = wishInputSchema.safeParse({ name, message, category, website: "", elapsedMs: 99_999 });
    if (!p.success) return p.error.issues[0]?.message ?? "Please check your wish.";
    const m = moderate({ name: p.data.name, message: p.data.message });
    return m.action === "reject" ? m.message : null;
  }, [name, message, category]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (localError || phase.kind === "sending") return;
    setPhase({ kind: "sending" });
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ name, message, category, website, elapsedMs: Math.round(performance.now() - openedAt.current) }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string };
      if (data.code === "already-shared") {
        setPhase({ kind: "shared" });
      } else if (res.ok && data.ok) {
        setPhase({ kind: "done" });
        useGame.getState().markWishSubmitted();
        audio.sfx("reward");
      } else {
        setPhase({ kind: "error", message: data.error ?? "We couldn’t send your wish just now. Please try again in a moment." });
      }
    } catch {
      setPhase({ kind: "error", message: "You seem to be offline. Your wish hasn’t been sent — please try again when you’re connected." });
    }
  };

  if (phase.kind === "done") {
    return (
      <Modal title="Your light is shining" onClose={close} testId="wish-form">
        <div className={s.done} role="status" data-testid="wish-success">
          <svg viewBox="-40 -40 80 80" width="88" height="88" aria-hidden="true" className={s.doneStar}>
            <circle r="34" fill="url(#g-starglow)" />
            <path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#fff4de" />
          </svg>
          <p className={s.doneText}>{SUCCESS_TEXT}</p>
          <p className={s.hint}>Every wish is read by a person before it joins the sky. Thank you for your patience.</p>
          <div className={s.actions}>
            <Button onClick={close} data-autofocus>
              Back to the sky
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  if (phase.kind === "shared") {
    return (
      <Modal title="Your light is already shining" onClose={close} testId="wish-form">
        <div className={s.done} role="status" data-testid="wish-already">
          <svg viewBox="-40 -40 80 80" width="88" height="88" aria-hidden="true" className={s.doneStar}>
            <circle r="34" fill="url(#g-starglow)" />
            <path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#fff4de" />
          </svg>
          <p className={s.doneText}>{ALREADY_TEXT}</p>
          <p className={s.hint}>If your wish is still waiting, a moderator will read it soon.</p>
          <div className={s.actions}>
            <Button variant="ghost" onClick={() => useGame.getState().setUi({ wishForm: false, wishList: true })}>
              Browse wishes
            </Button>
            <Button onClick={close} data-autofocus>
              Back to the sky
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  if (phase.kind === "checking") {
    return (
      <Modal title="Share your light" onClose={close} testId="wish-form">
        <p className={s.hint} role="status">Preparing the wishing crib…</p>
      </Modal>
    );
  }

  const showError = touched && localError;
  return (
    <Modal title="Share your light" onClose={close} testId="wish-form">
      <form className={s.form} onSubmit={submit} noValidate>
        <p className={s.lead}>Add a Christmas wish, prayer, hope, blessing or greeting. Once approved, it becomes a star in the sky above the stable.</p>

        <label className={s.label} htmlFor="wish-message">
          Your wish <span className={s.req}>(required)</span>
        </label>
        <textarea
          id="wish-message"
          className={s.textarea}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MESSAGE_MAX + 20}
          rows={4}
          required
          aria-invalid={!!showError}
          aria-describedby="wish-count wish-error"
          placeholder="May this Christmas bring peace to every home…"
          data-autofocus
          data-testid="wish-message"
        />
        <div className={s.counterRow}>
          <span id="wish-count" className={`${s.counter} ${message.length > MESSAGE_MAX ? s.over : ""}`} aria-live="polite">
            {message.length} / {MESSAGE_MAX}
          </span>
        </div>

        <div className={s.row}>
          <div className={s.col}>
            <label className={s.label} htmlFor="wish-name">
              Your name <span className={s.opt}>(optional)</span>
            </label>
            <input id="wish-name" className={s.input} value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX + 10} autoComplete="given-name" placeholder="First name or leave blank" data-testid="wish-name" />
          </div>
          <div className={s.col}>
            <label className={s.label} htmlFor="wish-category">
              Category <span className={s.opt}>(optional)</span>
            </label>
            <select id="wish-category" className={s.input} value={category} onChange={(e) => setCategory(e.target.value as WishCategory)} data-testid="wish-category">
              {WISH_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* honeypot — hidden from people and assistive tech */}
        <div className={s.hp} aria-hidden="true">
          <label htmlFor="wish-website">Website</label>
          <input id="wish-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>

        <p id="wish-error" className={s.error} role={showError || phase.kind === "error" ? "alert" : undefined}>
          {showError ? localError : phase.kind === "error" ? phase.message : ""}
        </p>

        <p className={s.privacy}>
          <strong>Privacy:</strong> your wish and optional name will be shown publicly once approved. Please don’t include contact details or anything private. We don’t
          store your IP address, only a one-way code used to prevent spam. Each visitor can share one wish, so this browser keeps a small random code (a cookie, no
          personal details) for that purpose only.
        </p>

        <div className={s.actions}>
          <Button type="button" variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={phase.kind === "sending"} data-testid="wish-submit">
            {phase.kind === "sending" ? "Sending…" : "Send my wish ✦"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function WishList() {
  const open = useGame((st) => st.ui.wishList);
  if (!open) return null;
  return <WishListDialog />;
}

function WishListDialog() {
  const close = () => useGame.getState().setUi({ wishList: false });
  const { stars, total, status } = useStars();
  const [filter, setFilter] = useState<"all" | WishCategory>("all");
  useEffect(() => connectSky(), []);
  const shown = filter === "all" ? stars : stars.filter((x) => x.category === filter);
  return (
    <Modal title="Wishes in the sky" onClose={close} wide testId="wish-list">
      <div className={s.listHead}>
        <p className={s.count} aria-live="polite">
          <strong>{total}</strong> {total === 1 ? "star is" : "stars are"} shining
          <SkyStatusNote status={status} />
        </p>
        <label className={s.filter}>
          <span>Show</span>
          <select className={s.input} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} data-autofocus>
            <option value="all">All wishes</option>
            {WISH_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <Button
          onClick={() => {
            useGame.getState().setUi({ wishList: false, wishForm: true });
          }}
        >
          Share your light ✦
        </Button>
      </div>
      {status === "unconfigured" ? (
        <p className={s.empty}>The shared wishing sky isn’t connected on this copy of the site yet.</p>
      ) : status === "offline" && stars.length === 0 ? (
        <p className={s.empty}>We couldn’t reach the wishing sky. Please check your connection — we’ll keep trying.</p>
      ) : shown.length === 0 ? (
        <p className={s.empty}>{status === "loading" ? "Gathering the stars…" : "No wishes here yet. Yours could be the first light."}</p>
      ) : (
        <ul className={s.wishes} data-testid="wish-items">
          {shown.map((w) => (
            <li key={w.id} className={`${s.wish} ${w.featured ? s.featured : ""}`}>
              <p className={s.wishText}>{w.message}</p>
              <p className={s.wishMeta}>
                {w.name ? <span>— {w.name}</span> : <span>— A fellow traveller</span>}
                <span className={s.tag}>{CATEGORY_LABEL[w.category as WishCategory] ?? "Wish"}</span>
                {w.featured && <span className={s.tag}>✦ Featured</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
      {total > stars.length && <p className={s.hint}>Showing the {stars.length} most recent of {total} wishes.</p>}
    </Modal>
  );
}

export function SkyStatusNote({ status }: { status: ReturnType<typeof useStars.getState>["status"] }) {
  const text = status === "live" ? "Live" : status === "polling" ? "Refreshing every minute" : status === "offline" ? "Offline" : null;
  if (!text) return null;
  return (
    <span className={`${s.status} ${status === "live" ? s.live : ""}`} title={status === "live" ? "New stars appear as soon as they’re approved" : undefined}>
      {text}
    </span>
  );
}

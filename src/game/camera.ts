/**
 * Camera for a 2.5D scene. Layers are DOM elements transformed imperatively every frame
 * (no React re-render), each with its own parallax factor. A module-level singleton lets
 * hotspots, hints and HUD buttons move the camera without prop drilling.
 */

export const VIEW_W = 1920;
export const VIEW_H = 1080;

export interface CamState {
  x: number; // world point at screen centre
  y: number;
  zoom: number; // 1 = default framing
}

interface LayerReg {
  el: HTMLElement;
  depth: number;
}

type FrameListener = (cam: CamState, scale: number, vw: number, vh: number) => void;

class Camera {
  world = { w: VIEW_W, h: VIEW_H };
  cam: CamState = { x: VIEW_W / 2, y: VIEW_H / 2, zoom: 1 };
  vw = 1920;
  vh = 1080;
  minZoom = 1;
  maxZoom = 1.7;
  private layers = new Set<LayerReg>();
  private listeners = new Set<FrameListener>();
  private tween: { from: CamState; to: CamState; t0: number; dur: number; done?: () => void } | null = null;
  private raf = 0;
  private dirty = true;
  private vel = { x: 0, y: 0 };
  reducedMotion = false;
  /** pixels moved during the current pointer press; >6 means it was a drag, not a click */
  dragDistance = 0;

  setWorld(w: number, h: number, start: CamState) {
    this.world = { w, h };
    this.cam = { ...start };
    this.tween = null;
    this.vel = { x: 0, y: 0 };
    this.clamp();
    this.dirty = true;
  }

  setViewport(vw: number, vh: number) {
    // A hidden or detached element reports 0×0 — ignore it, or clamping collapses the camera to a corner.
    if (vw < 1 || vh < 1) return;
    this.vw = vw;
    this.vh = vh;
    this.clamp();
    this.dirty = true;
  }

  scale(zoom = this.cam.zoom) {
    const base = Math.max(this.vh / VIEW_H, this.vw / VIEW_W);
    const cover = Math.max(this.vw / this.world.w, this.vh / this.world.h);
    return Math.max(base * zoom, cover);
  }

  private clamp(c: CamState = this.cam) {
    c.zoom = Math.min(this.maxZoom, Math.max(this.minZoom, c.zoom));
    const s = this.scale(c.zoom);
    const hw = this.vw / (2 * s);
    const hh = this.vh / (2 * s);
    c.x = Math.min(this.world.w - hw, Math.max(hw, c.x));
    c.y = Math.min(this.world.h - hh, Math.max(hh, c.y));
    return c;
  }

  register(el: HTMLElement, depth: number) {
    const reg = { el, depth };
    this.layers.add(reg);
    this.dirty = true;
    this.ensureLoop();
    return () => {
      this.layers.delete(reg);
    };
  }

  onFrame(fn: FrameListener) {
    this.listeners.add(fn);
    this.ensureLoop();
    return () => {
      this.listeners.delete(fn);
    };
  }

  panBy(dxScreen: number, dyScreen: number) {
    this.tween = null;
    const s = this.scale();
    this.cam.x -= dxScreen / s;
    this.cam.y -= dyScreen / s;
    this.clamp();
    this.dirty = true;
    this.ensureLoop();
  }

  fling(vx: number, vy: number) {
    if (this.reducedMotion) return;
    this.vel = { x: vx, y: vy };
    this.ensureLoop();
  }

  zoomAt(factor: number, sx = this.vw / 2, sy = this.vh / 2) {
    this.tween = null;
    const s0 = this.scale();
    const wx = this.cam.x + (sx - this.vw / 2) / s0;
    const wy = this.cam.y + (sy - this.vh / 2) / s0;
    this.cam.zoom *= factor;
    this.clamp();
    const s1 = this.scale();
    this.cam.x = wx - (sx - this.vw / 2) / s1;
    this.cam.y = wy - (sy - this.vh / 2) / s1;
    this.clamp();
    this.dirty = true;
    this.ensureLoop();
  }

  flyTo(x: number, y: number, zoom = this.cam.zoom, dur = 1100, done?: () => void) {
    const to = this.clamp({ x, y, zoom });
    if (this.reducedMotion) dur = 0;
    this.vel = { x: 0, y: 0 };
    this.tween = { from: { ...this.cam }, to, t0: performance.now(), dur, done };
    this.ensureLoop();
  }

  /** Pan only if the world point is near or beyond the screen edge. */
  ensureVisible(x: number, y: number, margin = 160) {
    const s = this.scale();
    const sx = (x - this.cam.x) * s + this.vw / 2;
    const sy = (y - this.cam.y) * s + this.vh / 2;
    if (sx < margin || sx > this.vw - margin || sy < margin || sy > this.vh - margin) this.flyTo(x, y, this.cam.zoom, 700);
  }

  worldToScreen(x: number, y: number) {
    const s = this.scale();
    return { x: (x - this.cam.x) * s + this.vw / 2, y: (y - this.cam.y) * s + this.vh / 2 };
  }

  private ensureLoop() {
    if (this.raf || typeof window === "undefined") return;
    const step = (now: number) => {
      this.raf = 0;
      let active = false;
      if (this.tween) {
        const { from, to, t0, dur, done } = this.tween;
        const k = dur <= 0 ? 1 : Math.min(1, (now - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        this.cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, zoom: from.zoom + (to.zoom - from.zoom) * e };
        this.clamp();
        this.dirty = true;
        if (k >= 1) {
          this.tween = null;
          done?.();
        } else active = true;
      } else if (Math.abs(this.vel.x) + Math.abs(this.vel.y) > 0.05) {
        this.panBy(this.vel.x * 16, this.vel.y * 16);
        this.vel.x *= 0.9;
        this.vel.y *= 0.9;
        active = true;
      }
      if (this.dirty) {
        this.apply();
        this.dirty = false;
      }
      if (active || this.listeners.size > 0) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  private apply() {
    const s = this.scale();
    const { w, h } = this.world;
    for (const { el, depth } of this.layers) {
      const cx = w / 2 + (this.cam.x - w / 2) * depth;
      const cy = h / 2 + (this.cam.y - h / 2) * depth;
      const tx = this.vw / 2 - cx * s;
      const ty = this.vh / 2 - cy * s;
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }
    for (const fn of this.listeners) fn(this.cam, s, this.vw, this.vh);
  }

  /** Force a redraw (e.g. after layers mount). */
  refresh() {
    this.dirty = true;
    this.ensureLoop();
  }
}

export const camera = new Camera();

/** World positions of hidden-object items, used by the hint button. */
export const huntPositions = new Map<string, { x: number; y: number }>();

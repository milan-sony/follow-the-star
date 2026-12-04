"use client";

/**
 * Decorative night sky drawn on a canvas: gradient, milky haze, twinkling stars and the
 * occasional shooting star. Moves slightly with the camera for depth. Purely visual.
 */
import { useEffect, useRef } from "react";
import { camera } from "@/src/game/camera";

interface Star {
  x: number; // 0..1 of sky width
  y: number; // 0..1 of sky height
  r: number;
  a: number;
  sp: number;
  ph: number;
  warm: boolean;
}

export interface SkyTheme {
  top: string;
  mid: string;
  horizon: string;
  /** fraction of the screen height where the horizon glow sits */
  horizonAt?: number;
  density?: number;
  haze?: boolean;
}

export const SKY_NIGHT: SkyTheme = { top: "#03061a", mid: "#0b1433", horizon: "#24306a", horizonAt: 0.85, density: 1, haze: true };

export default function StarField({ theme = SKY_NIGHT, parallax = 0.12, reducedMotion = false }: { theme?: SkyTheme; parallax?: number; reducedMotion?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShoot = performance.now() + 6000 + Math.random() * 8000;
    let seed = 1234567;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      seed = 1234567;
      const count = Math.round(((w * h) / 2600) * (theme.density ?? 1));
      stars = Array.from({ length: count }, () => {
        const big = rand() < 0.06;
        return {
          x: rand() * 1.2 - 0.1,
          y: Math.pow(rand(), 1.35) * 0.95,
          r: big ? 1.1 + rand() * 1.1 : 0.35 + rand() * 0.75,
          a: 0.35 + rand() * 0.65,
          sp: 0.4 + rand() * 1.6,
          ph: rand() * Math.PI * 2,
          warm: rand() < 0.25,
        };
      });
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, theme.top);
      g.addColorStop(0.55, theme.mid);
      g.addColorStop(theme.horizonAt ?? 0.85, theme.horizon);
      g.addColorStop(1, theme.horizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const ox = -(camera.cam.x - camera.world.w / 2) * parallax * camera.scale() * 0.5;
      const oy = -(camera.cam.y - camera.world.h / 2) * parallax * camera.scale() * 0.5;

      if (theme.haze) {
        // a soft diagonal milky band
        ctx.save();
        ctx.translate(w * 0.5 + ox * 0.5, h * 0.3 + oy * 0.5);
        ctx.rotate(-0.35);
        const hz = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.6);
        hz.addColorStop(0, "rgba(150,165,230,0.10)");
        hz.addColorStop(1, "rgba(150,165,230,0)");
        ctx.scale(1, 0.18);
        ctx.fillStyle = hz;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const t = now / 1000;
      for (const s of stars) {
        const x = ((s.x * w + ox) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
        const y = s.y * h + oy;
        if (y < -4 || y > h) continue;
        const tw = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * s.sp + s.ph);
        const fade = Math.min(1, (1 - s.y) * 1.6); // dimmer near horizon
        ctx.globalAlpha = s.a * tw * fade;
        ctx.fillStyle = s.warm ? "#ffe9b8" : "#e8eeff";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.2) {
          ctx.globalAlpha *= 0.35;
          ctx.fillRect(x - s.r * 3, y - 0.3, s.r * 6, 0.6);
          ctx.fillRect(x - 0.3, y - s.r * 3, 0.6, s.r * 6);
        }
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        if (!shooting && now > nextShoot) {
          shooting = { x: Math.random() * w * 0.7 + w * 0.15, y: Math.random() * h * 0.25, vx: 7 + Math.random() * 4, vy: 2.5 + Math.random() * 2, life: 1 };
          nextShoot = now + 9000 + Math.random() * 14000;
        }
        if (shooting) {
          const s = shooting;
          const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
          grad.addColorStop(0, `rgba(255,244,214,${0.9 * s.life})`);
          grad.addColorStop(1, "rgba(255,244,214,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
          ctx.stroke();
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.02;
          if (s.life <= 0) shooting = null;
        }
      }
    };

    resize();
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30fps is plenty for twinkling
      last = now;
      draw(now);
    };
    raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const vis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [theme, parallax, reducedMotion]);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

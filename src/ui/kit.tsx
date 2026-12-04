"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { audio } from "@/src/audio/engine";
import s from "./kit.module.css";

type Variant = "gold" | "ghost" | "quiet";

export function Button({ variant = "gold", className, children, onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`${s.btn} ${s[variant]} ${className ?? ""}`}
      onClick={(e) => {
        audio.sfx("click");
        onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, children, active, className, onClick, shortcut, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean; shortcut?: string }) {
  return (
    <button
      type="button"
      aria-label={shortcut ? `${label} (${shortcut})` : label}
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-pressed={active}
      {...rest}
      className={`${s.icon} ${active ? s.iconActive : ""} ${className ?? ""}`}
      onClick={(e) => {
        audio.sfx("click");
        onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}

/** Keep keyboard focus inside a dialog; Escape calls onClose; focus returns on unmount. */
/** Open dialogs, topmost last. */
const dialogStack: HTMLElement[] = [];

export function useDialog(onClose: () => void, returnTo?: HTMLElement | SVGElement | null) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const prev = (returnTo ?? document.activeElement) as HTMLElement | null;
    const first = root.querySelector<HTMLElement>("[data-autofocus]") ?? root;
    first.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      // only the topmost dialog reacts
      if (dialogStack[dialogStack.length - 1] !== root) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')).filter(
        (el) => el.offsetParent !== null || el instanceof SVGElement,
      );
      if (items.length === 0) return;
      const a = items[0];
      const b = items[items.length - 1];
      // focus fell out of the dialog (e.g. the focused button unmounted): bring it back in
      if (!root.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? b : a).focus();
      } else if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    };
    dialogStack.push(root);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      const i = dialogStack.lastIndexOf(root);
      if (i >= 0) dialogStack.splice(i, 1);
      if (prev && typeof prev.focus === "function" && document.contains(prev)) prev.focus({ preventScroll: true });
    };
    // run once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className={s.close} aria-label={label} title={`${label} (Esc)`} onClick={onClick}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        <path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function Ornament() {
  return (
    <svg className={s.ornament} viewBox="0 0 120 12" aria-hidden="true">
      <path d="M0 6 H48 M72 6 H120" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M60 0 L62 4 L66 6 L62 8 L60 12 L58 8 L54 6 L58 4 Z" fill="currentColor" />
    </svg>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className={s.kbd}>{children}</kbd>;
}

export function Slider({ label, value, onChange, id }: { label: string; value: number; onChange: (v: number) => void; id: string }) {
  return (
    <div className={s.slider}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={0} max={100} step={5} value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} />
      <output htmlFor={id}>{Math.round(value * 100)}%</output>
    </div>
  );
}

export function Toggle({ label, checked, onChange, id }: { label: string; checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <label className={s.toggle} htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={s.track} aria-hidden="true">
        <span className={s.thumb} />
      </span>
      <span>{label}</span>
    </label>
  );
}

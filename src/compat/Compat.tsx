"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import styles from "./Compat.module.css";

/**
 * Branded desktop-compatibility page shown on phones and tablets.
 * It intentionally imports nothing from the game so no game code is downloaded.
 */
export default function Compat() {
  const url = useSyncExternalStore(noopSubscribe, cleanUrl, () => "");
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 320,
      color: { dark: "#0b1433", light: "#fff4de" },
      errorCorrectionLevel: "M",
    })
      .then(setQr)
      .catch(() => setQr(null));
  }, [url]);

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("copy failed");
      }
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied("idle"), 3500);
  }

  return (
    <main className={styles.page} data-testid="compat-page">
      <div className={styles.sky} aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            className={styles.star}
            style={{ left: `${s[0]}%`, top: `${s[1]}%`, animationDelay: `${s[2]}s`, transform: `scale(${s[3]})` }}
          />
        ))}
      </div>

      <div className={styles.content}>
        <header className={styles.header}>
          <h1 className={styles.title}>FOLLOW THE STAR</h1>
          <p className={styles.subtitle}>A Living Bethlehem Experience</p>
        </header>

        <LaptopIllustration />

        <h2 className={styles.headline}>Your journey to Bethlehem deserves a bigger screen!</h2>
        <p className={styles.body}>
          This interactive Christmas experience is designed for laptops and desktop computers. Please open this website
          on a laptop or desktop to explore the complete Bethlehem village, discover the Christmas story, solve
          interactive puzzles, and experience the journey.
        </p>
        <p className={styles.cta}>Please switch to a laptop or desktop to continue your journey.</p>

        <div className={styles.share}>
          <button type="button" className={styles.copy} onClick={copy} disabled={!url}>
            {copied === "ok" ? "Link copied ✓" : copied === "fail" ? "Couldn’t copy — long-press the link below" : "Copy website link"}
          </button>
          <p className={styles.url} aria-label="Website address">
            {url}
          </p>
          {qr && (
            <figure className={styles.qr}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} width={160} height={160} alt="QR code for this website. Scan it with a computer’s camera, or open the link on a laptop." />
              <figcaption>Or scan to open the same link elsewhere</figcaption>
            </figure>
          )}
        </div>
        <p className={styles.live} role="status" aria-live="polite">
          {copied === "ok" ? "The website link has been copied to your clipboard." : ""}
        </p>
      </div>
    </main>
  );
}

// [left %, top %, delay s, scale]
const STARS: [number, number, number, number][] = [
  [6, 8, 0.2, 0.8], [14, 22, 1.4, 0.6], [22, 6, 2.2, 1], [31, 15, 0.7, 0.7], [44, 4, 1.8, 0.9],
  [57, 12, 0.4, 0.6], [66, 5, 2.6, 0.8], [75, 18, 1.1, 1], [86, 9, 0.9, 0.7], [93, 24, 2.0, 0.6],
  [9, 38, 1.6, 0.5], [90, 44, 0.3, 0.6], [4, 62, 2.4, 0.5], [96, 70, 1.2, 0.6], [18, 52, 0.6, 0.4],
  [82, 58, 1.9, 0.5], [38, 28, 2.8, 0.5], [62, 30, 1.5, 0.5], [50, 20, 0.1, 0.4], [27, 40, 2.1, 0.4],
];

function LaptopIllustration() {
  return (
    <svg className={styles.illustration} viewBox="0 0 360 230" role="img" aria-label="A laptop showing Bethlehem under the shining Star">
      <defs>
        <radialGradient id="cg-star" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8e1" />
          <stop offset="35%" stopColor="#f6d27a" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#e8b84a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cg-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1433" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="cg-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9b98c" />
          <stop offset="100%" stopColor="#a88458" />
        </linearGradient>
      </defs>
      {/* Star above the laptop */}
      <circle cx="180" cy="28" r="26" fill="url(#cg-star)" className={styles.pulse} />
      <path d="M180 10 L183 25 L198 28 L183 31 L180 46 L177 31 L162 28 L177 25 Z" fill="#fff8e1" />
      <path d="M180 46 L180 66" stroke="#f6d27a" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="2 4" />
      {/* Screen */}
      <rect x="70" y="62" width="220" height="134" rx="10" fill="#1a1f33" stroke="#e8b84a" strokeOpacity="0.5" />
      <rect x="80" y="72" width="200" height="114" rx="4" fill="url(#cg-screen)" />
      {/* Bethlehem silhouette on screen */}
      <g fill="#e8b84a" fillOpacity="0.16">
        <path d="M80 186 L80 160 Q130 140 180 152 Q230 140 280 158 L280 186 Z" />
      </g>
      <g fill="#d9b98c">
        <path d="M118 186 v-22 l10 -5 l10 5 v22 z" />
        <path d="M140 186 v-30 l13 -6 l13 6 v30 z" />
        <path d="M170 186 v-18 h26 v18 z" />
        <path d="M200 186 v-26 l12 -6 l12 6 v26 z" />
        <path d="M228 186 v-16 h22 v16 z" />
      </g>
      <g fill="#f6d27a">
        <rect x="125" y="170" width="5" height="6" rx="1" />
        <rect x="150" y="164" width="5" height="7" rx="1" />
        <rect x="180" y="174" width="6" height="6" rx="1" />
        <rect x="209" y="168" width="5" height="7" rx="1" />
        <rect x="236" y="176" width="5" height="5" rx="1" />
      </g>
      <circle cx="232" cy="96" r="2" fill="#fff4de" />
      <circle cx="120" cy="90" r="1.5" fill="#fff4de" />
      <circle cx="160" cy="104" r="1.2" fill="#fff4de" />
      <path d="M232 92 L233 95 L236 96 L233 97 L232 100 L231 97 L228 96 L231 95 Z" fill="#fff8e1" />
      {/* Base */}
      <path d="M40 198 H320 L304 214 Q300 218 292 218 H68 Q60 218 56 214 Z" fill="url(#cg-body)" />
      <rect x="158" y="199" width="44" height="5" rx="2.5" fill="#8a6a42" />
    </svg>
  );
}

const noopSubscribe = () => () => undefined;
function cleanUrl() {
  const u = new URL(window.location.href);
  u.searchParams.delete("forceDesktop");
  return u.origin + (u.pathname === "/compat" ? "/" : u.pathname);
}

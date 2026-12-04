/**
 * Desktop/laptop-only gate.
 *
 * The full game must only run on desktop and laptop computers. Phones and tablets
 * receive the compatibility page. Screen width alone is NOT used as a decision:
 * we combine several independent signals so that touch-enabled laptops are not
 * blocked and iPads that pretend to be Macs are still recognised.
 */

export type DeviceClass = "desktop" | "mobile" | "tablet";

export interface DeviceSignals {
  /** navigator.userAgent or the User-Agent request header. */
  userAgent: string;
  /** navigator.userAgentData.mobile or the Sec-CH-UA-Mobile header ("?1"/"?0"). Undefined when unavailable. */
  uaDataMobile?: boolean;
  /** navigator.userAgentData.platform or Sec-CH-UA-Platform, e.g. "Windows", "Android". */
  uaDataPlatform?: string;
  /** navigator.maxTouchPoints */
  maxTouchPoints?: number;
  /** matchMedia('(any-pointer: fine)').matches — a mouse or trackpad is present. */
  anyFinePointer?: boolean;
  /** matchMedia('(hover: hover)').matches for the primary input. */
  primaryHover?: boolean;
  /** Shorter side of the physical screen in CSS pixels. Used only as a supporting signal. */
  screenShortSide?: number;
}

export interface DeviceVerdict {
  device: DeviceClass;
  reasons: string[];
}

const PHONE_UA = /iPhone|iPod|Android.+Mobile|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini|Mobile Safari(?!.*Macintosh)|webOS/i;
const TABLET_UA = /iPad|Tablet|PlayBook|Silk|Kindle|KFAPWI|Nexus (7|9|10)|SM-T\d|Lenovo Tab|Android(?!.*Mobile)/i;
const DESKTOP_OS = /Windows NT|Macintosh|X11|Linux x86_64|CrOS/i;

export function classifyDevice(s: DeviceSignals): DeviceVerdict {
  const ua = s.userAgent || "";
  const reasons: string[] = [];
  const platform = (s.uaDataPlatform || "").replace(/"/g, "").toLowerCase();

  // 1. Explicit client hints are the most reliable signal on Chromium browsers.
  if (s.uaDataMobile === true) {
    reasons.push("client-hint mobile=?1");
    return { device: TABLET_UA.test(ua) ? "tablet" : "mobile", reasons };
  }
  if (platform === "android" || platform === "ios") {
    reasons.push(`client-hint platform=${platform}`);
    return { device: PHONE_UA.test(ua) ? "mobile" : "tablet", reasons };
  }

  // 2. User-agent tokens.
  if (PHONE_UA.test(ua)) {
    reasons.push("ua phone token");
    return { device: "mobile", reasons };
  }
  if (TABLET_UA.test(ua) && !/Windows NT|CrOS/i.test(ua)) {
    reasons.push("ua tablet token");
    return { device: "tablet", reasons };
  }

  // 3. iPadOS 13+ reports itself as "Macintosh". Real Macs have no touch points.
  if (/Macintosh/i.test(ua) && (s.maxTouchPoints ?? 0) > 1) {
    reasons.push("iPadOS presenting as Mac (touch points > 1)");
    return { device: "tablet", reasons };
  }

  // 4. Input capability: a desktop OS with a fine pointer is a computer, even if it has
  //    a touch screen (touch laptops / 2-in-1s with a trackpad attached).
  const desktopOs = DESKTOP_OS.test(ua) || ["windows", "macos", "linux", "chrome os", "chromeos"].includes(platform);
  if (desktopOs) {
    if (s.anyFinePointer === false && s.primaryHover === false && (s.maxTouchPoints ?? 0) > 0) {
      // Desktop OS, touch only, no mouse/trackpad at all (e.g. detached tablet mode).
      // Still allow if the screen is laptop-sized — the visitor can attach a keyboard/mouse.
      if ((s.screenShortSide ?? 1080) < 600) {
        reasons.push("desktop OS but touch-only and small screen");
        return { device: "tablet", reasons };
      }
      reasons.push("desktop OS, touch-only, laptop-sized screen — allowed");
      return { device: "desktop", reasons };
    }
    reasons.push("desktop OS");
    return { device: "desktop", reasons };
  }

  // 5. Unknown OS: fall back to input capability + screen size (supporting signal only).
  if (s.anyFinePointer === false && (s.maxTouchPoints ?? 0) > 0) {
    reasons.push("unknown OS, coarse pointer only");
    return { device: (s.screenShortSide ?? 0) >= 600 ? "tablet" : "mobile", reasons };
  }
  reasons.push("default desktop");
  return { device: "desktop", reasons };
}

/** Server-side classification from request headers. Only decisive for clear phones/tablets. */
export function classifyFromHeaders(headers: { get(name: string): string | null }): DeviceVerdict {
  const chMobile = headers.get("sec-ch-ua-mobile");
  return classifyDevice({
    userAgent: headers.get("user-agent") ?? "",
    uaDataMobile: chMobile === "?1" ? true : chMobile === "?0" ? false : undefined,
    uaDataPlatform: headers.get("sec-ch-ua-platform") ?? undefined,
  });
}

interface NavigatorUAData {
  mobile?: boolean;
  platform?: string;
}

/** Collect signals in the browser. */
export function collectBrowserSignals(): DeviceSignals {
  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData };
  const mm = (q: string) => (typeof window.matchMedia === "function" ? window.matchMedia(q).matches : undefined);
  return {
    userAgent: nav.userAgent,
    uaDataMobile: nav.userAgentData?.mobile,
    uaDataPlatform: nav.userAgentData?.platform,
    maxTouchPoints: nav.maxTouchPoints,
    anyFinePointer: mm("(any-pointer: fine)"),
    primaryHover: mm("(hover: hover)"),
    screenShortSide: Math.min(window.screen?.width ?? 0, window.screen?.height ?? 0) || undefined,
  };
}

/** `?forceDesktop=1` lets testers bypass the gate (documented in TESTING.md). */
export function isForcedDesktop(search: string): boolean {
  return new URLSearchParams(search).get("forceDesktop") === "1";
}

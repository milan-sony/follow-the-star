import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { classifyFromHeaders } from "@/src/device/detect";

/** Keeps an admin's Supabase session cookie fresh before admin pages render (they can't set cookies themselves). */
async function refreshAdminSession(request: NextRequest) {
  let res = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        res = NextResponse.next({ request });
        for (const { name, value, options } of list) res.cookies.set(name, value, options);
        for (const [h, v] of Object.entries(headers ?? {})) res.headers.set(h, v);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  // Not signed in: a real HTTP redirect to the login page, before any admin page renders.
  // (Pages and actions still check admin rights themselves; this is only the first gate.)
  if (!data?.claims && request.nextUrl.pathname !== "/admin/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    for (const c of res.cookies.getAll()) redirect.cookies.set(c);
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

/**
 * Stage 1 of the desktop-only gate: clear phones/tablets are rewritten to /compat on the
 * server, so they never receive the game page or its JavaScript. Ambiguous devices
 * (e.g. iPadOS reporting as a Mac) are caught by the client-side check in GateClient.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname.startsWith("/admin")) return refreshAdminSession(request);

  if (pathname === "/" && searchParams.get("forceDesktop") !== "1") {
    const verdict = classifyFromHeaders(request.headers);
    if (verdict.device !== "desktop") {
      const url = request.nextUrl.clone();
      url.pathname = "/compat";
      const res = NextResponse.rewrite(url);
      res.headers.set("Vary", "User-Agent, Sec-CH-UA-Mobile, Sec-CH-UA-Platform");
      return res;
    }
  }
  const res = NextResponse.next();
  if (pathname === "/") res.headers.set("Vary", "User-Agent, Sec-CH-UA-Mobile, Sec-CH-UA-Platform");
  return res;
}

export const config = {
  matcher: ["/", "/admin", "/admin/:path*"],
};

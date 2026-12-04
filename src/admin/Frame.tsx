import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import type { AdminState } from "@/src/server/admin";
import a from "./admin.module.css";

const NAV = [
  { href: "/admin", label: "Overview", key: "overview" },
  { href: "/admin/wishes", label: "Wishes", key: "wishes" },
  { href: "/admin/content", label: "Content", key: "content" },
] as const;

/** Header + main area for signed-in admin pages. */
export function Frame({ email, current, children }: { email: string; current: (typeof NAV)[number]["key"]; children: ReactNode }) {
  return (
    <>
      <header className={a.top}>
        <Link href="/admin" className={a.brand}>
          ✦ Follow the Star · Admin
        </Link>
        <nav className={a.nav} aria-label="Admin">
          {NAV.map((n) => (
            <Link key={n.key} href={n.href} aria-current={n.key === current ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <a href="/" target="_blank" rel="noopener">
            Open the site ↗
          </a>
        </nav>
        <div className={a.who}>
          <span>{email}</span>
          <form action={signOut}>
            <button type="submit" className={a.btnGhost}>
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className={a.main}>{children}</main>
    </>
  );
}

/** Shown to signed-in users who are not admins, or when Supabase isn't configured. */
export function NoAccess({ st }: { st: Exclude<AdminState, { kind: "admin" } | { kind: "signed-out" }> }) {
  return (
    <div className={a.loginWrap}>
      <section className={a.login} aria-labelledby="na-title">
        <h1 id="na-title" className={a.h1}>
          {st.kind === "unconfigured" ? "Not configured" : "Access denied"}
        </h1>
        {st.kind === "unconfigured" ? (
          <p className={a.lead}>Supabase environment variables are missing on this server. See DATABASE_SETUP.md.</p>
        ) : (
          <>
            <p className={a.lead}>
              You’re signed in as <strong>{st.email}</strong>, but this account isn’t an administrator. Ask the site owner to add you (see ADMIN_GUIDE.md).
            </p>
            <form action={signOut}>
              <button type="submit" className={a.btn}>
                Sign out
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export function Loading() {
  return (
    <div className={a.loginWrap}>
      <p className={a.lead} role="status">
        Loading…
      </p>
    </div>
  );
}

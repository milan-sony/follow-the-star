import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/src/server/admin";
import { Frame, NoAccess, Loading } from "@/src/admin/Frame";
import { CATEGORY_LABEL, WISH_CATEGORIES } from "@/src/wishes/schema";
import a from "@/src/admin/admin.module.css";

export default function OverviewPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Overview />
    </Suspense>
  );
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  hidden: number;
  flagged: number;
  featured: number;
  by_category: Record<string, number>;
  daily: { day: string; count: number }[];
}

async function Overview() {
  const st = await requireAdminPage();
  if (st.kind !== "admin") return <NoAccess st={st} />;
  const [stats, recent] = await Promise.all([
    st.db.rpc("admin_stats"),
    st.db.from("wishes").select("public_id, display_name, message, status, flagged, created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const s = stats.data as Stats | null;
  const max = Math.max(1, ...(s?.daily ?? []).map((d) => d.count));
  const cards: { label: string; value: number; href: string }[] = s
    ? [
        { label: "Waiting for review", value: s.pending, href: "/admin/wishes?status=pending" },
        { label: "Flagged (pending)", value: s.flagged, href: "/admin/wishes?status=pending&flagged=1" },
        { label: "Shining (approved)", value: s.approved, href: "/admin/wishes?status=approved" },
        { label: "Featured", value: s.featured, href: "/admin/wishes?status=approved" },
        { label: "Hidden", value: s.hidden, href: "/admin/wishes?status=hidden" },
        { label: "Rejected", value: s.rejected, href: "/admin/wishes?status=rejected" },
        { label: "All wishes", value: s.total, href: "/admin/wishes?status=all" },
      ]
    : [];

  return (
    <Frame email={st.email} current="overview">
      <h1 className={a.h1}>Overview</h1>
      <p className={a.lead}>The wishing sky at a glance. Nothing a visitor writes appears publicly until it is approved here.</p>
      {!s ? (
        <p className={a.err}>Couldn’t load statistics.</p>
      ) : (
        <>
          <div className={a.grid}>
            {cards.map((c) => (
              <Link key={c.label} href={c.href} className={a.stat} data-testid={`stat-${c.label}`}>
                <span className={a.statValue}>{c.value}</span>
                <span className={a.statLabel}>{c.label}</span>
              </Link>
            ))}
          </div>
          <div className={a.cols}>
            <section className={a.card} aria-labelledby="act">
              <h2 id="act" className={a.h2}>
                New wishes, last 14 days (UTC)
              </h2>
              <div className={a.bars} role="img" aria-label={s.daily.map((d) => `${String(d.day).slice(0, 10)}: ${d.count}`).join(", ")}>
                {s.daily.map((d) => (
                  <div key={d.day} className={a.bar} title={`${String(d.day).slice(0, 10)}: ${d.count}`}>
                    <span className={a.barNum}>{d.count || ""}</span>
                    <span className={a.barFill} style={{ height: `${(d.count / max) * 100}%` }} />
                    <span>{Number(String(d.day).slice(8, 10))}</span>
                  </div>
                ))}
              </div>
            </section>
            <section className={a.card} aria-labelledby="cat">
              <h2 id="cat" className={a.h2}>
                By category
              </h2>
              <ul className={a.catList}>
                {WISH_CATEGORIES.map((c) => (
                  <li key={c}>
                    <span>{CATEGORY_LABEL[c]}</span>
                    <strong>{s.by_category[c] ?? 0}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
      <section aria-labelledby="recent">
        <h2 id="recent" className={a.h2}>
          Most recent
        </h2>
        {recent.data?.length ? (
          <ul className={a.wishList}>
            {recent.data.map((w) => (
              <li key={w.public_id} className={a.wish} data-flagged={w.flagged ? "true" : undefined}>
                <p className={a.wishText}>{w.message}</p>
                <div className={a.meta}>
                  <span className={`${a.pill} ${a[`s_${w.status}`]}`}>{w.status}</span>
                </div>
                <p className={`${a.note} ${a.meta}`}>
                  {w.display_name ? `— ${w.display_name}` : "— no name given"} · {new Date(w.created_at).toLocaleString("en-GB")}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={a.empty}>No wishes yet.</p>
        )}
        <p>
          <Link href="/admin/wishes?status=pending" className={a.btn} style={{ display: "inline-block", marginTop: 16, textDecoration: "none" }}>
            Review pending wishes →
          </Link>
        </p>
      </section>
    </Frame>
  );
}

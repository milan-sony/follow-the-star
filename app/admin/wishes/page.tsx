import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/src/server/admin";
import { Frame, NoAccess, Loading } from "@/src/admin/Frame";
import WishActions from "@/src/admin/WishActions";
import { CATEGORY_LABEL, WISH_CATEGORIES, type WishCategory } from "@/src/wishes/schema";
import a from "@/src/admin/admin.module.css";

const STATUSES = ["pending", "approved", "hidden", "rejected", "all"] as const;
type StatusFilter = (typeof STATUSES)[number];
const PAGE_SIZE = 25;

type Search = Promise<Record<string, string | string[] | undefined>>;

export default function WishesPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<Loading />}>
      <Wishes searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Wishes({ searchParams }: { searchParams: Search }) {
  const st = await requireAdminPage();
  if (st.kind !== "admin") return <NoAccess st={st} />;
  const sp = await searchParams;
  const status: StatusFilter = (STATUSES as readonly string[]).includes(one(sp.status)) ? (one(sp.status) as StatusFilter) : "pending";
  const category = (WISH_CATEGORIES as readonly string[]).includes(one(sp.category)) ? (one(sp.category) as WishCategory) : "";
  const q = one(sp.q).trim().slice(0, 80);
  const flagged = one(sp.flagged) === "1";
  const oldest = one(sp.sort) === "oldest";
  const page = Math.max(1, Math.min(10_000, parseInt(one(sp.page)) || 1));

  let query = st.db
    .from("wishes")
    .select("public_id, display_name, message, category, status, featured, flagged, flag_reason, created_at, reviewed_at", { count: "exact" })
    .order("created_at", { ascending: oldest })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status !== "all") query = query.eq("status", status);
  if (category) query = query.eq("category", category);
  if (flagged) query = query.eq("flagged", true);
  if (q) query = query.ilike("message", `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`);
  const [{ data, count, error }, stats] = await Promise.all([query, st.db.rpc("admin_stats")]);
  const counts = (stats.data ?? {}) as Record<string, number>;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const href = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, category, q, flagged: flagged ? "1" : "", sort: oldest ? "oldest" : "", page: "", ...over };
    for (const [k, v] of Object.entries(merged)) if (v !== "" && v !== undefined && !(k === "page" && Number(v) <= 1)) p.set(k, String(v));
    return `/admin/wishes?${p}`;
  };

  return (
    <Frame email={st.email} current="wishes">
      <h1 className={a.h1}>Wishes</h1>
      <p className={a.lead}>Approve a wish to place it in the public sky. Hidden and rejected wishes are never shown. Visitors’ words can’t be edited, only approved, hidden or removed.</p>

      <nav className={a.tabs} aria-label="Filter by status">
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: 1 })} className={a.tab} aria-current={s === status ? "page" : undefined}>
            {s === "all" ? "All" : s[0].toUpperCase() + s.slice(1)}
            {s !== "all" && counts[s] !== undefined ? ` (${counts[s]})` : s === "all" && counts.total !== undefined ? ` (${counts.total})` : ""}
          </Link>
        ))}
      </nav>

      <form className={a.filters} action="/admin/wishes" method="get" role="search">
        <input type="hidden" name="status" value={status} />
        <label className={a.field}>
          Search text
          <input className={a.input} name="q" defaultValue={q} maxLength={80} placeholder="Words in the wish" />
        </label>
        <label className={a.field}>
          Category
          <select className={a.select} name="category" defaultValue={category}>
            <option value="">All categories</option>
            {WISH_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label className={a.field}>
          Sort
          <select className={a.select} name="sort" defaultValue={oldest ? "oldest" : ""}>
            <option value="">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <label className={`${a.field} ${a.check}`} style={{ flexDirection: "row", paddingBottom: 8 }}>
          <input type="checkbox" name="flagged" value="1" defaultChecked={flagged} /> Flagged only
        </label>
        <button type="submit" className={a.btnGhost}>
          Apply
        </button>
        {(q || category || flagged || oldest) && (
          <Link href={href({ q: "", category: "", flagged: "", sort: "", page: 1 })} className={a.tab}>
            Clear filters
          </Link>
        )}
      </form>

      {error ? (
        <p className={a.err}>Couldn’t load wishes.</p>
      ) : !data?.length ? (
        <p className={a.empty}>{status === "pending" && !q && !category ? "Nothing waiting for review. ✦" : "No wishes match."}</p>
      ) : (
        <ul className={a.wishList} data-testid="admin-wishes">
          {data.map((w) => (
            <li key={w.public_id} className={a.wish} data-flagged={w.flagged ? "true" : undefined} data-testid="admin-wish">
              <div>
                <p className={a.wishText}>{w.message}</p>
                <div className={a.meta} style={{ marginTop: 8 }}>
                  <span className={`${a.pill} ${a[`s_${w.status}`]}`}>{w.status}</span>
                  {w.featured && <span className={a.feat}>featured</span>}
                  {w.flagged && <span className={a.flag}>flagged{w.flag_reason ? `: ${w.flag_reason}` : ""}</span>}
                  <span>{CATEGORY_LABEL[w.category as WishCategory] ?? w.category}</span>
                  <span>{w.display_name ? `— ${w.display_name}` : "— no name given"}</span>
                  <span>
                    sent <time dateTime={w.created_at}>{new Date(w.created_at).toLocaleString("en-GB")}</time>
                  </span>
                  {w.reviewed_at && <span>reviewed {new Date(w.reviewed_at).toLocaleString("en-GB")}</span>}
                </div>
              </div>
              <WishActions id={w.public_id} status={w.status} featured={w.featured} flagged={w.flagged} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className={a.pager} aria-label="Pages">
          {page > 1 ? (
            <Link className={a.btnGhost} href={href({ page: page - 1 })}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {pages} · {count} wishes
          </span>
          {page < pages ? (
            <Link className={a.btnGhost} href={href({ page: page + 1 })}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </Frame>
  );
}

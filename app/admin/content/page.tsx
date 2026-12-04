import { Suspense } from "react";
import { requireAdminPage } from "@/src/server/admin";
import { Frame, NoAccess, Loading } from "@/src/admin/Frame";
import ContentEditor, { type EditorDefaults } from "@/src/admin/ContentEditor";
import { STORIES } from "@/src/content/stories";
import { SCRIPTURE } from "@/src/content/scripture";
import { QUIZ, RIDDLES } from "@/src/content/games";
import { contentOverridesSchema } from "@/src/content/overrides";
import a from "@/src/admin/admin.module.css";

export default function ContentPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const st = await requireAdminPage();
  if (st.kind !== "admin") return <NoAccess st={st} />;
  const { data } = await st.db.from("content_overrides").select("key, value, updated_at");
  const raw = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const parsed = contentOverridesSchema.safeParse(raw);
  const current = parsed.success ? parsed.data : {};
  const updated = Object.fromEntries((data ?? []).map((r) => [r.key, r.updated_at as string]));

  const defaults: EditorDefaults = {
    stories: STORIES.map((s) => ({ id: s.id, location: s.location, kicker: s.kicker, title: s.title, narration: s.narration, tradition: s.tradition ?? null })),
    scripture: Object.entries(SCRIPTURE).map(([key, v]) => ({ key, ref: v.ref, text: v.text })),
    quiz: QUIZ,
    riddles: RIDDLES,
  };

  return (
    <Frame email={st.email} current="content">
      <h1 className={a.h1}>Content</h1>
      <p className={a.lead}>
        Edit the English story panels, Bible verses, quiz and riddles. Changes reach visitors within a few minutes. “Restore original” removes your edits. Malayalam text and recorded Malayalam audio are separate and aren’t changed here.
      </p>
      {!parsed.success && <p className={a.err}>Saved content didn’t pass validation, so visitors currently see the originals. Saving again will replace it.</p>}
      <ContentEditor defaults={defaults} current={current} updated={updated} />
    </Frame>
  );
}

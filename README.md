# Follow the Star — A Living Bethlehem Experience

A desktop web journey through the first Christmas: Nazareth → Bethlehem → the shepherds' field → the
Nativity stable → the Community of Light (a shared wishing sky). Next.js 16 (App Router), React 19,
TypeScript, Supabase, hand-drawn SVG scenes, recorded English and Malayalam narration.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run build && npm start   # http://localhost:3000
```

`.env.example` lists every setting with placeholders only. Never commit `.env.local`.

| Setting | Needed for | Where it is used |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | wishing sky (read) | browser, protected by Row Level Security |
| `SUPABASE_SECRET_KEY`, `WISH_HASH_SALT` | wishes, admin, rate limits | server only |
| `NEXT_PUBLIC_SITE_URL` | link previews, links in Discord alerts (set it **before building**: it is baked into the build) | public |
| `ANTHROPIC_API_KEY` (optional) | character chat at the stable | server only |
| `DISCORD_WEBHOOK_URL` (optional) | owner alerts | server only |

## Deploying (Vercel)

Live site: <https://followthestartobethlehem.milansony.xyz> (also <https://followthestartobethlehem.vercel.app>; Vercel project `follow-the-star`, functions in
Mumbai `bom1` next to the database; see `vercel.json`).

The Vercel project is connected to <https://github.com/milan-sony/follow-the-star>: **every push to
`master` deploys to production** and pushes to other branches make preview deployments. To publish a change:

```bash
git commit ...
git push
```

Keys are stored in the Vercel project (Settings → Environment Variables), never in the repository.
If you change `NEXT_PUBLIC_SITE_URL` (for example, a custom domain), redeploy afterwards: it is
built into the pages (Vercel dashboard → Deployments → ⋯ → Redeploy).

Fallback without GitHub: `npx vercel login` once, then `bash scripts/deploy-vercel.sh` uploads a clean
copy of the last commit (`git archive HEAD`, so `.env.local` and other local files never leave this computer).

## How the journey works

- A help card opens on the first visit and is always available from the **?** button (or `H`).
- To travel forward, a visitor opens **every story** in the places before it. Games, quizzes and
  hidden-object hunts are optional. Going back is always allowed. Trying to skip ahead shows a
  notice listing what is still waiting.
- Admin: `/admin` (Supabase Auth; the account must be listed in `public.admins`).

## Character chat (stable page)

Visitors can chat, by text, with Mary, Joseph, an angel, a shepherd and the wise men (not with
Jesus). It uses Claude (`claude-opus-5-5`) from the server only, at low effort with a 1,500-token cap.

- **Switch it on:** create a key at <https://console.anthropic.com>, put it in `.env.local` as
  `ANTHROPIC_API_KEY=…` (or in the hosting provider's environment settings) and restart. Without
  a key the chat button is hidden.
- **Set a monthly spend limit** in the Anthropic Console (Settings → Limits). That is the hard stop.
- **Built-in caps:** per browser 15 messages / 10 min and 80 / day; per network 40 / 10 min and 250 / day;
  whole site `CHAT_DAILY_LIMIT` (default 400 / 24 h) and `CHAT_SITE_PER_10_MIN` (default 120).
  Messages are at most 400 characters; only the last 16 turns are sent.
- **Cost (Opus 5.5: US$4 per million input tokens, $20 per million output, cached prompt reads $0.20):**
  - *Measured (5 real test messages, 2026-12-05):* the prompt is about 6,000 tokens and is cached.
    A short English reply cost about **US$0.008**, a Malayalam reply about **$0.017** (more output
    tokens), and the first message after a quiet spell about **$0.036** (it refills the cache).
  - *Worst case per message:* cold cache (≈$0.03) + a full 16-turn history (≈$0.012) + the full
    1,500-token output cap (≈$0.03): about **US$0.07**.
  - *Daily ceiling:* `CHAT_DAILY_LIMIT` × worst case. At the default of 400 that is about **US$29 a
    day** (typical use would be nearer $4–7). Lower `CHAT_DAILY_LIMIT` to lower the ceiling.
  - Set `CHAT_LOG_USAGE=1` to print token counts (no message text) to the server log.
- **Privacy:** conversations are not stored anywhere (only in the open browser tab). The panel tells
  visitors it is an AI and not to share personal details. Prompts live in
  `src/server/chat/prompts.ts` (shared rules, safety, knowledge base and every WEB verse the site uses,
  plus one voice per character).

## Discord alerts

Set `DISCORD_WEBHOOK_URL` (Discord → Server Settings → Integrations → Webhooks → New Webhook →
Copy Webhook URL). Colour-coded messages:

| Colour | When |
|---|---|
| ⭐ gold | a new wish is waiting for approval (with a link to `/admin/wishes`) |
| 🔴 red | server errors, database errors, Claude key rejected |
| 🟠 orange | very busy wish traffic, Claude rate limits or outages |
| 🟣 purple | unusual activity: bot-like wishes, rate limits hit, wish flood, chat caps reached |
| 🟢 green | server started (only with `ALERT_ON_START=1`; leave it off on Vercel, where every cold start would post) |

Repeats of the same alert are grouped (one message per few minutes with a "+N more" count) and
there are at most 30 alerts per 10 minutes, so a flood can't spam the channel. This grouping is kept
in each server's memory, so on serverless hosting each running instance groups on its own. Alerts never include
IP addresses, internal IDs or keys, and visitor text can't ping anyone.

## Uptime monitoring (free UptimeRobot)

`GET /api/health` answers `200 {"ok":true}` when the site and its database respond, `503` otherwise.

1. Sign up at <https://uptimerobot.com> (the free plan includes Discord alerts).
2. **Integrations → Discord → Add**: paste a Discord webhook URL (you can create a second webhook in
   the same channel, or reuse the one above).
3. **New monitor → HTTP(s)**: URL `https://<your-site>/api/health`, interval 5 minutes, and tick the
   Discord contact. UptimeRobot then posts when the site goes down and when it comes back.

## Tests

```bash
npx vitest run                     # unit tests (Discord alerts)
npx tsx e2e/human-pass.ts          # full click-through against a running server (npm start first)
```

`e2e/human-pass.ts` plays the whole journey as a visitor would: help card, travel locks, every story in
English and Malayalam, every hidden-object hunt (each item must be visible and clickable), settings,
help, sound, the finale, the chat panel (with a mocked chat server) and a 60-star wishing sky with
search and pages (mocked, so no live wishes are touched). Screenshots go to `e2e/screenshots/human/`.

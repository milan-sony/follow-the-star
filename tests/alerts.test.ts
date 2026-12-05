import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));

const HOOK = "https://discord.com/api/webhooks/123456789012345678/test-token_abc";

describe("Discord alerts", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- parsed Discord JSON, checked field by field below
  let calls: { url: string; body: any }[];
  beforeEach(() => {
    vi.resetModules();
    calls = [];
    process.env.DISCORD_WEBHOOK_URL = HOOK;
    process.env.NEXT_PUBLIC_SITE_URL = "https://star.example.org";
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(null, { status: 204 });
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sends a coloured embed with no pings and an admin link", async () => {
    const { alert } = await import("../src/server/alerts");
    alert({ kind: "wish", key: "w", title: "A wish is waiting", description: "hi", adminLink: true });
    await new Promise((r) => setTimeout(r, 0));
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(HOOK);
    const p = calls[0].body;
    expect(p.allowed_mentions).toEqual({ parse: [] });
    expect(p.embeds[0].color).toBe(0xe8b84a);
    expect(p.embeds[0].title).toContain("New wish");
    expect(p.embeds[0].fields.at(-1)).toEqual({ name: "Review", value: "https://star.example.org/admin/wishes", inline: false });
  });

  it("coalesces repeats and reports how many were held back", async () => {
    const { alert } = await import("../src/server/alerts");
    for (let i = 0; i < 5; i++) alert({ kind: "error", key: "same", title: "boom", windowMs: 50 });
    await new Promise((r) => setTimeout(r, 80));
    alert({ kind: "error", key: "same", title: "boom", windowMs: 50 });
    await new Promise((r) => setTimeout(r, 0));
    expect(calls).toHaveLength(2);
    expect(calls[1].body.embeds[0].fields).toContainEqual({ name: "Repeats", value: "+4 more like this since the last alert", inline: false });
  });

  it("caps the total number of alerts", async () => {
    const { alert } = await import("../src/server/alerts");
    for (let i = 0; i < 100; i++) alert({ kind: "warning", key: `k${i}`, title: "x" });
    await new Promise((r) => setTimeout(r, 0));
    expect(calls.length).toBe(30);
  });

  it("neutralises mentions, markdown and links in visitor text", async () => {
    const { safeText } = await import("../src/server/alerts");
    const t = safeText("@everyone **bold** see https://evil.example [x](y)");
    expect(t).not.toContain("@everyone");
    expect(t).not.toContain("https://");
    expect(t).toContain(String.raw`\*\*bold\*\*`);
  });

  it("does nothing without a valid webhook URL", async () => {
    process.env.DISCORD_WEBHOOK_URL = "paste-your-discord-webhook-url-here";
    const { alert } = await import("../src/server/alerts");
    alert({ kind: "error", key: "z", title: "x" });
    await new Promise((r) => setTimeout(r, 0));
    expect(calls).toHaveLength(0);
  });
});

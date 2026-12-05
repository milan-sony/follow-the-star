import { describe, expect, it } from "vitest";
import { historyForServer } from "../src/chat/characters";

type M = { role: "user" | "assistant"; content: string };
const turns = (n: number, replyLen: number): M[] =>
  Array.from({ length: n }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: i % 2 ? "r".repeat(replyLen) : `question ${i}` }) as M);

describe("historyForServer", () => {
  it("shortens long replies so the server never refuses them", () => {
    const h = [...turns(4, 6000), { role: "user" as const, content: "next?" }];
    const out = historyForServer(h);
    expect(out.every((m) => m.content.length <= 1500)).toBe(true);
    expect(out.at(-1)).toEqual({ role: "user", content: "next?" });
  });

  it("stays under the size budget and starts with the visitor", () => {
    const h = [...turns(30, 1500), { role: "user" as const, content: "last" }];
    const out = historyForServer(h);
    expect(JSON.stringify(out).length).toBeLessThan(16_000);
    expect(out[0].role).toBe("user");
    expect(out.at(-1)?.content).toBe("last");
    for (let i = 0; i < out.length; i++) expect(out[i].role).toBe(i % 2 ? "assistant" : "user");
  });

  it("leaves a short conversation alone", () => {
    const h = [...turns(4, 100), { role: "user" as const, content: "hi" }];
    expect(historyForServer(h)).toEqual(h);
  });
});

"use client";

/**
 * Chat with the Nativity characters (stable page). Conversations live only in memory for this
 * visit — nothing is saved in the browser or on the server. Replies are shown as plain text.
 * Hidden entirely when the server has no Claude API key (GET /api/chat → available: false).
 */
import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { anyOverlayOpen, useGame } from "@/src/state/store";
import { Button, CloseButton, useDialog } from "@/src/ui/kit";
import { narrator } from "@/src/audio/narration";
import { CHARACTER_INFO, CHAT_CHARACTERS, CHAT_LIMITS, historyForServer, type ChatCharacter } from "./characters";
import c from "./chat.module.css";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

interface ChatStore {
  available: boolean | null;
  threads: Partial<Record<ChatCharacter, Msg[]>>;
  busy: ChatCharacter | null;
}

const useChat = create<ChatStore>(() => ({ available: null, threads: {}, busy: null }));

let checking: Promise<void> | null = null;
function checkAvailable() {
  if (useChat.getState().available !== null) return;
  checking ??= fetch("/api/chat", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<{ available: boolean }>) : { available: false }))
    .then((d) => useChat.setState({ available: !!d.available }))
    .catch(() => useChat.setState({ available: false }))
    .finally(() => {
      checking = null;
    });
}

export function useChatAvailable() {
  const available = useChat((s) => s.available);
  useEffect(checkAvailable, []);
  return available === true;
}

export function openChat(who: ChatCharacter) {
  narrator.stop();
  useGame.getState().setUi({ chat: who, story: null, map: false, help: false, settings: false });
}

const INITIAL: Record<ChatCharacter, string> = {
  mary: "M",
  joseph: "J",
  angel: "✦",
  shepherd: "S",
  wisemen: "W",
};

/** Floating "Talk with…" button on the stable page. */
export function ChatLauncher() {
  const ok = useChatAvailable();
  const location = useGame((s) => s.ui.location);
  const phase = useGame((s) => s.ui.phase);
  // hidden while a story card, game, hunt, menu or the chat itself is open
  const busy = useGame((s) => anyOverlayOpen(s.ui) || !!s.ui.hunt);
  if (!ok || location !== "stable" || phase !== "world" || busy) return null;
  return (
    <div className={c.launcher} data-no-pan>
      <Button onClick={() => openChat("mary")} data-testid="open-chat">
        <span aria-hidden>💬</span> Talk with Mary, Joseph &amp; the visitors
      </Button>
    </div>
  );
}

export function ChatPanel() {
  const who = useGame((s) => s.ui.chat);
  const ok = useChatAvailable();
  if (!who || !ok) return null;
  return <ChatDialog who={who} />;
}

function ChatDialog({ who }: { who: ChatCharacter }) {
  const close = () => useGame.getState().setUi({ chat: null });
  const ref = useDialog(close);
  const info = CHARACTER_INFO[who];
  const thread = useChat((s) => s.threads[who]) ?? [];
  const busy = useChat((s) => s.busy);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorFor, setErrorFor] = useState<ChatCharacter | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const story = useGame((s) => s.ui.story);
  const location = useGame((s) => s.ui.location);

  // a story card opening, or leaving the stable, closes the chat
  useEffect(() => {
    if (story || location !== "stable") useGame.getState().setUi({ chat: null });
  }, [story, location]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [thread.length, thread[thread.length - 1]?.content]);

  const shownError = errorFor === who ? error : null;

  async function send(raw: string) {
    const msg = raw.trim().slice(0, CHAT_LIMITS.message);
    if (!msg || useChat.getState().busy) return;
    setError(null);
    const before = useChat.getState().threads[who] ?? [];
    const history: Msg[] = [...before, { role: "user", content: msg }];
    const setThread = (t: Msg[]) => useChat.setState((s) => ({ threads: { ...s.threads, [who]: t } }));
    setThread([...history, { role: "assistant", content: "" }]);
    setText("");
    useChat.setState({ busy: who });
    const fail = (m: string) => {
      setThread(before); // take the question back out, and put it back in the box to try again
      setText(msg);
      setError(m);
      setErrorFor(who);
    };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ character: who, messages: historyForServer(history) }),
      });
      if (!res.ok || !res.body) {
        const d = (await res.json().catch(() => null)) as { error?: string } | null;
        fail(d?.error ?? "The stable is quiet just now — please try again in a little while.");
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let reply = "";
      let finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as { t?: string; done?: boolean; error?: string; reset?: boolean };
          if (ev.t) {
            reply += ev.t;
            setThread([...history, { role: "assistant", content: reply }]);
          } else if (ev.error) {
            fail(ev.error);
            return;
          } else if (ev.done) finished = true;
        }
      }
      if (!finished || !reply.trim()) fail("The answer got lost on the way. Please try again.");
    } catch {
      fail("We couldn’t reach the stable. Please check your connection and try again.");
    } finally {
      useChat.setState({ busy: null });
      inputRef.current?.focus();
    }
  }

  const waiting = busy === who && thread[thread.length - 1]?.content === "";

  return (
    <section ref={ref} className={c.panel} role="dialog" aria-modal="false" aria-label={`Chat with ${info.name}`} tabIndex={-1} data-no-pan data-testid="chat-panel">
      <header className={c.head}>
        <div className={c.titleRow}>
          <div>
            <p className={c.kicker}>Chat at the stable</p>
            <h2 className={c.title}>
              {info.name} <span className={c.role}>· {info.role}</span>
            </h2>
          </div>
          <CloseButton onClick={close} label="Close chat" />
        </div>
        <div className={c.people} role="tablist" aria-label="Choose who to talk with">
          {CHAT_CHARACTERS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={id === who}
              className={c.person}
              onClick={() => useGame.getState().setUi({ chat: id })}
              disabled={!!busy && busy !== id}
              data-testid={`chat-with-${id}`}
            >
              <span className={c.avatar} aria-hidden>
                {INITIAL[id]}
              </span>
              <span className={c.personName}>{CHARACTER_INFO[id].name.replace(/^(The|A) /, "")}</span>
            </button>
          ))}
        </div>
        <p className={c.notice} data-testid="chat-notice">
          <strong>AI storyteller.</strong> Replies are written by an AI playing {info.name.replace(/^The /, "the ")} and can make mistakes — the Bible (Luke 1–2, Matthew 1–2) tells the true story. Please don’t share personal details such as your full name, address, school or phone number. Chats aren’t saved.
        </p>
      </header>

      <div className={c.log} ref={logRef} role="log" aria-live="polite" aria-busy={busy === who} data-testid="chat-log">
        <p className={`${c.msg} ${c.them}`}>{info.greeting}</p>
        {thread.map((m, i) =>
          m.role === "assistant" && !m.content ? null : (
            <p key={i} className={`${c.msg} ${m.role === "user" ? c.me : c.them}`} data-testid={m.role === "user" ? "chat-mine" : "chat-reply"}>
              {m.content}
            </p>
          ),
        )}
        {waiting && (
          <p className={`${c.msg} ${c.them} ${c.typing}`} aria-label={`${info.name} is answering`}>
            <span />
            <span />
            <span />
          </p>
        )}
      </div>

      {thread.length === 0 && (
        <div className={c.suggestions} aria-label="Ideas to ask">
          {info.suggestions.map((q) => (
            <button key={q} type="button" className={c.suggestion} onClick={() => void send(q)} disabled={!!busy} data-testid="chat-suggestion">
              {q}
            </button>
          ))}
        </div>
      )}

      {shownError && (
        <p className={c.error} role="alert" data-testid="chat-error">
          {shownError}
        </p>
      )}

      <form
        className={c.form}
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          Your message to {info.name}
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          className={c.input}
          value={text}
          rows={2}
          maxLength={CHAT_LIMITS.message}
          placeholder={`Ask ${info.name.replace(/^The /, "the ")} anything…`}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(text);
            }
          }}
          data-autofocus
          data-testid="chat-input"
        />
        <div className={c.formFoot}>
          <span className={c.count} aria-hidden>
            {text.length}/{CHAT_LIMITS.message}
          </span>
          {thread.length > 0 && (
            <Button variant="quiet" onClick={() => useChat.setState((s) => ({ threads: { ...s.threads, [who]: [] } }))} disabled={!!busy} data-testid="chat-new">
              New chat
            </Button>
          )}
          <Button type="submit" disabled={!text.trim() || !!busy} data-testid="chat-send">
            Send
          </Button>
        </div>
      </form>
    </section>
  );
}

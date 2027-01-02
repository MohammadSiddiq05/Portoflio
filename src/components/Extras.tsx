"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  X,
  Bot,
  ArrowUp,
  ArrowUpRight,
  Trash2,
  Layers,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
} from "lucide-react";
import "./assistant.css";
import { Dictation } from "./Dictation";

type Passage = { text: string; href: string; fallback?: string };
type Turn = { question: string; passages: Passage[]; error?: string };
const prompts = [
  [Layers, "What is FlynGet?"],
  [BriefcaseBusiness, "What is Siddiq’s work experience?"],
  [Code2, "Which backend skills does he use?"],
  [GraduationCap, "Where did Siddiq study?"],
] as const;

function Avatar() {
  return (
    <span className="ai-avatar" aria-hidden="true">
      <Bot size={24} />
    </span>
  );
}

function Reply({
  passages,
  close,
}: {
  passages: Passage[];
  close: () => void;
}) {
  const sources = Array.from(new Set(passages.map((p) => p.href)));
  return (
    <div className="ai-bubble" dir="auto">
      {passages[0].fallback && (
        <p role="status">
          {passages[0].fallback === "limit"
            ? "AI request limit reached. Please try again later."
            : "AI selection is temporarily unavailable."}
        </p>
      )}
      {sources.map((href) => {
        const entries = passages.filter((p) => p.href === href);
        const project = href.startsWith("/projects/");
        const title = project
          ? entries[0].text
              .replace(/^Closest portfolio match: /, "")
              .split(" — ")[0]
          : href.slice(2);
        const lines = entries.map((p) =>
          project ? p.text.replace(title + " — ", "") : p.text,
        );
        return (
          <section key={href}>
            <h3>
              <a href={href} onClick={close}>
                {title.charAt(0).toUpperCase() + title.slice(1)}{" "}
                <ArrowUpRight size={15} />
              </a>
            </h3>
            {lines.length === 1 ? (
              <p dir="auto">{lines[0]}</p>
            ) : (
              <ul>
                {lines.map((line, i) => (
                  <li key={i} dir="auto">
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function Extras({ assistant }: { assistant?: string }) {
  const path = usePathname();
  const modal = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const active = useRef<AbortController | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [language, lang] = useState("en");
  const [voice, resetVoice] = useState(0);
  const source = turns.at(-1)?.passages[0]?.href;
  const follow = source?.startsWith("/projects/")
    ? ["What technologies does it use?", "How was it deployed?"]
    : ["What is on his resume?", "Which projects use PostgreSQL?"];
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, busy]);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (
      !path.startsWith("/admin") &&
      process.env.NEXT_PUBLIC_ANALYTICS === "true" &&
      navigator.doNotTrack !== "1"
    )
      fetch("/api/view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      }).catch(() => {});
  }, [path]);
  if (!assistant || path.startsWith("/admin")) return null;

  async function send(value: string) {
    const question = value.trim();
    if (active.current || question.length < 3) return;
    const request = new AbortController();
    active.current = request;
    resetVoice((v) => v + 1);
    setBusy(true);
    setDraft("");
    input.current?.focus();
    let turn: Turn = { question, passages: [] };
    function update(change: Partial<Turn>) {
      if (active.current !== request) return;
      turn = { ...turn, ...change };
      setTurns([...turns, turn]);
    }
    update({});
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, source, language }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
      });
      if (response.status === 429) {
        update({
          error:
            "You’ve reached the question limit. Please try again in a minute.",
        });
        return;
      }
      if (!response.ok || !response.body) throw Error();
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.trim())
            update({ passages: [...turn.passages, JSON.parse(line)] });
        }
      }
      if (!turn.passages.length) throw Error();
    } catch {
      update({
        error:
          "I couldn’t finish that answer. Please try again or browse the portfolio.",
      });
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
      }
    }
  }
  function clear() {
    active.current?.abort();
    active.current = null;
    setTurns([]);
    resetVoice((v) => v + 1);
    setDraft("");
    setBusy(false);
    input.current?.focus();
  }
  const close = () => modal.current?.close();
  return (
    <>
      <button
        className="btn ai-launch"
        aria-haspopup="dialog"
        onClick={() => {
          modal.current?.showModal();
          input.current?.focus();
        }}
      >
        <Bot size={20} />
        Ask Siddiq AI
      </button>
      <dialog
        className="ai-chat"
        ref={modal}
        data-lenis-prevent
        aria-label="Ask Siddiq AI"
      >
        <div className="ai-top">
          <Avatar />
          <div>
            <strong>Ask Siddiq AI</strong>
            <small>Portfolio assistant</small>
          </div>
          <select
            aria-label="Answer language"
            value={language}
            onChange={(e) => lang(e.target.value)}
          >
            <option value="en">EN</option>
            <option value="ur">اردو</option>
          </select>
          <button
            aria-label="Clear conversation"
            title="Clear conversation"

            onClick={clear}
          >
            <Trash2 size={18} />
          </button>
          <button aria-label="Close assistant" onClick={close}>
            <X size={21} />
          </button>
        </div>
        <div ref={log} className="ai-log" role="log" aria-label="Conversation">
          {!turns.length && (
            <div className="ai-welcome">
              <h2>
                What would you like
                <br />
                to <em>know?</em>
              </h2>
              <p>Explore Siddiq’s work through verified portfolio excerpts.</p>
              {prompts.map(([Icon, question]) => (
                <button key={question} onClick={() => send(question)}>
                  <Icon size={18} />
                  {question}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          )}
          {turns.map(({ question, passages, error }, i) => (
            <div key={i}>
              <p className="ai-question" dir="auto">
                {question}
              </p>
              <div className="ai-answer">
                <Avatar />
                <div>
                  {!!passages.length && (
                    <Reply passages={passages} close={close} />
                  )}
                  {error && (
                    <p role="alert" className="ai-bubble">
                      {error}
                    </p>
                  )}
                  {busy && i === turns.length - 1 && (
                    <span role="status" className="ai-typing">
                      <span className="sr-only">Searching the portfolio</span>
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!busy && turns.length > 0 && (
            <div className="ai-next">
              {follow.map((q) => (
                <button key={q} onClick={() => send(q)}>
                  {q}
                </button>
              ))}
              <a onClick={close} href="/recruiter">
                Recruiter overview & resume ↗
              </a>
            </div>
          )}
        </div>
        <div className="ai-bottom">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <Dictation key={voice} language={language} onText={setDraft} />
            <textarea
              ref={input}
              rows={1}
              aria-label="Question"
              placeholder="Ask about Siddiq…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              required
              minLength={3}
              maxLength={320}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
            />
            <button
              aria-label="Send question"
              disabled={busy || draft.trim().length < 3}
            >
              <ArrowUp size={22} />
            </button>
          </form>
          <small>
            {assistant} receives your question and public excerpts to select
            matches. Leave out personal information.
          </small>
        </div>
      </dialog>
    </>
  );
}

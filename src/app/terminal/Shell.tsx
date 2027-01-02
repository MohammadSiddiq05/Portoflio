"use client";
import { useState, useRef, useEffect } from "react";
export function Shell({
  commands,
}: {
  commands: Record<string, [string, string][]>;
}) {
  const names = ["help", ...Object.keys(commands), "clear"];
  const [history, record] = useState<string[]>([]),
    [position, move] = useState(0),
    [input, set] = useState(""),
    [start, reset] = useState(0);
  const ref = useRef<HTMLInputElement>(null),
    log = useRef<HTMLDivElement>(null);
  const matches = names.filter((n) => n.startsWith(input.trim().toLowerCase()));
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history]);
  function execute(value: string) {
    const command = value.trim().toLowerCase();
    if (!command) return;
    record([...history, command]);
    move(history.length + 1);
    set("");
    if (command === "clear") reset(history.length + 1);
    ref.current?.focus();
  }
  return (
    <div className="shell">
      <div className="between">
        <strong>MS / portfolio</strong>
        <button onClick={() => execute("clear")}>Clear ×</button>
      </div>
      <p>Simulated session · ↑ ↓ history · Tab to complete a unique prefix</p>
      <div
        className="transcript"
        data-lenis-prevent
        role="log"
        aria-label="Command history"
      >
        {history.slice(start).map((cmd, i) => (
          <article key={start + i}>
            <b>› {cmd}</b>
            {cmd === "help" ? (
              <p>{names.join(" · ")}</p>
            ) : Object.hasOwn(commands, cmd) ? (
              commands[cmd].map(([text, href], j) => (
                <a key={j} href={href} download={cmd === "resume"}>
                  {text} ↗
                </a>
              ))
            ) : (
              <p>Unknown command. Try help.</p>
            )}
          </article>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          execute(input);
        }}
      >
        <label htmlFor="cmd">visitor ~$</label>
        <input
          ref={ref}
          id="cmd"
          autoComplete="off"
          spellCheck={false}
          maxLength={64}
          value={input}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Tab" &&
              !e.shiftKey &&
              matches.length === 1 &&
              matches[0] !== input
            ) {
              e.preventDefault();
              set(matches[0]);
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const next = Math.max(
                0,
                Math.min(
                  history.length,
                  position + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              move(next);
              set(history[next] || "");
            }
          }}
        />
        <button>Run ↵</button>
      </form>
      <div className="filters">
        {matches.map((n) => (
          <button key={n} onClick={() => execute(n)}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

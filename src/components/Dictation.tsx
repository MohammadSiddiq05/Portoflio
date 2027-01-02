"use client";
import { useState, useEffect, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
interface Speech {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
}
function support() {
  const w = window as Window & {
    SpeechRecognition?: new () => Speech;
    webkitSpeechRecognition?: new () => Speech;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
export function Dictation({
  language,
  onText,
}: {
  language: string;
  onText: (v: string) => void;
}) {
  const [enabled, set] = useState(false),
    [listening, listen] = useState(false),
    [error, fail] = useState(false);
  const mic = useRef<Speech | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = button.current?.closest("dialog");
    const stop = () => {
      mic.current?.abort();
      mic.current = null;
    };
    const frame = requestAnimationFrame(() => set(!!support()));
    dialog?.addEventListener("close", stop);
    return () => {
      cancelAnimationFrame(frame);
      stop();
      dialog?.removeEventListener("close", stop);
    };
  }, []);
  function start() {
    if (mic.current) {
      mic.current.abort();
      return;
    }
    const API = support();
    if (
      !API ||
      !confirm(
        "Allow dictation for this question? Your browser may send audio to its speech service. Review the text before sending.",
      )
    )
      return;
    const session = new API();
    mic.current = session;
    session.lang = language === "ur" ? "ur-PK" : "en-US";
    session.onresult = (e) => {
      if (mic.current === session)
        onText(e.results[0][0].transcript.slice(0, 320));
    };
    session.onerror = () => {
      if (mic.current === session) fail(true);
    };
    session.onend = () => {
      listen(false);
      mic.current = null;
    };
    try {
      fail(false);
      listen(true);
      session.start();
    } catch {
      session.onend();
      fail(true);
    }
  }
  return (
    <span hidden={!enabled}>
      <button
        ref={button}
        type="button"
        aria-label={listening ? "Stop listening" : "Dictate question"}
        onClick={start}
      >
        {listening ? <MicOff size={17} /> : <Mic size={17} />}
      </button>
      {error && <small role="alert">Voice unavailable</small>}
    </span>
  );
}

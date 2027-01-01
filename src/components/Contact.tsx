"use client";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
export function Contact({ email }: { email: string }) {
  const [message, set] = useState(""),
    [busy, lock] = useState(false);
  const id = useRef("");
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const enabled = !!key && process.env.NEXT_PUBLIC_CONTACT === "true";
  return (
    <form
      onChange={() => {
        id.current = "";
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const values = Object.fromEntries(new FormData(form));
        if (!enabled) {
          window.location.href =
            "mailto:" +
            email +
            "?subject=" +
            encodeURIComponent("Portfolio inquiry from " + values.name) +
            "&body=" +
            encodeURIComponent(values.message + "\n\n" + values.email);
          set("Finish sending in your email app, or use the address above.");
          return;
        }
        lock(true);
        set("Sending…");
        id.current ||= crypto.randomUUID();
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...values, id: id.current }),
            signal: AbortSignal.timeout(18000),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);
          set("Thank you. Your message is saved.");
          form.reset();
          id.current = "";
        } catch {
          set("Couldn’t confirm delivery. Please retry or email me directly.");
        } finally {
          lock(false);
          (
            window as Window & { turnstile?: { reset: () => void } }
          ).turnstile?.reset();
        }
      }}
    >
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={80} />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          required
          minLength={8}
          maxLength={4000}
          rows={4}
        />
      </label>
      {enabled && (
        <>
          <div
            className="cf-turnstile"
            data-sitekey={key}
            data-action="contact"
          />
          <script
            async
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          />
        </>
      )}
      <button className="btn" disabled={busy}>
        {enabled ? "Send message" : "Open email draft"}{" "}
        <ArrowUpRight size={17} />
      </button>
      <p role="status">{message}</p>
    </form>
  );
}

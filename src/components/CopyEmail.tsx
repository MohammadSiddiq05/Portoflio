"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, fail] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      fail(false);
    } catch {
      fail(true);
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button
      className="focus-ring inline-flex items-center gap-2 text-base text-secondary transition-colors duration-200 hover:text-mint"
      onClick={copy}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}{" "}
      {failed ? "Select email to copy" : copied ? "Copied" : "Copy email"}
    </button>
  );
}

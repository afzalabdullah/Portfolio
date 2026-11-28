"use client";
import { useState } from "react";

// Big email line: clicking copies it (falls back to mailto when the clipboard is unavailable).
export default function CopyEmail({ email }) {
  const [done, setDone] = useState(false);
  async function copy(e) {
    try {
      await navigator.clipboard.writeText(email);
      e.preventDefault();
      setDone(true);
      setTimeout(() => setDone(false), 2200);
    } catch {
      /* let the mailto link open instead */
    }
  }
  return (
    <a className="mt-8 inline-block max-w-full rounded-2xl border border-glass-border bg-glass px-6 py-[18px] backdrop-blur-xl" href={`mailto:${email}`} onClick={copy}>
      <span className="block border-b-2 border-current pb-1 font-display text-[clamp(1.05rem,2.2vw,1.6rem)] break-all text-accent">{email}</span>
      <span className="mt-2.5 block text-xs text-muted" aria-live="polite">{done ? "Copied to clipboard" : "Click to copy"}</span>
    </a>
  );
}

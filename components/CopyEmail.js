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
    <a className="copy-email" href={`mailto:${email}`} onClick={copy}>
      <span className="copy-text">{email}</span>
      <span className="copy-hint" aria-live="polite">{done ? "Copied to clipboard" : "Click to copy"}</span>
    </a>
  );
}

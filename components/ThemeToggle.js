"use client";
import { useEffect, useRef, useState } from "react";

const current = () => document.documentElement.dataset.theme || "dark";
function apply(next) {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
}

// Light/dark switch. Going to light asks first with a playful warning; going back to dark is instant.
export default function ThemeToggle() {
  const [ask, setAsk] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!ask) return;
    const away = (e) => !box.current?.contains(e.target) && setAsk(false);
    const esc = (e) => e.key === "Escape" && setAsk(false);
    addEventListener("pointerdown", away);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", esc); };
  }, [ask]);

  function click() {
    if (current() === "dark") setAsk((a) => !a);
    else apply("dark");
  }

  return (
    <div className="theme-wrap" ref={box}>
      <button className="theme-toggle" onClick={click} aria-label="Switch between light and dark theme" aria-expanded={ask}>
        <svg className="moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>
        <svg className="sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      </button>
      {ask && (
        <div className="theme-ask" role="dialog" aria-label="Switch to light mode">
          <p>Careful: light mode is bright enough to wake the whole team at 3 a.m.</p>
          <button className="btn primary" autoFocus onClick={() => { apply("light"); setAsk(false); }}>Switch to light</button>
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

// Minimal top bar: my name on the left, search + theme switch on the right. Turns solid once scrolled.
export default function Nav() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${solid ? "border-line bg-bg/60 shadow-sm backdrop-blur-xl" : "border-transparent"}`}>
      <div className={`flex items-center gap-2 px-[clamp(16px,2.5vw,32px)] transition-[height] duration-300 sm:gap-4 ${solid ? "h-16" : "h-[78px]"}`}>
        <a href="#top" className="mr-auto grid leading-tight">
          <span className="font-semibold whitespace-nowrap">Abdullah Afzal</span>
          <span className="hidden text-xs text-muted sm:block">System Design Engineer / Architect</span>
        </a>
        <button type="button" onClick={() => dispatchEvent(new Event("open-palette"))}
          className="hidden items-center gap-3 rounded-full border border-line-2 bg-glass px-4 py-2 text-sm text-muted backdrop-blur-md transition-colors hover:border-accent hover:text-ink md:flex">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          Jump to…
          <kbd className="rounded-md border border-line-2 px-1.5 text-xs">Ctrl K</kbd>
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}

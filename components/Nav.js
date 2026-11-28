"use client";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

// Minimal top bar: my name on the left, the light/dark switch on the right. Turns solid once scrolled.
export default function Nav() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav${solid ? " solid" : ""}`}>
      <div className="wrap nav-inner">
        <a href="#top" className="brand">
          <span className="brand-text">
            <span className="brand-name">Abdullah Afzal</span>
            <span className="brand-role">System Design Engineer / Architect</span>
          </span>
        </a>
        <ThemeToggle />
      </div>
    </header>
  );
}

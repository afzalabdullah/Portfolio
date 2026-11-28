"use client";
import { useEffect, useState } from "react";

const MAX_WAIT = 9000; // never hold the page longer than this, even if WebGL fails

// Full-screen loader: waits for fonts, the page and the 3D scene's first frames, then lifts.
// Sets data-loaded on <html> so the cube starts its fly-in only once it can be seen.
export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    let shown = 0, target = 8, raf = 0, done = false;
    const steps = { fonts: false, page: false, scene: false };
    const bump = (k) => {
      if (steps[k]) return;
      steps[k] = true;
      target = 8 + 92 * (Object.values(steps).filter(Boolean).length / 3);
    };
    const finish = () => {
      if (done) return;
      done = true;
      target = 100;
    };
    // count up smoothly toward whatever has really finished loading
    const tick = () => {
      shown += (target - shown) * 0.08 + (shown < target ? 0.15 : 0);
      shown = Math.min(shown, target);
      setPct(Math.round(shown));
      if (done && shown >= 99.5) {
        root.dataset.loaded = "1";
        root.style.overflow = "";
        setGone(true);
        setTimeout(() => setRemoved(true), 700);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    document.fonts?.ready.then(() => bump("fonts"));
    if (document.readyState === "complete") bump("page"); else addEventListener("load", () => bump("page"), { once: true });
    // the cube only mounts on screens that show it; everywhere it renders, wait for its first frames
    const onScene = () => bump("scene");
    addEventListener("scene-ready", onScene);
    const check = setInterval(() => { if (Object.values(steps).every(Boolean)) finish(); }, 100);
    const cap = setTimeout(finish, MAX_WAIT);
    return () => {
      cancelAnimationFrame(raf); clearInterval(check); clearTimeout(cap);
      removeEventListener("scene-ready", onScene);
      root.style.overflow = "";
    };
  }, []);

  if (removed) return null;
  return (
    <>
    <noscript><style>{"#preloader{display:none}.hero-in>*{opacity:1!important}"}</style></noscript>
    <div id="preloader" role="status" aria-live="polite" aria-label={gone ? "Loaded" : `Loading, ${pct}%`}
      className={`fixed inset-0 z-[200] flex flex-col justify-between bg-bg px-[clamp(16px,4vw,56px)] py-10 transition-[opacity,transform] duration-700 ease-out ${gone ? "pointer-events-none -translate-y-4 opacity-0" : ""}`}>
      <span className="text-sm text-muted">Abdullah Afzal</span>
      <div>
        <p className="font-display text-[clamp(4rem,16vw,13rem)] leading-none font-bold tracking-tighter tabular-nums">
          {pct}<span className="text-accent">%</span>
        </p>
        <div className="mt-6 h-[3px] w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-4 text-sm text-muted">{pct < 40 ? "Loading fonts and pages" : pct < 100 ? "Building the 3D scene" : "Ready"}</p>
      </div>
    </div>
    </>
  );
}

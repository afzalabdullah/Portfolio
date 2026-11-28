"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { deckKeys } from "../data/keys";

const LoaderCube = dynamic(() => import("./three/LoaderCube"), { ssr: false });

const MAX_WAIT = 9000; // never hold the page longer than this, even if WebGL fails

// Full-screen loader: waits for fonts, the page and the 3D scene's first frames, then lifts.
// Sets data-loaded on <html> so the cube starts its fly-in only once it can be seen.
export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const [removed, setRemoved] = useState(false);
  const progress = useRef(0); // 0..1, read every frame by the 3D cube

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    let shown = 0, target = 8, raf = 0, done = false, last = performance.now();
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
    const tick = (now = performance.now()) => {
      const dt = Math.min((now - last) / 1000, 1); last = now; // time based, so slow frame rates still finish
      // capped so the cube is always seen being built, block by block
      shown += Math.min((target - shown) * (1 - Math.exp(-dt * 5)) + (shown < target ? dt * 12 : 0), dt * 45);
      shown = Math.min(shown, target);
      progress.current = shown / 100;
      setPct(Math.round(shown));
      if (done && shown >= 99.5) {
        progress.current = 1;
        setTimeout(() => { // let the last block land and the finished cube spin
          root.dataset.loaded = "1";
          root.style.overflow = "";
          setGone(true);
          setTimeout(() => setRemoved(true), 700);
        }, 900);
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
      className={`fixed inset-0 z-[200] grid grid-rows-[auto_minmax(0,1fr)_auto] bg-bg px-[clamp(16px,4vw,56px)] py-8 transition-[opacity,transform] duration-700 ease-out ${gone ? "pointer-events-none scale-105 opacity-0" : ""}`}>
      <div className="flex items-center justify-between text-sm text-muted">
        <span>Abdullah Afzal</span>
        <span>System Design Engineer / Architect</span>
      </div>
      <div className="min-h-0" aria-hidden="true"><LoaderCube keys={deckKeys} progress={progress} /></div>
      <div>
        <div className="flex items-end justify-between gap-6">
          <p className="text-sm text-muted">{pct < 40 ? "Loading fonts and pages" : pct < 100 ? "Placing the stack, one block at a time" : "Ready"}</p>
          <p className="font-display text-[clamp(3rem,9vw,7rem)] leading-none font-bold tracking-tighter tabular-nums">
            {pct}<span className="text-accent">%</span>
          </p>
        </div>
        <div className="mt-5 h-[3px] w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
    </>
  );
}

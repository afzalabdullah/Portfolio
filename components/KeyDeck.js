"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

// three.js only runs in the browser and is heavy, so it loads after the page is interactive.
const Cubes3D = dynamic(() => import("./three/Cubes3D"), { ssr: false, loading: () => <div className="deck-loading" /> });

const lerp = (a, b, t) => a + (b - a) * t;

// True while the element is on screen and no full-screen panel (project, resume, game) covers the page,
// so the 3D scene only spends frames when someone can see it.
function useOnScreen(ref) {
  const [seen, setSeen] = useState(true);
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(ref.current);
    const check = () => setCovered(!!document.querySelector("dialog[open]:not([aria-label='Command palette'])"));
    const mo = new MutationObserver(check);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [ref]);
  return seen && !covered;
}

// My stack as a 3D cube of logo blocks. Drag to orbit it; hover a block to pop it out.
// On wide screens it lifts out of the hero as you scroll and stays behind the page, changing shape (see Cubes3D).
export default function KeyDeck({ keys }) {
  const holder = useRef(null);
  const scene = useRef(null);
  const [floating, setFloating] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const active = useOnScreen(scene);

  useEffect(() => {
    const el = scene.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia("(min-width: 1101px)");
    let base = null;
    const measure = () => {
      const r = holder.current.getBoundingClientRect();
      base = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 - 20 };
    };
    const onScroll = () => {
      const p = Math.min(scrollY / (innerHeight * 0.9), 1);
      el.style.setProperty("--px", lerp(base.x, innerWidth * 0.5, p).toFixed(1));
      el.style.setProperty("--py", lerp(base.y, innerHeight * 0.5, p).toFixed(1));
      el.style.setProperty("--ps", lerp(1, 0.82, p).toFixed(3));
      el.style.setProperty("--po", lerp(1, 0.4, p).toFixed(3));
      setAsleep(p > 0.35);
    };
    const setup = () => {
      const on = wide.matches && !calm;
      setFloating(on);
      if (!on) return removeEventListener("scroll", onScroll);
      const y = scrollY;
      scrollTo(0, 0); // measure from the top so the start position matches the hero layout
      measure();
      scrollTo(0, y);
      onScroll();
      addEventListener("scroll", onScroll, { passive: true });
    };
    setup();
    addEventListener("resize", setup);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", setup);
    };
  }, []);

  return (
    <div className="grid justify-items-center gap-8 lg:-mt-[90px] lg:min-h-[560px] lg:content-end" ref={holder}>
      <div className={`deck-scene relative z-0 h-[340px] w-full touch-pan-y cursor-grab active:cursor-grabbing sm:h-[440px] sm:w-[min(560px,100%)] lg:h-[560px] lg:w-[720px] xl:h-[590px] xl:w-[780px]${floating ? " floating" : ""}${asleep ? " asleep" : ""}`} ref={scene}
        role="group" aria-label="My stack, as a 3D cube">
        <Cubes3D keys={keys} active={active} />
      </div>
      <ul className="sr-only">{keys.map((k) => <li key={k.name}>{k.name}: {k.note}</li>)}</ul>
    </div>
  );
}

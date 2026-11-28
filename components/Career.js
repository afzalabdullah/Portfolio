"use client";
import { useEffect, useRef } from "react";

// Career path: a rail that fills as you scroll through the roles.
export default function Career({ items }) {
  const wrap = useRef(null);

  useEffect(() => {
    const el = wrap.current;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      el.style.setProperty("--fill", p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <ol className="career" ref={wrap}>
      {items.map((e) => (
        <li key={e.subtitle + e.start} className={e.current ? "now" : ""}>
          <div className="c-when">
            <span>{e.date}</span>
            <span className="c-place">{e.place}</span>
          </div>
          <div className="c-body">
            <h3>{e.subtitle}</h3>
            <p className="c-org">{e.title}{e.current && <span className="live"><span className="pulse" aria-hidden="true" />Current</span>}</p>
            <p className="c-detail">{e.detail}</p>
            {e.highlights?.length > 0 && <ul className="chips">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
          </div>
        </li>
      ))}
    </ol>
  );
}

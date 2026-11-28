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
    <ol className="relative pl-9" ref={wrap}>
      <span aria-hidden="true" className="absolute top-2.5 bottom-2.5 left-[7px] w-0.5 bg-line-2" />
      <span aria-hidden="true" className="rail-fill absolute top-2.5 bottom-2.5 left-[7px] w-0.5 bg-gradient-to-b from-accent-2 to-accent" />
      {items.map((e) => (
        <li key={e.subtitle + e.start} data-reveal className="relative grid gap-2.5 pb-7 lg:grid-cols-[220px_1fr] lg:gap-8">
          <span aria-hidden="true" className={`absolute top-2 -left-9 z-10 size-4 rounded-full border-2 ${e.current ? "border-accent bg-accent shadow-[0_0_0_6px_var(--accent-soft)]" : "border-line-2 bg-bg"}`} />
          <div className="grid gap-1 pt-1 text-[.95rem]">
            <span>{e.date}</span>
            <span className="text-sm text-muted">{e.place}</span>
          </div>
          <div className="glass p-6">
            <h3 className="text-[clamp(1.4rem,2.4vw,1.95rem)] leading-tight font-semibold tracking-tight">{e.subtitle}</h3>
            <p className="mt-1.5 mb-3 flex flex-wrap items-center gap-3 font-medium text-accent">
              {e.title}
              {e.current && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-live/15 px-2.5 py-0.5 text-xs font-medium text-live-text">
                  <span className="size-[7px] rounded-full bg-live animate-[pulse-ring_2s_infinite]" aria-hidden="true" />Current
                </span>
              )}
            </p>
            <p className="mb-3.5 max-w-[64ch] text-muted">{e.detail}</p>
            {e.highlights?.length > 0 && (
              <ul className="flex flex-wrap gap-2">{e.highlights.map((h) => <li key={h} className="rounded-full border border-glass-border bg-glass px-3 py-1 text-xs text-muted">{h}</li>)}</ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

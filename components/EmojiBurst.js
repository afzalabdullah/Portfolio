"use client";
import { useEffect, useState } from "react";
import { isLite } from "./lite";

const EMOJIS = ["❤️", "😂", "😮", "😢", "😡", "🔥"]; // clockwise from the top
const R = 100; // ring radius, px
// Shaken one by one, never a shared ancestor: a transform on an ancestor would unpin the fixed hero cube.
const SHAKE = "nav, #top .hero-in > :first-child, .deck-scene, main, footer";

function burst(emoji, x, y) {
  const calm = isLite();
  if (!calm) {
    document.querySelectorAll(SHAKE).forEach((el) => el.animate(
      [0, 1, 2, 3, 4, 5, 6, 7, 0].map((i) => ({ translate: i ? `${(i % 2 ? 1 : -1) * (9 - i)}px ${(i % 3 - 1) * (8 - i)}px` : "0 0" })),
      { duration: 520, easing: "ease-out", composite: "add" }));
  }
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:300;overflow:hidden";
  document.body.append(layer);
  const n = calm ? 10 : 34;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.textContent = emoji;
    const size = 18 + Math.random() * 30;
    s.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${size}px;line-height:1;will-change:transform`;
    layer.append(s);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * Math.max(innerWidth, innerHeight) * 0.45;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    s.animate([
      { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy * 0.7}px)) scale(1) rotate(${dx / 4}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 220}px)) scale(.9) rotate(${dx / 2}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 700, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
  }
  setTimeout(() => layer.remove(), 2200);
}

// Hold the right mouse button: a ring of 6 emojis opens at the pointer, a knob in the middle follows it.
// Move onto one and let go to burst it across a shaking screen; letting go in the middle cancels.
// Inputs, links, dialogs and Shift+right-click keep the browser's own menu.
const skip = (e) => e.shiftKey || e.target.closest?.("input, textarea, [contenteditable], dialog, a");

export default function EmojiBurst() {
  const [at, setAt] = useState(null);
  const [hot, setHot] = useState(-1);
  const [knob, setKnob] = useState([0, 0]);

  useEffect(() => {
    const menu = (e) => { if (!skip(e)) e.preventDefault(); };
    const down = (e) => {
      if (e.button !== 2 || e.pointerType !== "mouse" || skip(e)) return;
      const m = R + 40;
      setAt({ x: Math.min(Math.max(e.clientX, m), innerWidth - m), y: Math.min(Math.max(e.clientY, m), innerHeight - m) });
      setHot(-1); setKnob([0, 0]);
    };
    addEventListener("contextmenu", menu);
    addEventListener("pointerdown", down);
    return () => { removeEventListener("contextmenu", menu); removeEventListener("pointerdown", down); };
  }, []);

  useEffect(() => {
    if (!at) return;
    const which = (dx, dy) => Math.hypot(dx, dy) < 40 ? -1 // the middle cancels
      : ((Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 3)) % 6) + 6) % 6; // slot 0 on top, clockwise
    const move = (e) => {
      const dx = e.clientX - at.x, dy = e.clientY - at.y, d = Math.hypot(dx, dy), k = Math.min(d, 22) / (d || 1);
      setKnob([dx * k, dy * k]);
      setHot(which(dx, dy));
    };
    const up = (e) => {
      if (e.button !== 2) return;
      const i = which(e.clientX - at.x, e.clientY - at.y);
      setAt(null);
      if (i >= 0) burst(EMOJIS[i], at.x + Math.cos(-Math.PI / 2 + i * Math.PI / 3) * R, at.y + Math.sin(-Math.PI / 2 + i * Math.PI / 3) * R);
    };
    const close = () => setAt(null);
    const key = (e) => e.key === "Escape" && close();
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("keydown", key);
    addEventListener("scroll", close);
    addEventListener("blur", close);
    return () => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("keydown", key);
      removeEventListener("scroll", close); removeEventListener("blur", close);
    };
  }, [at]);

  if (!at) return null;
  return (
    <div role="menu" aria-label="Send an emoji" className="pointer-events-none fixed z-[250] select-none" style={{ left: at.x, top: at.y }}>
      <span className="absolute grid size-12 -translate-1/2 animate-pop place-items-center rounded-full border-2 border-ink/70 bg-[#1c1c1c] shadow-lg">
        <span className="size-3 rounded-full bg-accent shadow-[0_0_10px_var(--accent)] transition-transform duration-75" style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
      </span>
      {EMOJIS.map((em, i) => {
        const ang = -Math.PI / 2 + i * (Math.PI / 3);
        return (
          <span key={em} role="menuitem" aria-label={em}
            className={`absolute grid size-14 -translate-1/2 animate-pop place-items-center rounded-full border text-[1.7rem] shadow-lg transition-[scale,border-color,background-color] duration-150 ${hot === i ? "scale-125 border-accent bg-[#2a2a2a]" : "border-white/10 bg-[#1c1c1c]/90"}`}
            style={{ left: Math.cos(ang) * R, top: Math.sin(ang) * R }}>
            {em}
          </span>
        );
      })}
    </div>
  );
}

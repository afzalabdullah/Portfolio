"use client";
import { useEffect, useRef } from "react";

const WRAP = ".icon-btn, .theme-toggle"; // bare icon buttons the blob fills
const LINKS = "a, button, [role=button], summary, label";
const SIZE = 28;

// Solid blob that trails the mouse (stretching a little with speed) plus a dot that replaces the pointer.
// Over a bare icon button the blob settles behind it as a rounded square; difference blending flips the icon colour.
export default function Cursor() {
  const blob = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = blob.current, pt = dot.current;
    const root = document.documentElement;
    let mx = -100, my = -100, x = mx, y = my, w = SIZE, h = SIZE, r = SIZE / 2;
    let vx = 0, vy = 0, last = performance.now(), raf = 0, under = null, shown = false, down = false;

    // What the pointer is over; re-checked on scroll too, since the page moves under a still mouse.
    // The loop sleeps once the blob has caught up, and any input wakes it again.
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const look = () => { under = document.elementFromPoint(mx, my); wake(); };
    const move = (e) => {
      mx = e.clientX; my = e.clientY; look();
      if (!shown) { x = mx; y = my; shown = true; }
    };
    const hide = () => { shown = false; wake(); };
    const press = () => { down = true; wake(); };
    const release = () => { down = false; wake(); };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const wrap = under?.closest?.(WRAP);
      const link = !wrap && under?.closest?.(LINKS);
      const deck = !wrap && !link && under?.closest?.(".deck-scene");

      let tx = mx, ty = my, tw = SIZE, th = SIZE, tr = SIZE / 2;
      if (wrap) {
        const b = wrap.getBoundingClientRect();
        tx = b.left + b.width / 2; ty = b.top + b.height / 2;
        tw = b.width + 6; th = b.height + 6; tr = 12;
      } else if (link) { tw = th = 10; tr = 5; } // shrink over normal buttons so it never recolours them
      else if (deck) { tw = th = 12; tr = 6; }
      if (down) { tw *= 0.85; th *= 0.85; }

      // frame-rate independent easing
      const kp = 1 - Math.exp(-dt * (wrap ? 22 : 16));
      const ks = 1 - Math.exp(-dt * 18);
      const px = x, py = y;
      x += (tx - x) * kp; y += (ty - y) * kp;
      w += (tw - w) * ks; h += (th - h) * ks; r += (tr - r) * ks;

      // smoothed velocity drives a small stretch, only while free (not wrapping a button)
      const sm = 1 - Math.exp(-dt * 12);
      vx += ((x - px) / Math.max(dt, 1e-3) - vx) * sm;
      vy += ((y - py) / Math.max(dt, 1e-3) - vy) * sm;
      const speed = wrap ? 0 : Math.min(Math.hypot(vx, vy) / 2500, 0.3);
      const angle = speed > 0.01 ? Math.atan2(vy, vx) : 0;

      el.style.width = `${w}px`; el.style.height = `${h}px`; el.style.borderRadius = `${Math.min(r, w / 2, h / 2)}px`;
      el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${angle}rad) scale(${1 + speed}, ${1 - speed * 0.5})`;
      pt.style.transform = `translate(${mx - 2}px, ${my - 2}px)`;
      el.style.opacity = shown && !deck ? (wrap ? 1 : 0.85) : 0; // hidden over the 3D cube
      el.classList.toggle("on", !!wrap);
      pt.style.opacity = shown && !wrap && !deck ? 1 : 0;
      const settled = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tw - w) + Math.abs(th - h) + Math.abs(tr - r) < 0.3 && Math.hypot(vx, vy) < 1;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    root.classList.add("has-cursor");
    raf = requestAnimationFrame(tick);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", look, { passive: true });
    document.addEventListener("pointerleave", hide);
    addEventListener("blur", hide);
    addEventListener("pointerdown", press);
    addEventListener("pointerup", release);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      removeEventListener("pointermove", move);
      removeEventListener("scroll", look);
      document.removeEventListener("pointerleave", hide);
      removeEventListener("blur", hide);
      removeEventListener("pointerdown", press);
      removeEventListener("pointerup", release);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={blob} aria-hidden="true" />
      <svg className="cursor-dot" ref={dot} aria-hidden="true" viewBox="0 0 22 24" width="22" height="24"><path d="M2 2 L20 10.5 L12 12.5 L8.5 21 Z" /></svg>
    </>
  );
}

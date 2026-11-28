"use client";
import { useEffect } from "react";

const TARGETS = ".sec-head, .statement, .companies li, .showcase, .also-grid > li, .layer, .career > li, .gh-card, .learn-card, .foot-top > *, .foot-mark";

// Fades content up as it scrolls into view; siblings stagger. Skipped entirely when the visitor prefers less motion.
export default function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = document.querySelectorAll(TARGETS);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--rd", `${Math.min(i, 5) * 80}ms`);
      el.classList.add("reveal");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}

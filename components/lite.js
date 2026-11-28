// Low-power device: few cores, little memory, data saver, reduced motion, or ?lite to test.
// React hydration drops attributes set on <html> by the head script, so this is checked directly.
export const isLite = () => {
  if (typeof window === "undefined") return false;
  const n = navigator, c = n.connection;
  return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 4 || !!c?.saveData
    || matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]lite(=|&|$)/.test(location.search);
};

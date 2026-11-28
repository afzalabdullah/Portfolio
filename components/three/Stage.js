"use client";
import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export const ACCENT = "#a3e635";

// Tracks the site's light/dark switch so materials can follow it.
export function useDarkTheme() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme !== "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

// A key's logo (SVG path) or short text on a canvas texture; fill=true paints the brand colour behind it.
const cache = new Map();
export function logoTexture(k, fill = false) {
  const id = `${k.name}|${fill}`;
  if (cache.has(id)) return cache.get(id);
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (fill) { g.fillStyle = k.bg; g.fillRect(0, 0, size, size); }
  g.fillStyle = k.fg;
  if (k.path) {
    const s = (size * 0.56) / 24;
    g.translate((size - 24 * s) / 2, (size - 24 * s) / 2);
    g.scale(s, s);
    g.fill(new Path2D(k.path));
  } else {
    g.font = "800 100px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(k.text, size / 2, size / 2 + 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(id, t);
  return t;
}

// Small seeded random so layouts are the same on every load.
export function seeded(seed = 7) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// Shared studio: lights, local light panels (no network), soft floor shadow, drag to orbit.
export default function Stage({ children, camera, shadowY = -1.6, autoRotate = false }) {
  const dark = useDarkTheme();
  return (
    <Canvas shadows dpr={[1, 2]} camera={camera || { position: [0, 6.5, 9.5], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={dark ? 0.4 : 0.75} />
      <directionalLight position={[4, 9, 5]} intensity={dark ? 2.2 : 2.6} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-6, 3, -4]} intensity={dark ? 30 : 12} color={ACCENT} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.5} position={[0, 6, 2]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={1.5} color={ACCENT} position={[6, 2, -3]} scale={3} />
      </Environment>
      {typeof children === "function" ? children(dark) : children}
      <ContactShadows position={[0, shadowY, 0]} opacity={dark ? 0.7 : 0.35} scale={16} blur={2.6} far={5} />
      <OrbitControls enableZoom={false} enablePan={false} enableDamping rotateSpeed={0.6}
        autoRotate={autoRotate} autoRotateSpeed={0.6} minPolarAngle={0.2} maxPolarAngle={1.35} />
    </Canvas>
  );
}

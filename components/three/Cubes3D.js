"use client";
import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import Stage, { seeded, logoTexture } from "./Stage";

const S = 0.9; // cube pitch
const COUNT = 27;
const smooth = (t) => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;
const turn = (d) => ((((d + Math.PI) % TAU) + TAU) % TAU) - Math.PI; // shortest way round

// Where each of the 27 blocks sits in every shape, in scroll order:
// Rubik cube → scattered cloud → sphere → double helix → orbit ring.
function formations() {
  const rnd = seeded(5);
  const cube = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cube.push(new THREE.Vector3(x * S, y * S, z * S));
  cube.sort((a, b) => b.length() - a.length() || rnd() - 0.5); // logo blocks on the outside, plain one in the centre

  const cloud = cube.map(() => new THREE.Vector3((rnd() - 0.5) * 7, (rnd() - 0.5) * 4.6, (rnd() - 0.5) * 5));
  const sphere = cube.map((_, i) => { // even points on a sphere (Fibonacci spiral)
    const y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(2.1);
  });
  const helix = cube.map((_, i) => {
    const strand = i % 2, t = Math.floor(i / 2) / 13, a = t * Math.PI * 3.2 + strand * Math.PI;
    return new THREE.Vector3(Math.cos(a) * 1.3, (t - 0.5) * 4.4, Math.sin(a) * 1.3);
  });
  const ring = cube.map((_, i) => {
    const a = (i / COUNT) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 2.4, Math.sin(a * 3) * 0.3, Math.sin(a) * 2.4);
  });
  const spin = cube.map(() => new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); // tumble while scattered
  const from = cube.map(() => new THREE.Vector3((rnd() - 0.5) * 14, (rnd() - 0.2) * 8, (rnd() - 0.5) * 10));
  return { shapes: [cube, cloud, sphere, helix, ring], sizes: [1, 0.8, 0.5, 0.55, 0.6], spin, from };
}

// 0 at the top of the page, rising by one for each next shape until the bottom.
const scrollShape = (n) => {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(scrollY / max, 1) * (n - 1) : 0;
};

function Cube({ k, i, F, state, dark, hot, onHover, onLeave }) {
  const ref = useRef();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    const { f, born } = state.current;
    if (born == null) return; // waits behind the loading screen
    // fly-in on arrival
    const t = THREE.MathUtils.clamp((clock.elapsedTime - born - 0.2 - i * 0.05) / 1.1, 0, 1);
    const intro = 1 - Math.pow(1 - t, 3);
    // blend between the two shapes either side of the scroll position
    const a = Math.floor(f), b = Math.min(a + 1, F.shapes.length - 1), m = smooth(f - a);
    v.lerpVectors(F.shapes[a][i], F.shapes[b][i], m);
    if (hot && f < 0.2) v.addScaledVector(F.shapes[0][i].clone().normalize(), 0.45);
    if (t < 1) v.lerpVectors(F.from[i], v, intro);
    g.position.lerp(v, t < 1 ? 1 : 1 - Math.exp(-dt * 8));
    g.scale.setScalar(THREE.MathUtils.lerp(F.sizes[a], F.sizes[b], m)); // smaller blocks so the outline of each shape reads
    // squared up as a cube, tumbling everywhere else
    const loose = Math.min(f, 1);
    const sp = F.spin[i];
    g.rotation.set((1 - intro) * 3 + sp.x * loose, (1 - intro) * 2 + sp.y * loose, sp.z * loose);
  });
  return (
    <group ref={ref} position={F.from[i]} onPointerOver={(e) => { if (!k) return; e.stopPropagation(); onHover(); }} onPointerOut={onLeave}>
      <RoundedBox args={[S * 0.92, S * 0.92, S * 0.92]} radius={0.1} smoothness={4} castShadow>
        <meshPhysicalMaterial color={k ? k.bg : dark ? "#1f1f1f" : "#e5e5e5"} roughness={0.3} clearcoat={0.8} />
      </RoundedBox>
      {/* RoundedBox UVs stretch a texture, so the logo sits on its own flat plane on every face */}
      {k && FACES.map(([pos, rot], j) => (
        <mesh key={j} position={pos} rotation={rot}>
          <planeGeometry args={[S * 0.6, S * 0.6]} />
          <meshBasicMaterial map={logoTexture(k)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

const H = S * 0.46 + 0.003;
const FACES = [
  [[0, 0, H], [0, 0, 0]], [[0, 0, -H], [0, Math.PI, 0]],
  [[H, 0, 0], [0, Math.PI / 2, 0]], [[-H, 0, 0], [0, -Math.PI / 2, 0]],
  [[0, H, 0], [-Math.PI / 2, 0, 0]], [[0, -H, 0], [Math.PI / 2, 0, 0]],
];

// Logo blocks fly in and lock into a cube; scrolling breaks it apart and rebuilds it as other shapes.
function Block({ keys, dark }) {
  const [hot, setHot] = useState(null);
  const group = useRef();
  const F = useMemo(formations, []);
  const state = useRef({ f: 0, born: null, frames: 0 });
  useFrame(({ clock }, dt) => {
    const s = state.current;
    if (++s.frames === 3) dispatchEvent(new Event("scene-ready")); // first frames drawn: the loader can lift
    if (s.born == null && document.documentElement.dataset.loaded) s.born = clock.elapsedTime;
    s.f += (scrollShape(F.shapes.length) - s.f) * (1 - Math.exp(-dt * 6)); // eased so fast scrolling still reads as motion
    // the cube tumbles on every axis; the other shapes settle upright and turn slowly so their outline stays clear
    const r = group.current.rotation, loose = Math.min(s.f, 1), k = 1 - Math.exp(-dt * 2 * loose);
    r.y += dt * 0.4;
    if (loose < 0.5) { r.x += dt * 0.31; r.z += dt * 0.17; } else { r.x += turn(0.25 - r.x) * k; r.z += turn(-r.z) * k; }
  });
  return (
    <group ref={group} rotation={[0.35, 0.6, 0]} onPointerOut={() => setHot(null)}>
      {F.shapes[0].map((_, i) => (
        <Cube key={i} i={i} k={keys[i]} F={F} state={state} dark={dark} hot={hot === i}
          onHover={() => setHot(i)} onLeave={() => setHot((h) => (h === i ? null : h))} />
      ))}
    </group>
  );
}

export default function Cubes3D({ keys }) {
  return (
    <Stage camera={{ position: [0, 3, 8.5], fov: 34 }} shadowY={-2.2}>
      {(dark) => <Block keys={keys} dark={dark} />}
    </Stage>
  );
}

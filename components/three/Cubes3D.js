"use client";
import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import Stage, { seeded, logoTexture } from "./Stage";

const S = 0.9; // cube pitch

function Cube({ k, home, from, delay, dark, hot, onHover, onLeave }) {
  const ref = useRef();
  const born = useRef(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    born.current ??= clock.elapsedTime;
    const t = THREE.MathUtils.clamp((clock.elapsedTime - born.current - delay) / 1.1, 0, 1);
    const e = 1 - Math.pow(1 - t, 3);
    v.lerpVectors(from, home, e);
    if (hot) v.addScaledVector(home.clone().normalize(), 0.45);
    ref.current.position.lerp(v, t < 1 ? 1 : 0.2);
    ref.current.rotation.set((1 - e) * 3, (1 - e) * 2, 0);
  });
  return (
    <group ref={ref} position={from} onPointerOver={(e) => { if (!k) return; e.stopPropagation(); onHover(); }} onPointerOut={onLeave}>
      <RoundedBox args={[S * 0.92, S * 0.92, S * 0.92]} radius={0.1} smoothness={4} castShadow>
        <meshPhysicalMaterial color={k ? k.bg : dark ? "#1f1f1f" : "#e5e5e5"} roughness={0.3} clearcoat={0.8} />
      </RoundedBox>
      {/* RoundedBox UVs stretch a texture, so the logo sits on its own flat plane on every face */}
      {k && FACES.map(([pos, rot], i) => (
        <mesh key={i} position={pos} rotation={rot}>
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

// Option 5: logo cubes fly in from all sides and lock together into one block; hovering pops a cube out.
function Block({ keys, dark }) {
  const [hot, setHot] = useState(null);
  const group = useRef();
  const slots = useMemo(() => {
    const rnd = seeded(5);
    const all = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) all.push(new THREE.Vector3(x * S, y * S, z * S));
    // logo cubes go on the outside, the hidden centre stays plain
    all.sort((a, b) => b.length() - a.length() || rnd() - 0.5);
    return all.map((home, i) => ({
      home,
      from: new THREE.Vector3((rnd() - 0.5) * 14, (rnd() - 0.2) * 8, (rnd() - 0.5) * 10),
      delay: 0.2 + i * 0.06,
    }));
  }, []);
  // tumbles on all three axes so every face comes round
  useFrame((_, dt) => { const r = group.current.rotation; r.x += dt * 0.31; r.y += dt * 0.4; r.z += dt * 0.17; });
  return (
        <group ref={group} rotation={[0.35, 0.6, 0]} onPointerOut={() => setHot(null)}>
          {slots.map((s, i) => (
            <Cube key={i} k={keys[i]} {...s} dark={dark} hot={hot === i} onHover={() => setHot(i)} onLeave={() => setHot((h) => (h === i ? null : h))} />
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

"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { ACCENT, seeded, logoTexture } from "./Stage";

const S = 0.9;
const H = S * 0.46 + 0.003;
const FACES = [
  [[0, 0, H], [0, 0, 0]], [[0, 0, -H], [0, Math.PI, 0]],
  [[H, 0, 0], [0, Math.PI / 2, 0]], [[-H, 0, 0], [0, -Math.PI / 2, 0]],
  [[0, H, 0], [-Math.PI / 2, 0, 0]], [[0, -H, 0], [Math.PI / 2, 0, 0]],
];

// One logo block: hidden until loading reaches its turn, then flies in spinning and snaps into its slot.
function Piece({ k, home, from, spin, index, progress }) {
  const ref = useRef();
  const t0 = useRef(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (t0.current == null) {
      if (progress.current * 27 < index + 1) { g.visible = false; return; }
      t0.current = clock.elapsedTime;
    }
    g.visible = true;
    const t = Math.min((clock.elapsedTime - t0.current) / 0.55, 1);
    const e = 1 - Math.pow(1 - t, 3);
    g.position.lerpVectors(from, home, e);
    g.rotation.set(spin.x * (1 - e), spin.y * (1 - e), spin.z * (1 - e));
    g.scale.setScalar(0.4 + 0.6 * e + (t > 0.85 ? Math.sin((t - 0.85) / 0.15 * Math.PI) * 0.06 : 0)); // little bump on landing
  });
  return (
    <group ref={ref} visible={false}>
      <RoundedBox args={[S * 0.92, S * 0.92, S * 0.92]} radius={0.1} smoothness={3}>
        <meshPhysicalMaterial color={k.bg} roughness={0.3} clearcoat={0.8} />
      </RoundedBox>
      {FACES.map(([pos, rot], j) => (
        <mesh key={j} position={pos} rotation={rot}>
          <planeGeometry args={[S * 0.6, S * 0.6]} />
          <meshBasicMaterial map={logoTexture(k)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Build({ keys, progress }) {
  const group = useRef();
  const pieces = useMemo(() => {
    const rnd = seeded(11);
    const out = [];
    // bottom layer first, so the cube is stacked up like it is being built
    for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) {
      const home = new THREE.Vector3(x * S, y * S, z * S);
      const dir = new THREE.Vector3(rnd() - 0.5, rnd() * 0.8 + 0.4, rnd() - 0.5).normalize();
      out.push({ home, from: home.clone().addScaledVector(dir, 7), spin: new THREE.Euler(rnd() * 8 - 4, rnd() * 8 - 4, rnd() * 8 - 4) });
    }
    return out;
  }, []);
  useFrame((_, dt) => {
    const r = group.current.rotation;
    r.y += dt * (0.5 + (progress.current >= 1 ? 3 : 0)); // a quick victory spin once it is complete
    r.x = 0.45;
  });
  return (
    <group ref={group}>
      {pieces.map((p, i) => <Piece key={i} index={i} k={keys[i % keys.length]} progress={progress} {...p} />)}
    </group>
  );
}

// The loading screen's centrepiece: the hero cube being put together block by block as the page loads.
export default function LoaderCube({ keys, progress }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 1.5, 9], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 9, 5]} intensity={2.4} />
      <pointLight position={[-6, 3, -4]} intensity={30} color={ACCENT} />
      <Build keys={keys} progress={progress} />
    </Canvas>
  );
}

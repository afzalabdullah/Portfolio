"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// Face letter -> outward normal. A clockwise turn (seen from that side) is -90° about the normal.
export const FACES = {
  U: new THREE.Vector3(0, 1, 0), D: new THREE.Vector3(0, -1, 0),
  R: new THREE.Vector3(1, 0, 0), L: new THREE.Vector3(-1, 0, 0),
  F: new THREE.Vector3(0, 0, 1), B: new THREE.Vector3(0, 0, -1),
};
// Sticker colour per side, with one of my stack logos on each centre.
const SIDES = [
  { n: FACES.U, color: "#f5f5f4" }, { n: FACES.D, color: "#facc15" },
  { n: FACES.R, color: "#ef4444" }, { n: FACES.L, color: "#f97316" },
  { n: FACES.F, color: "#a3e635" }, { n: FACES.B, color: "#3b82f6" },
];

function stickerTexture(color, logo) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = color;
  g.beginPath(); g.roundRect(6, 6, 116, 116, 22); g.fill();
  if (logo?.path) {
    g.fillStyle = "rgba(0,0,0,.72)";
    const s = 64 / 24;
    g.translate(32, 32); g.scale(s, s); g.fill(new Path2D(logo.path));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SPEED = { play: 0.22, scramble: 0.07 }; // seconds per quarter turn
const snap = (v) => Math.round(v);

// The cube itself: 26 cubies that are re-parented to a pivot for each layer turn, then snapped back to the grid.
function Cube({ api, logos, onMove, onSolved }) {
  const root = useRef();
  const pivot = useMemo(() => new THREE.Group(), []);
  const queue = useRef([]);
  const turning = useRef(null);

  const cubies = useMemo(() => {
    const list = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      if (!x && !y && !z) continue;
      const pos = new THREE.Vector3(x, y, z);
      const stickers = SIDES.filter((s) => pos.dot(s.n) === 1).map((s, i) => {
        const centre = pos.manhattanLength() === 1;
        return { ...s, map: stickerTexture(s.color, centre ? logos[SIDES.indexOf(s)] : null), key: i };
      });
      list.push({ home: pos, stickers });
    }
    return list;
  }, [logos]);
  const objs = useRef([]);

  const solved = () => objs.current.every((o, i) =>
    o.position.distanceTo(cubies[i].home) < 0.01 && o.quaternion.angleTo(new THREE.Quaternion()) < 0.01);

  useEffect(() => {
    root.current.add(pivot);
    api.current = {
      turn: (face, prime = false, fast = false, record = true) => queue.current.push({ face, prime, fast, record }),
      reset: () => {
        queue.current = [];
        turning.current = null;
        objs.current.forEach((o, i) => { root.current.attach(o); o.position.copy(cubies[i].home); o.quaternion.identity(); });
        pivot.rotation.set(0, 0, 0);
      },
      busy: () => queue.current.length > 0 || !!turning.current,
    };
  }, [api, cubies, pivot]);

  useFrame((_, dt) => {
    if (!turning.current) {
      const next = queue.current.shift();
      if (!next) return;
      const n = FACES[next.face];
      pivot.rotation.set(0, 0, 0);
      pivot.updateMatrixWorld();
      objs.current.filter((o) => snap(o.position.dot(n)) === 1).forEach((o) => pivot.attach(o));
      turning.current = { ...next, n, t: 0 };
    }
    const m = turning.current;
    m.t = Math.min(m.t + dt / (m.fast ? SPEED.scramble : SPEED.play), 1);
    const e = m.t < 1 ? 1 - Math.pow(1 - m.t, 3) : 1;
    pivot.quaternion.setFromAxisAngle(m.n, (m.prime ? 1 : -1) * (Math.PI / 2) * e);
    if (m.t < 1) return;
    // bake the turn into each cubie and snap to the grid so rounding never drifts
    pivot.updateMatrixWorld();
    [...pivot.children].forEach((o) => {
      root.current.attach(o);
      o.position.set(snap(o.position.x), snap(o.position.y), snap(o.position.z));
      const mx = new THREE.Matrix4().makeRotationFromQuaternion(o.quaternion);
      mx.elements.forEach((v, k) => (mx.elements[k] = Math.round(v))); // every quarter-turn rotation has entries of exactly 0 or ±1
      o.quaternion.setFromRotationMatrix(mx);
    });
    pivot.quaternion.identity();
    turning.current = null;
    if (!m.fast) { if (m.record) onMove(m); if (!queue.current.length && solved()) onSolved(); }
  });

  return (
    <group ref={root}>
      {cubies.map((c, i) => (
        <group key={i} position={c.home} ref={(o) => (objs.current[i] = o)}>
          <RoundedBox args={[0.96, 0.96, 0.96]} radius={0.08} smoothness={3}>
            <meshStandardMaterial color="#111" roughness={0.5} />
          </RoundedBox>
          {c.stickers.map((s) => (
            <mesh key={s.key} position={s.n.clone().multiplyScalar(0.485)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), s.n)}>
              <planeGeometry args={[0.86, 0.86]} />
              <meshStandardMaterial map={s.map} transparent roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export default function RubikGame({ api, logos, onMove, onSolved }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [4.6, 4, 6], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <directionalLight position={[-6, -4, -5]} intensity={0.6} />
      <Cube api={api} logos={logos} onMove={onMove} onSolved={onSolved} />
      <OrbitControls enableZoom={false} enablePan={false} enableDamping rotateSpeed={0.7} />
    </Canvas>
  );
}

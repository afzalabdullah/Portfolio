"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { startDpr } from "./Stage";

// Face letter -> outward normal. A clockwise turn (seen from that side) is -90° about the normal.
export const FACES = {
  U: new THREE.Vector3(0, 1, 0), D: new THREE.Vector3(0, -1, 0),
  R: new THREE.Vector3(1, 0, 0), L: new THREE.Vector3(-1, 0, 0),
  F: new THREE.Vector3(0, 0, 1), B: new THREE.Vector3(0, 0, -1),
};
// Fallback sticker colour per side; the game passes a logo and its brand colour for each.
const SIDES = [
  { n: FACES.U, color: "#f5f5f4" }, { n: FACES.D, color: "#facc15" },
  { n: FACES.R, color: "#ef4444" }, { n: FACES.L, color: "#f97316" },
  { n: FACES.F, color: "#a3e635" }, { n: FACES.B, color: "#3b82f6" },
];

function stickerTexture(color, logo, fg) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = color;
  g.beginPath(); g.roundRect(6, 6, 116, 116, 22); g.fill();
  if (logo?.path) {
    g.fillStyle = fg;
    const s = 64 / 24;
    g.translate(32, 32); g.scale(s, s); g.fill(new Path2D(logo.path));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const BODY = new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.5 }); // one shared plastic body
const SPEED = { play: 0.22, scramble: 0.07 }; // seconds per quarter turn
const snap = (v) => Math.round(v);

// A move turns one layer: the cubies whose coordinate along `axis` (+x, +y or +z) equals `layer`
// rotate by `dir` quarter turns about that axis. Face letters are just named moves.
export function faceMove(face, prime = false) {
  const n = FACES[face];
  const axis = new THREE.Vector3(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z));
  const s = n.dot(axis); // +1 or -1: which outer layer
  return { axis, layer: s, dir: (prime ? 1 : -1) * s }; // clockwise seen from outside = -90° about the face normal
}
export const invert = (m) => ({ ...m, dir: -m.dir });
const axisOf = (v) => { // nearest of ±x, ±y, ±z
  const a = [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)];
  const i = a.indexOf(Math.max(...a));
  const out = new THREE.Vector3(); out.setComponent(i, Math.sign(v.getComponent(i)));
  return out;
};

// Picks the layer turn for a drag that started on a sticker with outward normal n at cubie position p.
// The sticker moves along t (in the face plane, the one closest to the drag on screen);
// a +90° turn about n × t carries it that way, so the drag's sign along t sets the direction.
export function dragMove(n, p, drag, toScreen) {
  const inPlane = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)].filter((t) => Math.abs(t.dot(n)) < 0.5);
  let best = null;
  for (const t of inPlane) {
    const sd = toScreen(p.clone().add(t)).sub(toScreen(p)).normalize();
    const along = sd.dot(drag);
    if (!best || Math.abs(along) > Math.abs(best.along)) best = { t, along };
  }
  const A = new THREE.Vector3().crossVectors(n, best.t);
  const sign = A.x + A.y + A.z; // A is ±(unit axis)
  const axis = A.multiplyScalar(sign);
  return { axis, layer: snap(p.dot(axis)), dir: Math.sign(best.along) * sign };
}

// The cube itself: 26 cubies that are re-parented to a pivot for each layer turn, then snapped back to the grid.
// Drag a sticker to turn its layer; drag the background to look around.
function Cube({ api, logos, onMove, onSolved, controls }) {
  const { camera, size, invalidate } = useThree();
  const drag = useRef(null);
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
        const side = logos[SIDES.indexOf(s)];
        return { ...s, map: stickerTexture(side?.color ?? s.color, centre ? side : null, side?.fg ?? "#111"), key: i };
      });
      list.push({ home: pos, stickers });
    }
    return list;
  }, [logos]);
  const objs = useRef([]);

  // Solved = every cubie carries the same rotation and sits where that rotation puts its home
  // (middle-slice turns can leave the whole cube turned, which still counts).
  const solved = () => {
    const q = objs.current[0].quaternion;
    return objs.current.every((o, i) => o.quaternion.angleTo(q) < 0.01 && o.position.distanceTo(cubies[i].home.clone().applyQuaternion(q)) < 0.01);
  };

  useEffect(() => {
    root.current.add(pivot);
    api.current = {
      // renders on demand, so every queued turn asks for a frame
      turn: (face, prime = false, fast = false, record = true) => { queue.current.push({ ...faceMove(face, prime), fast, record }); invalidate(); },
      apply: (m, record = true) => { queue.current.push({ ...m, fast: false, record }); invalidate(); },
      reset: () => {
        queue.current = [];
        turning.current = null;
        objs.current.forEach((o, i) => { root.current.attach(o); o.position.copy(cubies[i].home); o.quaternion.identity(); });
        pivot.rotation.set(0, 0, 0);
        invalidate();
      },
      busy: () => queue.current.length > 0 || !!turning.current,
    };
  }, [api, cubies, pivot, invalidate]);

  useFrame((_, dt) => {
    if (!turning.current) {
      const next = queue.current.shift();
      if (!next) return;
      pivot.rotation.set(0, 0, 0);
      pivot.updateMatrixWorld();
      objs.current.filter((o) => snap(o.position.dot(next.axis)) === next.layer).forEach((o) => pivot.attach(o));
      turning.current = { ...next, t: 0 };
    }
    const m = turning.current;
    invalidate(); // keep frames coming until this turn (and the queue) is done
    // capped: renders only on demand, so the first frame after a pause reports the whole idle time as dt
    m.t = Math.min(m.t + Math.min(dt, 1 / 30) / (m.fast ? SPEED.scramble : SPEED.play), 1);
    const e = m.t < 1 ? 1 - Math.pow(1 - m.t, 3) : 1;
    pivot.quaternion.setFromAxisAngle(m.axis, m.dir * (Math.PI / 2) * e);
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
    if (!m.fast) { if (m.record) onMove({ axis: m.axis, layer: m.layer, dir: m.dir }); if (!queue.current.length && solved()) onSolved(); }
  });

  const toScreen = (v) => { const s = v.clone().project(camera); return new THREE.Vector2(s.x * size.width / 2, -s.y * size.height / 2); };
  const down = (e) => {
    e.stopPropagation();
    let o = e.object;
    while (o && !objs.current.includes(o)) o = o.parent;
    if (!o || !e.face) return;
    const n = axisOf(e.face.normal.clone().transformDirection(e.object.matrixWorld));
    drag.current = { o, n, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
    if (controls.current) controls.current.enabled = false; // the drag turns a layer instead of the view
  };
  useEffect(() => {
    const move = (ev) => {
      const d = drag.current;
      if (!d) return;
      const v = new THREE.Vector2(ev.clientX - d.x, ev.clientY - d.y);
      if (v.length() < 12) return;
      drag.current = null;
      const p = d.o.position.clone(); // root space = world space here
      api.current.apply(dragMove(d.n, p, v.normalize(), toScreen));
    };
    const up = () => { drag.current = null; if (controls.current) controls.current.enabled = true; };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  });

  return (
    <group ref={root} onPointerDown={down}>
      {cubies.map((c, i) => (
        <group key={i} position={c.home} ref={(o) => (objs.current[i] = o)}>
          <RoundedBox args={[0.96, 0.96, 0.96]} radius={0.08} smoothness={2} material={BODY} />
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
  const controls = useRef(null);
  return (
    <Canvas frameloop="demand" dpr={startDpr()} camera={{ position: [4.6, 4, 6], fov: 38 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "none" }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <directionalLight position={[-6, -4, -5]} intensity={0.6} />
      <Cube api={api} logos={logos} onMove={onMove} onSolved={onSolved} controls={controls} />
      <OrbitControls ref={controls} enableZoom={false} enablePan={false} enableDamping rotateSpeed={0.7} />
    </Canvas>
  );
}

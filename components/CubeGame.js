"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { deckKeys } from "../data/keys";
import ThemeToggle from "./ThemeToggle";

const RubikGame = dynamic(() => import("./three/RubikGame"), { ssr: false, loading: () => <div className="deck-loading" /> });

const FACE_LIST = ["U", "D", "R", "L", "F", "B"];
const FACE_NAME = { U: "Up", D: "Down", R: "Right", L: "Left", F: "Front", B: "Back" };
// One stack logo per side (up, down, right, left, front, back); each side takes that logo's brand colour.
// Picked so no two sides look alike: light cyan React sits well apart from deep purple .NET.
const LOGOS = [
  ["Next.js", "#f5f5f4", "#111"], ["JavaScript", "#F7DF1E", "#111"], ["Laravel", "#FF2D20", "#fff"],
  [".NET", "#512BD4", "#fff"], ["Node.js", "#5FA04E", "#fff"], ["React", "#61DAFB", "#111"],
].map(([name, color, fg]) => ({ ...deckKeys.find((k) => k.name === name), color, fg }));
const time = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${Math.floor((ms % 1000) / 100)}`;

// 20 random quarter turns, never the same side twice in a row.
export function scramble(rnd = Math.random) {
  const out = [];
  while (out.length < 20) {
    const face = FACE_LIST[Math.floor(rnd() * 6)];
    if (out.at(-1)?.face === face) continue;
    out.push({ face, prime: rnd() < 0.5 });
  }
  return out;
}

// "Play the cube": a real 3×3 you can scramble and solve in the browser, with moves, a timer and undo.
export default function CubeGame({ className = "btn btn-ghost", label = "Play the cube" }) {
  const dlg = useRef(null);
  const api = useRef(null);
  const [open, setOpen] = useState(false);
  const [prime, setPrime] = useState(false);
  const [moves, setMoves] = useState([]);
  const [state, setState] = useState("idle"); // idle | ready (scrambled) | playing | solved
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);

  const show = () => { dlg.current.showModal(); setOpen(true); };
  useEffect(() => {
    const onOpen = () => show();
    addEventListener("open-cube-game", onOpen);
    return () => removeEventListener("open-cube-game", onOpen);
  }, []);

  useEffect(() => {
    if (state !== "playing") return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [state]);

  const turn = (face, p = prime) => {
    if (!api.current || state === "solved") return;
    if (state === "ready") { setState("playing"); setStart(Date.now()); setNow(Date.now()); }
    api.current.turn(face, p);
  };
  // a drag on the cube counts like a button turn, including starting the clock
  const onMove = (m) => {
    setState((s) => { if (s === "ready") { setStart(Date.now()); setNow(Date.now()); return "playing"; } return s; });
    setMoves((l) => [...l, m]);
  };
  const onSolved = () => setState((s) => (s === "playing" ? "solved" : s));
  const doScramble = () => {
    api.current?.reset();
    scramble().forEach((m) => api.current.turn(m.face, m.prime, true));
    setMoves([]); setState("ready"); setStart(0); setNow(0);
  };
  const reset = () => { api.current?.reset(); setMoves([]); setState("idle"); setStart(0); setNow(0); };
  const undo = () => {
    const last = moves.at(-1);
    if (!last || api.current?.busy()) return;
    setMoves((l) => l.slice(0, -1));
    api.current.apply({ ...last, dir: -last.dir }, false); // the inverse turn is not counted as a move
  };

  // Keyboard: U D R L F B turn clockwise, with Shift anticlockwise; Space scrambles.
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      const f = e.key.toUpperCase();
      if (FACE_LIST.includes(f) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); turn(f, e.shiftKey); }
      if (e.key === " ") { e.preventDefault(); doScramble(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const elapsed = state === "playing" ? now - start : state === "solved" ? now - start : 0;
  const btn = "grid h-12 place-items-center rounded-xl border border-line-2 bg-tint font-display text-lg font-bold text-ink transition hover:border-accent hover:bg-accent hover:text-accent-ink";

  return (
    <>
      <button className={className} onClick={show}>{label}</button>
      <dialog ref={dlg} aria-labelledby="cube-title" onClose={() => setOpen(false)}
        className="m-0 h-dvh w-screen border-0 bg-bg p-0 text-ink open:grid open:animate-swap grid-rows-[auto_minmax(0,1fr)_auto]">
        <header className="flex items-center gap-4 px-4 py-3 sm:px-6">
          <div className="mr-auto">
            <h2 id="cube-title" className="font-display text-xl font-bold">Play the cube</h2>
            <p className="text-xs text-muted">Drag a side of the cube to turn it, drag the background to look around. Keys U D R L F B work too, Shift turns back.</p>
          </div>
          <dl className="flex gap-5 text-right text-sm tabular-nums">
            <div><dt className="text-muted">Moves</dt><dd className="font-semibold">{moves.length}</dd></div>
            <div><dt className="text-muted">Time</dt><dd className="font-semibold">{time(elapsed)}</dd></div>
          </dl>
          <ThemeToggle />
          <button onClick={() => dlg.current.close()} aria-label="Close the game"
            className="grid size-10 place-items-center rounded-full border border-line-2 hover:border-accent hover:bg-accent hover:text-accent-ink">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div className="relative min-h-0 cursor-grab active:cursor-grabbing">
          {open && <RubikGame api={api} logos={LOGOS} onMove={onMove} onSolved={onSolved} />}
          {state === "idle" && (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-sm text-muted">Press Scramble to mix it up, then solve it.</p>
          )}
          {state === "solved" && (
            <div className="absolute inset-x-0 top-6 mx-auto w-fit animate-pop rounded-2xl bg-accent px-6 py-4 text-center text-accent-ink shadow-lg" role="status">
              <p className="font-display text-2xl font-bold">Solved!</p>
              <p className="text-sm">{moves.length} moves in {time(elapsed)}</p>
            </div>
          )}
        </div>

        <footer className="grid gap-3 px-4 pt-2 pb-5 sm:px-6">
          <div className="mx-auto grid w-full max-w-xl grid-cols-6 gap-2" role="group" aria-label="Turn a side">
            {FACE_LIST.map((f) => (
              <button key={f} className={btn} onClick={() => turn(f)} aria-label={`Turn ${FACE_NAME[f]} ${prime ? "anticlockwise" : "clockwise"}`} title={FACE_NAME[f]}>
                {f}{prime ? "′" : ""}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            <button aria-pressed={prime} onClick={() => setPrime((p) => !p)}
              className="rounded-full border border-line-2 px-4 py-2 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink">
              ↺ Anticlockwise
            </button>
            <button className="btn btn-primary py-2" onClick={doScramble}>Scramble</button>
            <button className="rounded-full border border-line-2 px-4 py-2 hover:border-accent disabled:opacity-40" onClick={undo} disabled={!moves.length || state === "solved"}>Undo</button>
            <button className="rounded-full border border-line-2 px-4 py-2 hover:border-accent" onClick={reset}>Reset</button>
          </div>
        </footer>
      </dialog>
    </>
  );
}

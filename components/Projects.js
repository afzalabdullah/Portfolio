"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const host = (url) => (url ? new URL(url).host.replace(/^www\./, "") : null);
const kinds = (p) => p.category.split(" + ");
const isPhone = (p) => p.category.includes("Flutter");
const split = (p) => p.title.split(" - ");

// Selected work: filter by kind or search, a grid of cards whose screens play on hover, details in a full-screen sheet.
export default function Projects({ projects }) {
  const [kind, setKind] = useState("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const filters = useMemo(() => ["All", ...new Set(projects.flatMap(kinds))], [projects]);

  // The command palette opens a project by id.
  useEffect(() => {
    const go = (e) => setOpen(projects.find((p) => p.id === e.detail) ?? null);
    addEventListener("open-project", go);
    return () => removeEventListener("open-project", go);
  }, [projects]);

  const needle = q.trim().toLowerCase();
  const shown = projects.filter((p) =>
    (kind === "All" || kinds(p).includes(kind)) &&
    (!needle || [p.title, p.category, p.description, ...p.tags].join(" ").toLowerCase().includes(needle)));

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const n = f === "All" ? projects.length : projects.filter((p) => kinds(p).includes(f)).length;
            return (
              <button key={f} aria-pressed={kind === f} onClick={() => setKind(f)}
                className="rounded-full border border-line-2 px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink">
                {f} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
        <label className="relative ml-auto w-full sm:w-64">
          <span className="sr-only">Search projects</span>
          <svg className="pointer-events-none absolute top-1/2 z-10 left-3.5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or tech"
            className="w-full rounded-full border border-line-2 bg-glass py-2 pr-4 pl-10 text-sm outline-none backdrop-blur-md placeholder:text-faint focus:border-accent" />
        </label>
      </div>

      {shown.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => <Card key={p.id} p={p} onOpen={() => setOpen(p)} />)}
        </ul>
      ) : (
        <p className="glass p-8 text-center text-muted">
          No project matches “{q}”. <button className="text-accent underline" onClick={() => { setQ(""); setKind("All"); }}>Show all projects</button>
        </p>
      )}

      {open && <ProjectSheet p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

// One project: its screens cycle while hovered or focused.
function Card({ p, onOpen }) {
  const [shot, setShot] = useState(0);
  const [live, setLive] = useState(false);
  const [name, sub] = split(p);
  const phone = isPhone(p);

  useEffect(() => {
    if (!live || p.images.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setShot((s) => (s + 1) % p.images.length), 1100);
    return () => clearInterval(id);
  }, [live, p.images.length]);

  return (
    <li className="group glass relative flex flex-col overflow-hidden !rounded-3xl transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-lg"
      onMouseEnter={() => setLive(true)} onMouseLeave={() => { setLive(false); setShot(0); }}>
      <div className="relative aspect-[16/10] overflow-hidden bg-screen">
        {p.images.map((src, i) => (
          <img key={src} src={src} alt="" loading="lazy"
            className={`absolute inset-0 size-full transition-all duration-700 ${phone ? "object-contain p-3" : "object-cover object-top"} ${i === shot ? "opacity-100" : "opacity-0"} group-hover:scale-[1.03]`} />
        ))}
        {p.images.length > 1 && (
          <div className="absolute inset-x-4 bottom-3 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
            {p.images.map((src, i) => <span key={src} className={`h-[3px] flex-1 rounded-full ${i <= shot ? "bg-accent" : "bg-white/40"}`} />)}
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-bg/80 px-3 py-1 text-xs font-medium backdrop-blur-md">{p.category}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="font-display text-xl leading-tight font-bold tracking-tight">{name}</h3>
          {sub && <p className="mt-1 text-sm text-accent">{sub}</p>}
        </div>
        <p className="line-clamp-3 text-[.95rem] text-muted">{p.description}</p>
        <ul className="flex flex-wrap gap-1.5">
          {p.tags.slice(0, 4).map((t) => <li key={t} className="rounded-md bg-tint px-2.5 py-0.5 text-xs text-ink-2">{t}</li>)}
          {p.tags.length > 4 && <li className="px-1 text-xs text-faint">+{p.tags.length - 4}</li>}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <button onClick={onOpen} onFocus={() => setLive(true)} onBlur={() => setLive(false)}
            className="text-sm font-medium after:absolute after:inset-0 after:content-['']" aria-label={`Open ${name} details`}>
            View details
          </button>
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="relative z-10 truncate text-sm text-muted hover:text-accent">{host(p.link)} ↗</a>
          )}
        </div>
      </div>
    </li>
  );
}

// Full-screen case study: large screen viewer with arrows and a filmstrip, details in a side column.
function ProjectSheet({ p, onClose }) {
  const dlg = useRef(null);
  const [i, setI] = useState(0);
  const n = p.images.length;
  const phone = isPhone(p);
  const [name, sub] = split(p);
  const go = (d) => setI((v) => (v + d + n) % n);
  const paras = (p.longDescription || p.description).split("\n");
  const round = "grid place-items-center rounded-full border border-line-2 bg-card text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink";

  useEffect(() => {
    const el = dlg.current;
    el.showModal();
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  return (
    <dialog ref={dlg} onClose={onClose} onClick={(e) => e.target === dlg.current && dlg.current.close()} aria-labelledby="case-title"
      className="m-0 h-dvh w-screen border-0 bg-bg p-0 text-ink backdrop-blur-xl lg:bg-bg/70 open:grid open:animate-swap grid-rows-[minmax(0,55%)_minmax(0,45%)] lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-1">
      <div className="relative grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-4 px-3 pt-3.5 pb-2.5 sm:px-16 sm:pt-5 lg:px-20 lg:pt-10 lg:pb-6">
        <div className="relative min-h-0">
          <img key={p.images[i]} src={p.images[i]} alt={`${name} screen ${i + 1} of ${n}`}
            className={`absolute inset-0 size-full animate-swap object-contain drop-shadow-[0_30px_60px_rgb(0_0_0/.7)] ${phone ? "py-2" : ""}`} />
        </div>
        {n > 1 && (
          <>
            <button className={`${round} absolute bottom-20 left-4 size-10 sm:top-[45%] sm:bottom-auto sm:size-[52px]`} onClick={() => go(-1)} aria-label="Previous screen">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button className={`${round} absolute right-4 bottom-20 size-10 sm:top-[45%] sm:bottom-auto sm:size-[52px]`} onClick={() => go(1)} aria-label="Next screen">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <div className="flex justify-center gap-2 overflow-x-auto p-1">
              {p.images.map((src, k) => (
                <button key={src} aria-label={`Show screen ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}
                  className="h-[54px] flex-[0_0_84px] overflow-hidden rounded-lg border-2 border-transparent bg-card opacity-45 transition hover:opacity-80 aria-[current=true]:border-accent aria-[current=true]:opacity-100">
                  <img src={src} alt="" className="size-full object-cover object-top" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="flex flex-col gap-3.5 overflow-y-auto border-t border-line bg-glass px-5 pt-[22px] pb-[26px] shadow-lg backdrop-blur-xl sm:px-[34px] sm:pt-7 sm:pb-[34px] lg:border-t-0 lg:border-l">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-muted tabular-nums">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <button autoFocus className={`${round} size-11 bg-transparent transition-transform hover:rotate-90`} onClick={() => dlg.current.close()} aria-label="Close project details">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <p className="text-sm font-medium text-accent">{p.category}</p>
        <h3 id="case-title" className="text-[1.7rem] leading-[1.05] font-semibold tracking-tight sm:text-[2.2rem]">{name}</h3>
        {sub && <p className="-mt-1 text-[1.05rem] text-muted">{sub}</p>}
        <div className="my-2 grid gap-3 border-y border-line py-[18px] text-ink-2">{paras.map((t) => <p key={t}>{t}</p>)}</div>
        <h4 className="text-sm font-medium text-muted">Built with</h4>
        <ul className="flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="rounded-full border border-glass-border bg-glass px-3.5 py-1.5 text-sm text-muted">{t}</li>)}</ul>
        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
          {p.link && <a className="btn btn-primary" href={p.link} target="_blank" rel="noreferrer">Visit live site</a>}
          <button className="btn btn-ghost" onClick={() => dlg.current.close()}>Back to projects</button>
        </div>
      </aside>
    </dialog>
  );
}

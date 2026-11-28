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

      {open && <ProjectSheet p={open} projects={projects} onPick={setOpen} onClose={() => setOpen(null)} />}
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
        {p.images.map((src, i) => (i === 0 || live) && ( // later screens load only once the card is hovered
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

const ICONS = {
  prev: "M15 6l-6 6 6 6", next: "M9 6l6 6-6 6", back: "M19 12H5m6-6-6 6 6 6",
  out: "M7 17 17 7M8 7h9v9", check: "M5 12.5l4.5 4.5L19 7",
};
const Ic = ({ d, s = 20 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

// Splits the long description into intro paragraphs and "- " feature bullets.
function parse(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    intro: lines.filter((l) => !l.startsWith("- ") && !/^key features/i.test(l)),
    features: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)),
  };
}

// Full-screen case study that scrolls like a page: header and facts, a framed screen player,
// what it does, every screen, then the next project.
function ProjectSheet({ p, projects, onPick, onClose }) {
  const dlg = useRef(null);
  const body = useRef(null);
  const [i, setI] = useState(0);
  const n = p.images.length;
  const phone = isPhone(p);
  const [name, sub] = split(p);
  const { intro, features } = parse(p.longDescription || p.description);
  const at = projects.findIndex((x) => x.id === p.id);
  const next = projects[(at + 1) % projects.length];
  const prev = projects[(at - 1 + projects.length) % projects.length];
  const go = (d) => setI((v) => (v + d + n) % n);
  const round = "grid flex-none place-items-center rounded-full border border-line-2 bg-card text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink";

  useEffect(() => { dlg.current.showModal(); }, []);
  // Switching project resets the player and jumps back to the top.
  useEffect(() => { setI(0); body.current?.scrollTo(0, 0); }, [p.id]);
  useEffect(() => {
    const el = dlg.current;
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [n]);

  const show = (k) => { setI(k); document.getElementById("case-player")?.scrollIntoView({ behavior: "smooth", block: "center" }); };

  return (
    <dialog ref={dlg} onClose={onClose} aria-labelledby="case-title"
      className="m-0 h-dvh w-screen flex-col border-0 bg-bg p-0 text-ink open:flex open:animate-swap">
      <header className="flex flex-none items-center gap-2 border-b border-line px-3 py-2.5 sm:gap-3 sm:px-6">
        <button autoFocus onClick={() => dlg.current.close()} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-tint hover:text-ink">
          <Ic d={ICONS.back} s={18} /> <span className="hidden sm:inline">All projects</span>
        </button>
        <span className="mx-auto truncate text-sm font-semibold">{name} <span className="font-normal text-faint">{at + 1} of {projects.length}</span></span>
        <button className={`${round} size-9`} onClick={() => onPick(prev)} aria-label={`Previous project: ${split(prev)[0]}`}><Ic d={ICONS.prev} s={18} /></button>
        <button className={`${round} size-9`} onClick={() => onPick(next)} aria-label={`Next project: ${split(next)[0]}`}><Ic d={ICONS.next} s={18} /></button>
      </header>

      <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-[min(1180px,100%-32px)] py-10 sm:w-[min(1180px,100%-48px)] sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <p className="text-sm font-medium text-accent">{p.category}</p>
              <h2 id="case-title" className="mt-3 font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[.95] font-bold tracking-tight">{name}</h2>
              {sub && <p className="mt-4 text-xl text-ink-2">{sub}</p>}
              <div className="mt-6 grid max-w-[62ch] gap-3 text-muted">{intro.map((t) => <p key={t}>{t}</p>)}</div>
            </div>
            <dl className="glass grid content-start gap-5 self-start p-6 text-sm">
              <div><dt className="text-muted">Type</dt><dd className="mt-1 font-medium">{p.category}</dd></div>
              <div>
                <dt className="text-muted">Built with</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="rounded-md bg-tint px-2.5 py-1 text-xs text-ink-2">{t}</span>)}</dd>
              </div>
              <div><dt className="text-muted">Screens</dt><dd className="mt-1 font-medium">{n}</dd></div>
              {p.link ? (
                <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-primary w-full">Visit {host(p.link)} <Ic d={ICONS.out} s={16} /></a>
              ) : (
                <p className="rounded-xl bg-tint px-4 py-3 text-muted">No public link for this project.</p>
              )}
            </dl>
          </div>

          <div id="case-player" className="mt-12 sm:mt-16">
            <div className={`mx-auto border border-line-2 bg-device shadow-lg ${phone ? "w-[min(320px,78%)] rounded-[44px] p-2.5" : "rounded-2xl px-2 pb-2"}`}>
              {!phone && (
                <div className="flex h-10 items-center gap-3 px-2" aria-hidden="true">
                  <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /></span>
                  <span className="mx-auto max-w-[360px] flex-1 truncate rounded-full bg-tint px-3.5 py-1 text-center text-xs text-muted">{host(p.link) || "private system"}</span>
                </div>
              )}
              <div className={`relative overflow-hidden bg-screen ${phone ? "aspect-[9/19] rounded-[34px]" : "aspect-[16/10] rounded-lg"}`}>
                <img key={p.images[i]} src={p.images[i]} alt={`${name} screen ${i + 1} of ${n}`}
                  className={`absolute inset-0 size-full animate-swap ${phone ? "object-cover object-top" : "object-contain"}`} />
              </div>
            </div>
            {n > 1 && (
              <div className="mt-5 flex items-center justify-center gap-4">
                <button className={`${round} size-11`} onClick={() => go(-1)} aria-label="Previous screen"><Ic d={ICONS.prev} /></button>
                <div className="flex gap-1.5" role="group" aria-label="Screens">
                  {p.images.map((src, k) => (
                    <button key={src} onClick={() => setI(k)} aria-label={`Screen ${k + 1}`} aria-current={k === i}
                      className="h-2 w-2 rounded-full bg-line-2 transition-all aria-[current=true]:w-6 aria-[current=true]:bg-accent" />
                  ))}
                </div>
                <button className={`${round} size-11`} onClick={() => go(1)} aria-label="Next screen"><Ic d={ICONS.next} /></button>
              </div>
            )}
          </div>

          {features.length > 0 && (
            <section className="mt-16 sm:mt-20" aria-labelledby="case-feat">
              <h3 id="case-feat" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">What it does</h3>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="glass flex gap-3.5 !rounded-2xl p-5">
                    <span className="grid size-7 flex-none place-items-center rounded-full bg-accent-soft text-accent"><Ic d={ICONS.check} s={16} /></span>
                    <span className="text-ink-2">{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {n > 1 && (
            <section className="mt-16 sm:mt-20" aria-labelledby="case-all">
              <h3 id="case-all" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">All screens</h3>
              <ul className={`mt-6 grid gap-3 ${phone ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2"}`}>
                {p.images.map((src, k) => (
                  <li key={src}>
                    <button onClick={() => show(k)} aria-label={`Show screen ${k + 1} in the player`}
                      className={`block w-full overflow-hidden rounded-xl border border-line-2 bg-screen transition hover:-translate-y-1 hover:border-accent ${phone ? "aspect-[9/19]" : "aspect-[16/10]"}`}>
                      <img src={src} alt="" loading="lazy" className="size-full object-cover object-top" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <button onClick={() => onPick(next)}
            className="group mt-20 flex w-full items-center gap-5 rounded-3xl border border-line-2 p-5 text-left transition-colors hover:border-accent sm:p-6">
            <img src={next.images[0]} alt="" className="hidden h-24 w-40 flex-none rounded-xl object-cover object-top sm:block" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-muted">Next project</span>
              <span className="mt-1 block font-display text-2xl font-bold tracking-tight sm:text-3xl">{split(next)[0]}</span>
              <span className="block text-sm text-accent">{next.category}</span>
            </span>
            <span className={`${round} size-12 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink`}><Ic d={ICONS.next} /></span>
          </button>
        </div>
      </div>
    </dialog>
  );
}


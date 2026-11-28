"use client";
import { useEffect, useRef, useState } from "react";

const STEP_MS = 4000;
const host = (url) => (url ? new URL(url).host.replace(/^www\./, "") : null);

// Project showcase: pick a project on the left, its real screens play in a browser or phone frame on the right.
export default function Projects({ projects }) {
  const [idx, setIdx] = useState(0);
  const [shot, setShot] = useState(0);
  const [paused, setPaused] = useState(false);
  const [detail, setDetail] = useState(false);
  const p = projects[idx];
  const phone = p.category.includes("Flutter");
  const [name, sub] = p.title.split(" - ");

  useEffect(() => {
    if (paused || detail || p.images.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setShot((s) => (s + 1) % p.images.length), STEP_MS);
    return () => clearTimeout(id);
  }, [shot, paused, detail, p]);

  function pick(i) {
    setIdx(i);
    setShot(0);
  }

  return (
    <div className="showcase">
      <ol className="sc-list" aria-label="Projects">
        {projects.map((q, i) => (
          <li key={q.id}>
            <button className="sc-item" aria-current={i === idx} onClick={() => pick(i)}>
              <span className="sc-name">{q.title.split(" - ")[0]}</span>
              <span className="sc-kind">{q.category}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="sc-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className={`device ${phone ? "phone" : "browser"}`} key={p.id}>
          {!phone && (
            <div className="chrome" aria-hidden="true">
              <span className="dots"><i /><i /><i /></span>
              <span className="address">{host(p.link) || "private system"}</span>
            </div>
          )}
          <button className="screen" onClick={() => setDetail(true)} aria-label={`Open ${name} details`}>
            {p.images.map((src, i) => (
              <img key={src} src={src} alt="" className={i === shot ? "on" : ""} loading={i === 0 ? "eager" : "lazy"} />
            ))}
          </button>
        </div>

        {p.images.length > 1 && (
          <div className="progress" role="group" aria-label="Screens">
            {p.images.map((src, i) => (
              <button key={src} aria-label={`Screen ${i + 1} of ${p.images.length}`} aria-current={i === shot} onClick={() => setShot(i)}
                className={i < shot ? "done" : i === shot ? (paused ? "now paused" : "now") : ""}>
                <span style={i === shot ? { animationDuration: `${STEP_MS}ms` } : undefined} />
              </button>
            ))}
          </div>
        )}

        <div className="sc-info" key={`info-${p.id}`}>
          <div>
            <h3>{name}</h3>
            {sub && <p className="sc-sub">{sub}</p>}
          </div>
          <p className="sc-desc">{(p.longDescription || p.description).split("\n")[0]}</p>
          <ul className="chips">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="sc-actions">
            <button className="btn primary" onClick={() => setDetail(true)}>View project details</button>
            {p.link && <a className="btn ghost" href={p.link} target="_blank" rel="noreferrer">Visit live site</a>}
          </div>
        </div>
      </div>

      {detail && <ProjectSheet p={p} start={shot} onClose={() => setDetail(false)} />}
    </div>
  );
}

// Full-screen case study: large screen viewer with arrows and a filmstrip, details in a side column.
function ProjectSheet({ p, start, onClose }) {
  const dlg = useRef(null);
  const [i, setI] = useState(start);
  const n = p.images.length;
  const phone = p.category.includes("Flutter");
  const [name, sub] = p.title.split(" - ");
  const go = (d) => setI((v) => (v + d + n) % n);
  const paras = (p.longDescription || p.description).split("\n");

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
    <dialog ref={dlg} className="case" onClose={onClose} onClick={(e) => e.target === dlg.current && dlg.current.close()} aria-labelledby="case-title">
      <div className="case-viewer">
        <div className={`case-frame${phone ? " phone" : ""}`}>
          <img key={p.images[i]} src={p.images[i]} alt={`${name} screen ${i + 1} of ${n}`} />
        </div>
        {n > 1 && (
          <>
            <button className="case-arrow prev" onClick={() => go(-1)} aria-label="Previous screen">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button className="case-arrow next" onClick={() => go(1)} aria-label="Next screen">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <div className="case-strip">
              {p.images.map((src, k) => (
                <button key={src} aria-label={`Show screen ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="case-side">
        <div className="case-top">
          <span className="case-count">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <button autoFocus className="case-close" onClick={() => dlg.current.close()} aria-label="Close project details">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <p className="case-kind">{p.category}</p>
        <h3 id="case-title">{name}</h3>
        {sub && <p className="case-sub">{sub}</p>}
        <div className="case-text">{paras.map((t) => <p key={t}>{t}</p>)}</div>
        <h4>Built with</h4>
        <ul className="chips">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="case-actions">
          {p.link && <a className="btn primary" href={p.link} target="_blank" rel="noreferrer">Visit live site</a>}
          <button className="btn ghost" onClick={() => dlg.current.close()}>Back to projects</button>
        </div>
      </aside>
    </dialog>
  );
}

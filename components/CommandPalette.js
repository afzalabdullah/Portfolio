"use client";
import { useEffect, useRef, useState } from "react";
import { applyTheme } from "./ThemeToggle";

const SECTIONS = [["About", "#about"], ["Selected work", "#work"], ["Stack", "#skills"], ["Experience", "#experience"], ["GitHub", "#github"], ["Certifications", "#learning"], ["Contact", "#contact"]];

// Ctrl/Cmd+K: jump to a section or project, switch theme, copy email, open the resume.
export default function CommandPalette({ projects, email, resumeUrl }) {
  const dlg = useRef(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [note, setNote] = useState("");

  const items = [
    ...SECTIONS.map(([label, href]) => ({ group: "Go to", label, run: () => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }) })),
    ...projects.map((p) => ({ group: "Projects", label: p.title.split(" - ")[0], hint: p.category, run: () => dispatchEvent(new CustomEvent("open-project", { detail: p.id })) })),
    { group: "Actions", label: "Copy email address", hint: email, keep: true, run: async () => { try { await navigator.clipboard.writeText(email); setNote("Email copied"); } catch { location.href = `mailto:${email}`; } } },
    { group: "Actions", label: "Play the Rubik’s cube", run: () => dispatchEvent(new Event("open-cube-game")) },
    { group: "Actions", label: "Open resume (PDF)", run: () => open(resumeUrl, "_blank", "noreferrer") },
    { group: "Actions", label: "Switch to dark theme", run: () => applyTheme("dark") },
    { group: "Actions", label: "Switch to light theme", run: () => applyTheme("light") },
  ];
  const needle = q.trim().toLowerCase();
  const list = needle ? items.filter((it) => `${it.group} ${it.label} ${it.hint ?? ""}`.toLowerCase().includes(needle)) : items;

  useEffect(() => {
    const show = () => { setQ(""); setSel(0); setNote(""); if (!dlg.current.open) dlg.current.showModal(); };
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); show(); } };
    addEventListener("keydown", key);
    addEventListener("open-palette", show);
    return () => { removeEventListener("keydown", key); removeEventListener("open-palette", show); };
  }, []);

  useEffect(() => { dlg.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [sel]);

  function run(it) {
    if (!it) return;
    if (!it.keep) dlg.current.close();
    setTimeout(it.run); // after this Enter's keypress, or it would "click" whatever the action focuses

  }
  function onKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); run(list[sel]); }
  }

  return (
    <dialog ref={dlg} aria-label="Command palette" onClick={(e) => e.target === dlg.current && dlg.current.close()}
      className="mx-auto mt-[12vh] w-[min(560px,calc(100%-32px))] overflow-hidden rounded-2xl border border-line-2 bg-card p-0 text-ink shadow-lg open:animate-pop">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <svg className="flex-none text-muted" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={onKey}
          placeholder="Search sections, projects, actions…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cp-list"
          className="h-14 flex-1 bg-transparent outline-none placeholder:text-faint" />
        <kbd className="rounded-md border border-line-2 px-1.5 text-xs text-muted">Esc</kbd>
      </div>
      <ul id="cp-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
        {list.map((it, i) => (
          <li key={it.group + it.label} role="option" aria-selected={i === sel} onMouseMove={() => setSel(i)} onClick={() => run(it)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm aria-selected:bg-accent aria-selected:text-accent-ink">
            <span className="w-16 flex-none text-xs opacity-60">{it.group}</span>
            <span className="flex-1 truncate font-medium">{it.label}</span>
            {it.hint && <span className="truncate text-xs opacity-60">{it.hint}</span>}
          </li>
        ))}
        {!list.length && <li className="px-3 py-6 text-center text-sm text-muted">Nothing matches “{q}”.</li>}
      </ul>
      <p className="border-t border-line px-4 py-2 text-xs text-muted" aria-live="polite">{note || "↑ ↓ to move, Enter to choose"}</p>
    </dialog>
  );
}

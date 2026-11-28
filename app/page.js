import data from "../data/portfolio.json";
import Nav from "../components/Nav";
import Cursor from "../components/Cursor";
import Projects from "../components/Projects";
import CopyEmail from "../components/CopyEmail";
import Career from "../components/Career";
import GitHub from "../components/GitHub";
import ResumeViewer from "../components/ResumeViewer";
import KeyDeck from "../components/KeyDeck";
import { deckKeys, stackIcon } from "../data/keys";
import Reveal from "../components/Reveal";
import CommandPalette from "../components/CommandPalette";
import Preloader from "../components/Preloader";
import CubeGame from "../components/CubeGame";
import EmojiBurst from "../components/EmojiBurst";

// Fixed star positions so the build output never changes between renders.
const STARS = Array.from({ length: 110 }, (_, i) => [(i * 37.3) % 100, (i * 61.7) % 100, (i % 7) * 0.6, i % 9 === 0, 18 + (i % 6) * 5, ((i * 13) % 21) - 10]);

const { about, contact, projects, qualification, certifications, otherProjects, stack } = data;
const companies = ["Kode Kinetics", "Rajby Textiles", "TPL Trakker", "Pakistan Aeronautical Complex"];

const W = "mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]";
const HEAD = "mb-12 flex flex-wrap items-end justify-between gap-6";
const SMALL = "sec-title mb-8 !text-[clamp(1.7rem,3vw,2.4rem)]";
const SUP = "relative top-[.35em] ml-1 align-top text-[.32em] tracking-normal text-accent";
const CARD = "glass relative flex flex-col gap-2 overflow-hidden !rounded-[18px] p-[26px] transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-lg";
const ICON = "icon-btn grid size-[46px] place-items-center rounded-[14px] border border-line-2 bg-card text-ink shadow-sm transition sm:size-[52px]";
const TAG = "rounded-md bg-tint px-2.5 py-0.5 text-xs text-ink-2";
const LINK = "self-start text-sm font-medium text-accent hover:underline";

export default async function Home() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 bg-bg" aria-hidden="true">
        <div className="stars absolute inset-0">
          {STARS.map(([x, y, d, big, dur, dx], i) => (
            <i key={i} className={big ? "big" : undefined}
              style={{ left: `${x}%`, top: `${y}%`, "--d": `${d}s`, "--dur": `${dur}s`, "--dx": `${dx}vw`, "--off": `-${(i * 7) % dur}s` }} />
          ))}
          <b className="shoot" /><b className="shoot" />
        </div>
      </div>
      <Preloader />
      <Cursor />
      <Nav />

      <section className="relative flex min-h-svh items-center" id="top">
        <div className="hero-in grid w-full items-center gap-5 px-[clamp(16px,2.5vw,32px)] pt-[120px] pb-14 lg:grid-cols-2 lg:gap-10 lg:pb-20">
          <div className="relative z-10 lg:pl-[clamp(16px,3vw,56px)]">
            <p className="mb-2 text-lg font-medium text-muted">Hi, I’m</p>
            <h1 className="font-display text-[2.4rem] leading-[.95] font-bold tracking-tight sm:text-[clamp(2.6rem,5.6vw,6rem)]">
              <span className="block">Abdullah</span><span className="block text-accent">Afzal</span>
            </h1>
            <p className="mt-5 text-lg font-medium text-ink-2"><b className="font-semibold text-ink">System Design Engineer / Architect</b> · Team Lead</p>
            <p className="mt-3.5 mb-8 max-w-[42ch] text-muted">I lead teams that turn complex operations into systems that last.</p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <ResumeViewer url={about.resumeUrl} className="btn btn-primary" label="View Resume" />
              <a href="#contact" className="btn btn-ghost">Hire me</a>
              <a href="https://github.com/afzalabdullah" className={ICON} target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" /></svg>
              </a>
              <a href={contact.linkedinLink} className={ICON} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z" /></svg>
              </a>
            </div>
            <CubeGame className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent" label="Bored? Play the Rubik’s cube ↗" />
          </div>
          <KeyDeck keys={deckKeys} />
        </div>
        <a href="#about" aria-label="Scroll to about" className="absolute right-12 bottom-14 hidden h-[42px] w-[26px] rounded-[14px] border-[1.5px] border-line-2 lg:block">
          <span className="absolute top-2 left-1/2 -ml-[1.5px] h-2 w-[3px] animate-[cue_1.8s_ease-out_infinite] rounded-sm bg-accent" />
        </a>
      </section>

      <main className="relative z-10">
        <section id="about" className={`${W} grid items-start gap-12 pt-28 pb-20 lg:grid-cols-[1.7fr_1fr] lg:gap-[8vw] lg:pt-36 lg:pb-32`}>
          <p data-reveal className="text-[clamp(1.7rem,2.9vw,2.5rem)] leading-snug tracking-tight">
            I turn messy operations into reliable software, from the database schema to the last button on screen,
            and I stay with a system long after launch.
          </p>
          <div data-reveal className="glass p-6">
            <h2 className="mb-3.5 text-sm font-medium text-muted">Where I’ve built</h2>
            <ul>{companies.map((c) => <li key={c} className="border-t border-line py-3.5 text-lg last:border-b">{c}</li>)}</ul>
          </div>
        </section>

        <section id="work" className={`${W} pt-5 pb-28`}>
          <div data-reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 className="sec-title">Selected work <sup className={SUP}>{projects.length}</sup></h2>
            <p className="max-w-[40ch] text-muted">Real systems in production. Filter by kind or search, then open a project for the full story.</p>
          </div>
          <Projects projects={projects} />
        </section>

        <section className={`${W} pt-8 pb-32`} aria-labelledby="also-title">
          <h2 id="also-title" className={SMALL}>Also built <sup className={SUP}>{otherProjects.length}</sup></h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((o) => (
              <li key={o.title} data-reveal className={`${CARD} gap-2.5 p-7`}>
                <span className="text-xs text-accent">{o.date}</span>
                <h3 className="text-xl font-semibold tracking-tight">{o.title}</h3>
                <p className="flex-1 text-[.95rem] text-muted">{o.detail}</p>
                <ul className="flex flex-wrap gap-1.5">{o.tags.map((t) => <li key={t} className={TAG}>{t}</li>)}</ul>
                {o.link && <a className={LINK} href={o.link} target="_blank" rel="noreferrer">{o.link.includes("github.com") ? "View code" : "Visit live site"} ↗</a>}
              </li>
            ))}
          </ul>
        </section>

        <section id="skills" className="border-y border-line py-24 lg:py-32">
          <div className={W}>
            <div data-reveal className={HEAD}>
              <h2 className="sec-title">Stack</h2>
              <p className="max-w-[40ch] text-muted">How a system I build fits together, from the screen down to the hardware.</p>
            </div>
            <ol className="relative grid gap-3.5 before:absolute before:top-[30px] before:bottom-[30px] before:left-0 before:w-0.5 before:bg-[repeating-linear-gradient(to_bottom,var(--accent)_0_6px,transparent_6px_12px)] before:opacity-60 lg:before:left-[210px]">
              {stack.map((l) => (
                <li key={l.layer} data-reveal className="group grid items-center gap-3 pl-[26px] lg:grid-cols-[190px_1fr] lg:gap-10 lg:pl-0">
                  <div>
                    <h3 className="text-[1.35rem] font-semibold tracking-tight">{l.layer}</h3>
                    <span className="text-sm text-muted">{l.note}</span>
                  </div>
                  <ul className="glass relative flex flex-wrap gap-2.5 !rounded-2xl px-[22px] py-5 transition-all duration-300 group-hover:translate-x-2 group-hover:border-accent/50 before:absolute before:top-1/2 before:-left-[31px] before:-mt-[5px] before:size-2.5 before:rounded-full before:border-2 before:border-accent before:bg-bg group-hover:before:bg-accent lg:before:-left-[26px]">
                    {l.items.map((s) => {
                      const ic = stackIcon(s);
                      return (
                        <li key={s} className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-3.5 py-1.5 text-sm transition-colors group-hover:bg-accent-soft group-hover:text-accent-2">
                          {ic?.path && <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 flex-none fill-current" style={{ color: ic.color }}><path d={ic.path} /></svg>}
                          {ic?.text && <b className="inline-grid h-[18px] min-w-[22px] place-items-center rounded-[5px] px-1 text-[.62rem] font-extrabold text-white" aria-hidden="true" style={{ background: ic.color }}>{ic.text}</b>}
                          {s}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="experience" className={`${W} pt-32`}>
          <div data-reveal className={HEAD}>
            <h2 className="sec-title">Experience</h2>
            <p className="max-w-[40ch] text-muted">From R&amp;D intern to system architect and team lead in under two years.</p>
          </div>
          <Career items={qualification.experience} />
        </section>

        <GitHub />

        <section id="learning" className={`${W} pt-12 pb-36`}>
          <h2 className={SMALL}>Education and certifications</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
            {qualification.education.slice(0, 2).map((e) => (
              <article key={e.title} data-reveal className={CARD}>
                <span className="text-xs text-accent">Education, {e.date}</span>
                <h3 className="text-xl leading-tight font-semibold">{e.subtitle}</h3>
                <p className="text-[.95rem] font-medium">{e.title}</p>
                {e.detail && <p className="text-sm text-muted">{e.detail}</p>}
              </article>
            ))}
            {certifications.map((c) => (
              <article key={c.title} data-reveal className={`${CARD} after:absolute after:-top-[30px] after:-right-[30px] after:size-[90px] after:rounded-full after:border-2 after:border-dashed after:border-accent/35`}>
                <span className="text-xs text-accent">Certificate</span>
                <h3 className="text-xl leading-tight font-semibold">{c.title}</h3>
                <p className="text-[.95rem] font-medium">{c.issuer}</p>
                <p className="text-sm text-muted">{c.detail}</p>
                {c.link && <a className={LINK} href={c.link} target="_blank" rel="noreferrer">View certificate ↗</a>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="group relative z-10 overflow-hidden pt-20 pb-7 sm:pt-32">
        <div className={W}>
          <div className="glass relative grid items-end gap-8 overflow-hidden !rounded-3xl p-[clamp(28px,5vw,64px)] shadow-lg before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-accent md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm text-ink-2">
                <i className="size-2 animate-[pulse-ring_2s_infinite] rounded-full bg-accent" aria-hidden="true" /> Open to new projects and roles
              </p>
              <h2 className="mt-[22px] mb-4 max-w-[16ch] font-display text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.04] tracking-tight">Got a system that needs to last? Let’s talk.</h2>
              <p className="max-w-[44ch] text-muted">Tell me what you’re building. I reply within a day, from Karachi (GMT+5).</p>
              <CopyEmail email={contact.email} />
            </div>
            <ul className="grid gap-2.5">
              {[
                ["WhatsApp", contact.whatsappLink, "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"],
                ["LinkedIn", contact.linkedinLink, "M6 9v9M6 6v.01M10 18v-5a3 3 0 0 1 6 0v5M10 9v9"],
                ["GitHub", "https://github.com/afzalabdullah", "M9 19c-4 1.3-4-2-6-2.5m12 4.5v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.4 6-6.6a5 5 0 0 0-1.4-3.6 4.7 4.7 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.6 0C5.9 1.6 4.8 1.9 4.8 1.9a4.7 4.7 0 0 0-.1 3.6A5 5 0 0 0 3.3 9c0 5.2 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21"],
                ["Resume", about.resumeUrl, "M12 4v11m-5-5 5 5 5-5M5 20h14", true],
              ].map(([label, href, d, dl]) => (
                <li key={label}>
                  <a href={href} {...(dl ? { download: true } : { target: "_blank", rel: "noreferrer" })}
                    className="group/r flex items-center gap-3.5 rounded-2xl border border-line-2 bg-card px-[18px] py-4 font-medium transition-all hover:translate-x-1 hover:border-accent hover:bg-accent hover:text-accent-ink">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
                    <span className="flex-1">{label}</span>
                    <svg className="transition-transform group-hover/r:translate-x-0.5 group-hover/r:-translate-y-0.5" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <p className="outline-text mt-12 mb-2 text-center font-display text-[clamp(2rem,9.4vw,10rem)] leading-[.9] font-extrabold tracking-tighter whitespace-nowrap select-none sm:mt-[72px]" aria-hidden="true">Abdullah Afzal</p>

          <div className="flex flex-col items-start justify-between gap-x-7 gap-y-4 border-t border-line pt-[22px] text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center">
            <span>© {new Date().getFullYear()} Abdullah Afzal</span>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-[22px] gap-y-1.5 [&_a:hover]:text-ink">
              <a href="#work">Work</a>
              <a href="#skills">Stack</a>
              <a href="#experience">Experience</a>
              <a href="#learning">Certifications</a>
            </nav>
            <span className="hidden sm:inline">Press <kbd className="rounded border border-line-2 px-1 text-xs">Ctrl K</kbd> to jump anywhere</span>
            <a href="#top" className="inline-flex items-center gap-1.5 hover:text-ink">Back to top
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </a>
          </div>
        </div>
      </footer>
      <CommandPalette projects={projects} email={contact.email} resumeUrl={about.resumeUrl} />
      <EmojiBurst />
      <Reveal />
    </>
  );
}

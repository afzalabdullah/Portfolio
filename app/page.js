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

// Fixed star positions so the build output never changes between renders.
const STARS = Array.from({ length: 110 }, (_, i) => [(i * 37.3) % 100, (i * 61.7) % 100, (i % 7) * 0.6, i % 9 === 0, 18 + (i % 6) * 5, ((i * 13) % 21) - 10]);

const { hero, about, contact, projects, qualification, certifications, otherProjects, stack } = data;
const companies = ["Kode Kinetics", "Rajby Textiles", "TPL Trakker", "Pakistan Aeronautical Complex"];

export default async function Home() {
  return (
    <>
      <div className="sky" aria-hidden="true">
        <div className="stars">
          {STARS.map(([x, y, d, big, dur, dx], i) => (
            <i key={i} className={big ? "big" : undefined}
              style={{ left: `${x}%`, top: `${y}%`, "--d": `${d}s`, "--dur": `${dur}s`, "--dx": `${dx}vw`, "--off": `-${(i * 7) % dur}s` }} />
          ))}
          <b className="shoot" /><b className="shoot" />
        </div>
      </div>
      <Cursor />
      <Nav />

      <section className="hero" id="top">
        <div className="wrap hero-inner">
          <div className="hero-main">
            <p className="hero-hello">Hi, I’m</p>
            <h1 className="hero-name"><span>Abdullah</span><span>Afzal</span></h1>
            <p className="hero-role"><b>System Design Engineer / Architect</b> · Team Lead</p>
            <p className="hero-lede">I lead teams that turn complex operations into systems that last.</p>
            <div className="hero-actions">
              <ResumeViewer url={about.resumeUrl} className="btn primary" label="View Resume" />
              <a href="#contact" className="btn ghost">Hire me</a>
              <a href="https://github.com/afzalabdullah" className="icon-btn" target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" /></svg>
              </a>
              <a href={contact.linkedinLink} className="icon-btn" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z" /></svg>
              </a>
            </div>
          </div>
          <KeyDeck keys={deckKeys} />
        </div>
        <a href="#about" className="scroll-cue" aria-label="Scroll to about"><span /></a>
      </section>

      <main>
        <section id="about" className="about wrap">
          <p className="statement">
            I turn messy operations into reliable software, from the database schema to the last button on screen,
            and I stay with a system long after launch.
          </p>
          <div className="about-side">
            <h2 className="mini">Where I’ve built</h2>
            <ul className="companies">{companies.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        </section>

        <section id="work" className="work wrap">
          <div className="sec-head">
            <h2 className="sec-title">Selected work <sup>{projects.length}</sup></h2>
            <p>Real systems in production. Pick a project to watch its screens, or open the full details.</p>
          </div>
          <Projects projects={projects} />
        </section>

        <section className="also wrap" aria-labelledby="also-title">
          <h2 id="also-title" className="sec-title small">Also built <sup>{otherProjects.length}</sup></h2>
          <ul className="also-grid">
            {otherProjects.map((o) => (
              <li key={o.title}>
                <span className="also-date">{o.date}</span>
                <h3>{o.title}</h3>
                <p>{o.detail}</p>
                <ul className="tags">{o.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                {o.link && <a className="text-link" href={o.link} target="_blank" rel="noreferrer">{o.link.includes("github.com") ? "View code" : "Visit live site"}</a>}
              </li>
            ))}
          </ul>
        </section>

        <section id="skills" className="stack-sec">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="sec-title">Stack</h2>
              <p>How a system I build fits together, from the screen down to the hardware.</p>
            </div>
            <ol className="layers">
              {stack.map((l) => (
                <li key={l.layer} className="layer">
                  <div className="layer-label">
                    <h3>{l.layer}</h3>
                    <span>{l.note}</span>
                  </div>
                  <ul className="layer-items">{l.items.map((s) => {
                    const ic = stackIcon(s);
                    return (
                      <li key={s}>
                        {ic?.path && <svg viewBox="0 0 24 24" aria-hidden="true" style={{ color: ic.color }}><path d={ic.path} /></svg>}
                        {ic?.text && <b className="tx-ic" aria-hidden="true" style={{ background: ic.color }}>{ic.text}</b>}
                        {s}
                      </li>
                    );
                  })}</ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="experience" className="wrap exp-sec">
          <div className="sec-head">
            <h2 className="sec-title">Experience</h2>
            <p>From R&amp;D intern to system architect and team lead in under two years.</p>
          </div>
          <Career items={qualification.experience} />
        </section>

        <GitHub />

        <section id="learning" className="wrap learn">
          <h2 className="sec-title small">Education and certifications</h2>
          <div className="learn-grid">
            {qualification.education.slice(0, 2).map((e) => (
              <article key={e.title} className="learn-card">
                <span className="learn-kind">Education, {e.date}</span>
                <h3>{e.subtitle}</h3>
                <p className="learn-org">{e.title}</p>
                {e.detail && <p className="muted">{e.detail}</p>}
              </article>
            ))}
            {certifications.map((c) => (
              <article key={c.title} className="learn-card cert">
                <span className="learn-kind">Certificate</span>
                <h3>{c.title}</h3>
                <p className="learn-org">{c.issuer}</p>
                <p className="muted">{c.detail}</p>
                {c.link && <a className="text-link" href={c.link} target="_blank" rel="noreferrer">View certificate</a>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="ft">
        <div className="wrap">
          <div className="ft-card">
            <div className="ft-main">
              <p className="ft-status"><i aria-hidden="true" /> Open to new projects and roles</p>
              <h2 className="ft-title">Got a system that needs to last? Let’s talk.</h2>
              <p className="ft-sub">Tell me what you’re building. I reply within a day, from Karachi (GMT+5).</p>
              <CopyEmail email={contact.email} />
            </div>
            <ul className="ft-reach">
              {[
                ["WhatsApp", contact.whatsappLink, "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"],
                ["LinkedIn", contact.linkedinLink, "M6 9v9M6 6v.01M10 18v-5a3 3 0 0 1 6 0v5M10 9v9"],
                ["GitHub", "https://github.com/afzalabdullah", "M9 19c-4 1.3-4-2-6-2.5m12 4.5v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.4 6-6.6a5 5 0 0 0-1.4-3.6 4.7 4.7 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.6 0C5.9 1.6 4.8 1.9 4.8 1.9a4.7 4.7 0 0 0-.1 3.6A5 5 0 0 0 3.3 9c0 5.2 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21"],
                ["Resume", about.resumeUrl, "M12 4v11m-5-5 5 5 5-5M5 20h14", true],
              ].map(([label, href, d, dl]) => (
                <li key={label}>
                  <a href={href} {...(dl ? { download: true } : { target: "_blank", rel: "noreferrer" })}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
                    <span>{label}</span>
                    <svg className="ft-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <p className="ft-mark" aria-hidden="true">Abdullah Afzal</p>

          <div className="ft-bottom">
            <span>© {new Date().getFullYear()} Abdullah Afzal</span>
            <nav aria-label="Footer" className="ft-links">
              <a href="#work">Work</a>
              <a href="#skills">Stack</a>
              <a href="#experience">Experience</a>
              <a href="#learning">Certifications</a>
            </nav>
            <a href="#top" className="ft-top">Back to top
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </a>
          </div>
        </div>
      </footer>
      <Reveal />
    </>
  );
}

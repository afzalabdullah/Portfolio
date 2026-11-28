const USER = "afzalabdullah";

// Fetched once at build time, so visitors never wait on (or get blocked by) a third-party API.
async function getContributions() {
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { signal: AbortSignal.timeout(10000) }); // a hung API must not hang the build
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export default async function GitHub() {
  const data = await getContributions();
  const days = data?.contributions ?? [];
  const pad = days.length ? new Date(days[0].date).getUTCDay() : 0; // first column starts on Sunday
  const busiest = days.reduce((m, d) => Math.max(m, d.count), 0);
  const active = days.filter((d) => d.count > 0).length;

  return (
    <section id="github" className="wrap gh">
      <div className="sec-head">
        <h2 className="sec-title">On GitHub</h2>
        <a className="btn ghost" href={`https://github.com/${USER}`} target="_blank" rel="noreferrer">View my GitHub profile</a>
      </div>

      {days.length > 0 ? (
        <div className="gh-card">
          <dl className="gh-stats">
            <div><dt>Contributions in the last year</dt><dd>{data.total.lastYear.toLocaleString("en-US")}</dd></div>
            <div><dt>Days with commits</dt><dd>{active}</dd></div>
            <div><dt>Most in one day</dt><dd>{busiest}</dd></div>
          </dl>
          <div className="gh-scroll">
            <ol className="gh-grid" aria-label={`${data.total.lastYear} contributions in the last year`}>
              {Array.from({ length: pad }, (_, i) => <li key={`p${i}`} className="gh-pad" />)}
              {days.map((d) => (
                <li key={d.date} className={`lv${d.level}`} title={`${d.count} contributions on ${d.date}`} />
              ))}
            </ol>
          </div>
          <div className="gh-legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`lv${l}`} />)} More</div>
        </div>
      ) : (
        <p className="muted">My contribution history is on my GitHub profile.</p>
      )}
    </section>
  );
}

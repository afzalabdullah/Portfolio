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
    <section id="github" className="mx-auto w-[min(1240px,100%-32px)] pt-32 pb-10 sm:w-[min(1240px,100%-48px)]">
      <div data-reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <h2 className="sec-title">On GitHub</h2>
        <a className="btn btn-ghost" href={`https://github.com/${USER}`} target="_blank" rel="noreferrer">View my GitHub profile</a>
      </div>

      {days.length > 0 ? (
        <div data-reveal className="glass p-5 sm:p-8">
          <dl className="mb-7 grid grid-cols-3 gap-5">
            {[["Contributions in the last year", data.total.lastYear.toLocaleString("en-US")], ["Days with commits", active], ["Most in one day", busiest]].map(([t, v]) => (
              <div key={t} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted">{t}</dt>
                <dd className="text-2xl leading-none font-semibold tracking-tight text-accent sm:text-[2.2rem]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="overflow-x-auto pb-1.5 [direction:rtl]">
            <ol className="ml-auto grid w-max auto-cols-[12px] grid-flow-col grid-rows-[repeat(7,12px)] gap-[3px] [direction:ltr]" aria-label={`${data.total.lastYear} contributions in the last year`}>
              {Array.from({ length: pad }, (_, i) => <li key={`p${i}`} />)}
              {days.map((d) => (
                <li key={d.date} className={`rounded-[3px] lv${d.level}`} title={`${d.count} contributions on ${d.date}`} />
              ))}
            </ol>
          </div>
          <div className="mt-3 flex items-center justify-end gap-1 text-xs text-muted" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`size-3 rounded-[3px] lv${l}`} />)} More</div>
        </div>
      ) : (
        <p className="text-muted">My contribution history is on my GitHub profile.</p>
      )}
    </section>
  );
}

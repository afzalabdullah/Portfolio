"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const ZOOMS = [0.6, 0.8, 1, 1.25, 1.5, 2];
const icon = (d, size = 20) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const I = {
  close: "M6 6l12 12M18 6L6 18",
  down: "M12 4v11m-5-5 5 5 5-5M5 20h14",
  open: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  plus: "M11 6v10M6 11h10M20 20l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z",
  minus: "M6 11h10M20 20l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z",
};

// Draws one PDF page onto a canvas at the given CSS width, sharp on high-DPI screens.
async function draw(page, canvas, cssWidth) {
  const base = page.getViewport({ scale: 1 });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = page.getViewport({ scale: (cssWidth / base.width) * dpr });
  canvas.width = vp.width; canvas.height = vp.height;
  canvas.style.width = `${cssWidth}px`; canvas.style.height = `${(vp.height / vp.width) * cssWidth}px`;
  await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
}

// Resume button that opens a full-screen document viewer in the style of a chat app's PDF preview:
// sender bar on top, pages on a dark scrollable stage.
export default function ResumeViewer({ url, className = "nav-resume", label = "Resume" }) {
  const dlg = useRef(null);
  const stage = useRef(null);
  const pagesRef = useRef([]);
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(2);
  const [open, setOpen] = useState(false);
  const name = decodeURIComponent(url.split("/").pop()).replace(/^\d+_/, "");

  const show = () => {
    dlg.current.showModal();
    stage.current.focus({ preventScroll: true }); // wheel, arrows and Page Down scroll the pages straight away
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
  };
  const close = () => { dlg.current.close(); };

  // Load pdf.js and the file the first time the viewer opens.
  useEffect(() => {
    if (!open || doc) return;
    let gone = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"; // copied from pdfjs-dist; keep in step when upgrading
        const d = await pdfjs.getDocument(url).promise;
        if (!gone) setDoc(d);
      } catch { if (!gone) setError(true); }
    })();
    return () => { gone = true; };
  }, [open, doc, url]);

  // Render pages whenever the zoom or stage width changes.
  // pdf.js refuses two renders on one canvas at once, so passes are queued one after another.
  const queue = useRef(Promise.resolve());
  const render = useCallback(() => {
    queue.current = queue.current.then(async () => {
      if (!doc || !stage.current) return;
      const fit = Math.min(stage.current.clientWidth - 48, 820);
      const w = Math.max(240, fit * ZOOMS[zoom] / ZOOMS[2]);
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        if (pagesRef.current[n - 1]) await draw(page, pagesRef.current[n - 1], w);
      }
    }).catch(() => {});
    return queue.current;
  }, [doc, zoom]);
  useEffect(() => { render(); }, [render]);
  useEffect(() => {
    if (!open) return;
    // redraw once, after the window stops changing size
    let t;
    const onResize = () => { clearTimeout(t); t = setTimeout(render, 150); };
    addEventListener("resize", onResize);
    return () => { clearTimeout(t); removeEventListener("resize", onResize); };
  }, [open, render]);

  // Keyboard: + / - zoom (Escape is handled by the dialog itself).
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 1, ZOOMS.length - 1));
      if (e.key === "-") setZoom((z) => Math.max(z - 1, 0));
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const pages = doc ? Array.from({ length: doc.numPages }, (_, i) => i + 1) : [];

  return (
    <>
      <button className={className} onClick={show}>{label}</button>
      <dialog ref={dlg} className="wv m-0 h-dvh w-screen overflow-hidden border-0 bg-[#0b0b0b] p-0 text-[#e9edef] open:grid open:animate-pop grid-rows-[auto_minmax(0,1fr)]" aria-label="Resume viewer" onClose={() => { document.documentElement.style.overflow = ""; setOpen(false); }}>
        <header className="flex items-center gap-2.5 border-b border-white/5 bg-[#1a1a1a] px-2.5 py-2 sm:gap-3.5 sm:px-4 sm:py-2.5">
          <span className="grid size-[34px] flex-none place-items-center rounded-full bg-accent text-sm font-bold text-[#0d0d0d] sm:size-10" aria-hidden="true">AA</span>
          <div className="grid min-w-0 flex-1 leading-snug">
            <strong className="text-[.98rem] font-semibold">Abdullah Afzal</strong>
            <span className="truncate text-xs text-[#9aa0a6]">{name}</span>
          </div>
          <div className="flex items-center gap-0.5 [&_:is(a,button)]:grid [&_:is(a,button)]:size-9 sm:[&_:is(a,button)]:size-10 [&_:is(a,button)]:place-items-center [&_:is(a,button)]:rounded-full [&_:is(a,button)]:text-[#c7ccd1] [&_:is(a,button)]:transition-colors [&_:is(a,button):hover]:bg-white/10 [&_:is(a,button):hover]:text-white [&_button:disabled]:opacity-35 [&_button:disabled]:bg-transparent">
            <button onClick={() => setZoom((z) => Math.max(z - 1, 0))} disabled={zoom === 0} aria-label="Zoom out" title="Zoom out">{icon(I.minus)}</button>
            <span className="hidden min-w-[46px] text-center text-xs text-[#9aa0a6] tabular-nums sm:inline" aria-live="polite">{Math.round(ZOOMS[zoom] * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(z + 1, ZOOMS.length - 1))} disabled={zoom === ZOOMS.length - 1} aria-label="Zoom in" title="Zoom in">{icon(I.plus)}</button>
            <i className="mx-1.5 hidden h-[22px] w-px bg-white/10 sm:block" aria-hidden="true" />
            <a className="max-sm:!hidden" href={url} target="_blank" rel="noreferrer" aria-label="Open in new tab" title="Open in new tab">{icon(I.open)}</a>
            <a href={url} download aria-label="Download" title="Download">{icon(I.down)}</a>
            <button onClick={close} aria-label="Close viewer" title="Close">{icon(I.close)}</button>
          </div>
        </header>

        <div className="flex min-h-0 flex-col items-center gap-[18px] overflow-auto overscroll-contain px-3 pt-4 pb-7 outline-none sm:px-6 sm:pt-7 sm:pb-10" ref={stage} tabIndex={-1} onClick={(e) => e.target === stage.current && close()}>
          {error && (
            <p className="m-auto text-center text-[#9aa0a6] [&_a]:text-accent">The preview couldn’t load. <a href={url} target="_blank" rel="noreferrer">Open the PDF</a> instead.</p>
          )}
          {!doc && !error && <div className="m-auto size-[120px]"><span className="deck-loading" /></div>}
          {pages.map((n) => (
            <canvas key={n} className="block flex-none rounded bg-white shadow-[0_2px_6px_rgb(0_0_0/.4),0_18px_50px_-20px_rgb(0_0_0/.8)]" data-n={n} ref={(c) => (pagesRef.current[n - 1] = c)} aria-label={`Page ${n}`} />
          ))}
        </div>

      </dialog>
    </>
  );
}

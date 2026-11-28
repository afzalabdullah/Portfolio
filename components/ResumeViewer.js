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
      <dialog ref={dlg} className="wv" aria-label="Resume viewer" onClose={() => { document.documentElement.style.overflow = ""; setOpen(false); }}>
        <header className="wv-bar">
          <span className="wv-avatar" aria-hidden="true">AA</span>
          <div className="wv-who">
            <strong>Abdullah Afzal</strong>
            <span>{name}</span>
          </div>
          <div className="wv-actions">
            <button onClick={() => setZoom((z) => Math.max(z - 1, 0))} disabled={zoom === 0} aria-label="Zoom out" title="Zoom out">{icon(I.minus)}</button>
            <span className="wv-zoom" aria-live="polite">{Math.round(ZOOMS[zoom] * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(z + 1, ZOOMS.length - 1))} disabled={zoom === ZOOMS.length - 1} aria-label="Zoom in" title="Zoom in">{icon(I.plus)}</button>
            <i className="wv-sep" aria-hidden="true" />
            <a href={url} target="_blank" rel="noreferrer" aria-label="Open in new tab" title="Open in new tab">{icon(I.open)}</a>
            <a href={url} download aria-label="Download" title="Download">{icon(I.down)}</a>
            <button onClick={close} aria-label="Close viewer" title="Close">{icon(I.close)}</button>
          </div>
        </header>

        <div className="wv-stage" ref={stage} tabIndex={-1} onClick={(e) => e.target === stage.current && close()}>
          {error && (
            <p className="wv-msg">The preview couldn’t load. <a href={url} target="_blank" rel="noreferrer">Open the PDF</a> instead.</p>
          )}
          {!doc && !error && <div className="wv-msg"><span className="deck-loading" /></div>}
          {pages.map((n) => (
            <canvas key={n} className="wv-page" data-n={n} ref={(c) => (pagesRef.current[n - 1] = c)} aria-label={`Page ${n}`} />
          ))}
        </div>

      </dialog>
    </>
  );
}

/*
 * Reads a PDF in the admin's browser with the bundled PDF.js and returns what the portal's data needs:
 * page count, text of every page (search), the PDF's bookmarks as chapters (contents list) and page 1 as a cover.
 * Same fields tools/gen_data.py produces from the command line.
 */
let lib;
async function pdfjs() {
  if (!lib) {
    lib = await import("/admin/vendor/pdfjs/build/pdf.mjs");
    lib.GlobalWorkerOptions.workerSrc = "/admin/vendor/pdfjs/build/pdf.worker.mjs";
  }
  return lib;
}
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();

async function pageOf(pdf, dest) {
  try {
    const d = typeof dest === "string" ? await pdf.getDestination(dest) : dest;
    if (!Array.isArray(d)) return 0;
    const ref = d[0];
    return (typeof ref === "object" ? await pdf.getPageIndex(ref) : Number(ref)) + 1;
  } catch { return 0; }
}
/** Bookmarks -> [[title, page, [[title, page], ...]], ...] (two levels, like the portal's contents list). */
async function chapters(pdf) {
  const out = [];
  let outline; try { outline = await pdf.getOutline(); } catch { outline = null; }
  for (const it of outline || []) {
    const pg = await pageOf(pdf, it.dest); if (!pg) continue;
    const kids = [];
    for (const k of it.items || []) { const kp = await pageOf(pdf, k.dest); if (kp) kids.push([clean(k.title), kp]); }
    out.push([clean(it.title), pg, kids]);
  }
  return out;
}
export async function readPdf(file, onProgress = () => {}, { cover = true } = {}) {
  const lib = await pdfjs();
  const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress(i, pdf.numPages);
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    pages.push(clean(tc.items.map((x) => x.str + (x.hasEOL ? " " : "")).join(" ")));
    page.cleanup();
  }
  let coverUrl = null;
  if (cover) {
    try {
      const page = await pdf.getPage(1), vp = page.getViewport({ scale: 1 });
      const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      coverUrl = c.toDataURL("image/jpeg", 0.82);
    } catch { /* the portal then shows its placeholder cover */ }
  }
  const total = pages.reduce((n, p) => n + p.length, 0);
  return { pageCount: pdf.numPages, pages, chapters: await chapters(pdf), cover: coverUrl, textChars: total };
}

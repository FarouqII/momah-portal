/*
 * Port of tools/arfix.py: repairs Arabic page text taken from a PDF (bidi marks, split diacritics,
 * reversed lam-alef ligatures) by checking words against the vocabulary of the matching Word file.
 */
import fsp from "node:fs/promises";
import { readEntries } from "./zip.mjs";

const BIDI = /[‎‏‪-‮⁦-⁩]/g;
const HAR = /\s*[ً-ْٰـ]\s*/g;
const AR = /[؀-ۿ]+/g;
const AR_FULL = /^[؀-ۿ]+$/;

export async function vocab(docxPath) {
  const V = new Set();
  try {
    const parts = readEntries(await fsp.readFile(docxPath), (n) => n.startsWith("word/") && n.endsWith(".xml"));
    for (const buf of Object.values(parts)) {
      const x = buf.toString("utf8");
      for (const para of x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []) {
        let t = "";
        for (const m of para.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)) t += m[1];
        t = t.replace(HAR, "");
        for (const w of t.match(AR) || []) V.add(w);
      }
    }
  } catch { /* no usable Word file: the text is only cleaned, not repaired */ }
  return V;
}

function fixWord(w, V) {
  if (V.has(w) || w.length < 3) return w;
  const idx = [];
  for (const m of w.matchAll(/[اأإآ]ل/g)) if (m.index > 0) idx.push(m.index);
  const swap = (s, i) => s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
  for (let k = 1; k <= idx.length; k++) {
    let cand = w;
    for (const i of idx.slice(0, k)) cand = swap(cand, i);
    if (V.has(cand)) return cand;
  }
  for (const i of idx) { const cand = swap(w, i); if (V.has(cand)) return cand; }
  return w;
}

export function fix(text, V) {
  let t = text.replace(BIDI, "").replace(HAR, "");
  const toks = t.split(" "), out = [];
  for (let i = 0; i < toks.length;) {
    const a = toks[i];
    if (V.size && i + 1 < toks.length && AR_FULL.test(a || "-") && AR_FULL.test(toks[i + 1] || "-") && !V.has(a)) {
      const j = a + toks[i + 1], fj = fixWord(j, V);
      if (V.has(j) || V.has(fj)) { out.push(fj); i += 2; continue; }
    }
    out.push(a.replace(AR, (m) => fixWord(m, V))); i++;
  }
  return out.join(" ").replace(/\s+/g, " ").trim();
}

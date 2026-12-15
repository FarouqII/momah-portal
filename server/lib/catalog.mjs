/*
 * Reads and writes the portal's own data files, in the format the portal already uses:
 *   site/js/data.js       window.DOCS (the manuals) + window.GLOSSARY            (their file, same layout)
 *   site/js/drawings.js   window.DRAWINGS (added by the admin, empty when there are no drawings)
 *   site/text/<CODE>-<ar|en>.js   page text for search (same format as tools/gen_data.py writes)
 *   site/docs/<CODE>-<ar|en>.pdf|docx   manual files;  site/assets/covers/<CODE>-<ar|en>.jpg   covers
 *   site/drawings/...     drawing PDFs, covers and original files (DWG, DXF, ...)
 * Every change runs one at a time, keeps one rolling backup of the data file, and is written atomically.
 */
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { SITE, DATA, AppError } from "./config.mjs";
import * as uploads from "./uploads.mjs";
import { dumps } from "./pyjson.mjs";
import * as arfix from "./arfix.mjs";

const MANUALS_JS = path.join(SITE, "js", "data.js");
const DRAWINGS_JS = path.join(SITE, "js", "drawings.js");
const BACKUPS = path.join(DATA, "backups");
const TRASH = path.join(DATA, "trash");
const AXES = ["plan", "design", "build", "om"];
const LANGS = ["ar", "en"];
const CODE_RE = /^[A-Z][A-Z0-9]{1,7}-\d{1,3}$/;
const DRAW_HEAD = "/* Drawings of the portal. Written by the admin page; leave it as an empty list when there are none. */\n";

// ---------- helpers ----------
let chain = Promise.resolve();
const withLock = (fn) => { const run = chain.then(fn, fn); chain = run.catch(() => {}); return run; };
const exists = (p) => fsp.access(p).then(() => true, () => false);
const clean = (s, max) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : "");
const stamp = () => new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
const num = (v, max = 1e7) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0; };

async function writeAtomic(file, data) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${crypto.randomBytes(4).toString("hex")}`;
  await fsp.writeFile(tmp, data);
  await fsp.rename(tmp, file);
}
async function moveFile(from, to) {
  await fsp.mkdir(path.dirname(to), { recursive: true });
  try { await fsp.rename(from, to); } catch (e) { if (e.code !== "EXDEV") throw e; await fsp.copyFile(from, to); await fsp.rm(from, { force: true }); }
}
/** Deleted or replaced files are moved here instead of being destroyed. */
async function toTrash(rel) {
  if (!rel) return;
  const abs = path.join(SITE, rel);
  if (!(await exists(abs))) return;
  await moveFile(abs, path.join(TRASH, `${stamp()}-${path.basename(rel)}`));
}
async function backup(file, name) {
  if (!(await exists(file))) return;
  await fsp.mkdir(BACKUPS, { recursive: true });
  await fsp.copyFile(file, path.join(BACKUPS, name));   // one rolling copy: the state before the most recent change
}

// ---------- data files ----------
async function readManuals() {
  const s = await fsp.readFile(MANUALS_JS, "utf8");
  const a = s.indexOf("window.DOCS="), b = s.indexOf(";\nwindow.GLOSSARY=");
  if (a < 0 || b < 0) throw new AppError(500, "bad_data_file");
  return { head: s.slice(0, a + "window.DOCS=".length), docs: JSON.parse(s.slice(a + "window.DOCS=".length, b)), tail: s.slice(b) };
}
const saveManuals = async (m) => { await backup(MANUALS_JS, "data-latest.js"); await writeAtomic(MANUALS_JS, m.head + dumps(m.docs) + m.tail); };
async function readDrawings() {
  try {
    const s = await fsp.readFile(DRAWINGS_JS, "utf8");
    const a = s.indexOf("window.DRAWINGS="), b = s.lastIndexOf(";");
    return JSON.parse(s.slice(a + "window.DRAWINGS=".length, b));
  } catch (e) { if (e.code === "ENOENT") return []; throw e; }
}
const saveDrawings = async (list) => { await backup(DRAWINGS_JS, "drawings-latest.js"); await writeAtomic(DRAWINGS_JS, DRAW_HEAD + "window.DRAWINGS=" + dumps(list) + ";\n"); };

const GL_TAG = ";\nwindow.GLOSSARY=";
const parseGlossary = (tail) => JSON.parse(tail.slice(GL_TAG.length, tail.lastIndexOf(";\n")));
const glossaryTail = (list) => GL_TAG + dumps(list) + ";\n";
const UPDATES_JS = path.join(SITE, "js", "updates.js");
const UPD_HEAD = "/* Update log of the portal, newest first. Written by the admin page. */\n";
async function readUpdates() {
  try {
    const s = await fsp.readFile(UPDATES_JS, "utf8");
    return JSON.parse(s.slice(s.indexOf("window.UPDATES=") + "window.UPDATES=".length, s.lastIndexOf(";")));
  } catch (e) { if (e.code === "ENOENT") return []; throw e; }
}
const saveUpdates = async (list) => { await backup(UPDATES_JS, "updates-latest.js"); await writeAtomic(UPDATES_JS, UPD_HEAD + "window.UPDATES=" + dumps(list) + ";\n"); };

export async function list() {
  const m = await readManuals();
  return { manuals: m.docs, drawings: await readDrawings(), glossary: parseGlossary(m.tail), updates: await readUpdates() };
}

// ---------- per-edition files ----------
const ed = (code, L, ext) => `${code}-${L}.${ext}`;
function jpegFromDataUrl(u) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(u || ""));
  if (!m) return null;
  const buf = Buffer.from(m[1], "base64");
  return buf.length > 100 && buf.length < 4 * 1024 * 1024 && buf[0] === 0xff && buf[1] === 0xd8 ? buf : null;
}
const collapse = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 80000);

/**
 * Applies one edition's changes (PDF, Word, cover, search text) to rec.f[L].
 * `spec`: { pdf, docx: "remove" | {token} | undefined, pages: [text per page], pageCount, chapters, cover: dataURL }
 * `dir` / `coverDir`: folders (relative to site/) for the files.
 */
async function applyEdition(rec, L, spec, { dir, coverDir, withWord }) {
  const cur = { ...(rec.f?.[L] || {}) };
  const code = rec.code;
  const moves = [];     // staged until everything validated
  const used = [];

  const file = async (key, ext, size) => {
    const act = spec?.[key];
    if (!act) return;
    if (act === "remove") {
      await toTrash(cur[key]); delete cur[key]; if (size) delete cur[size];
      if (key === "pdf") { await toTrash(cur.cover); delete cur.cover; delete cur.pages; delete cur.chapters; await toTrash(`text/${code}-${L}.js`); }
      return;
    }
    if (act.token) {
      const t = uploads.take(act.token, key === "pdf" ? "pdf" : "word");
      const rel = `${dir}/${ed(code, L, key === "pdf" ? "pdf" : path.extname(t.name).toLowerCase() === ".doc" ? "doc" : "docx")}`;
      await toTrash(cur[key]);
      if (cur[key] && cur[key] !== rel) { /* extension changed: old one already trashed */ }
      moves.push([t.path, path.join(SITE, rel)]); used.push(act.token);
      cur[key] = rel; if (size) cur[size] = t.size;
    }
  };
  await file("pdf", "pdf", "size");
  await file("docx", "docx", "dsize");

  if (spec?.pdf?.token) {
    const n = Math.max(1, num(spec.pageCount, 20000));
    cur.pages = n;
    cur.chapters = Array.isArray(spec.chapters) ? spec.chapters.slice(0, 400).map((c) => [clean(c[0], 300), num(c[1], n) || 1, (c[2] || []).slice(0, 400).map((x) => [clean(x[0], 300), num(x[1], n) || 1])]) : [];
    const cover = jpegFromDataUrl(spec.cover);
    if (cover) { cur.cover = `${coverDir}/${ed(code, L, "jpg")}`; await writeAtomic(path.join(SITE, cur.cover), cover); }
    // search text, in the format of text/<CODE>-<lang>.js
    let pages = (Array.isArray(spec.pages) ? spec.pages : []).slice(0, n).map(collapse);
    if (L === "ar") {
      const docx = spec.docx?.token ? uploads.take(spec.docx.token, "word").path : cur.docx ? path.join(SITE, cur.docx) : null;
      const V = docx && !String(docx).endsWith(".doc") ? await arfix.vocab(docx) : new Set();
      pages = pages.map((p) => arfix.fix(p, V));
    }
    await writeAtomic(path.join(SITE, "text", `${code}-${L}.js`),
      `window.PTXT=window.PTXT||{};PTXT[${JSON.stringify(`${code}-${L}`)}]=${dumps(pages)};\n`);
  }
  // a cover chosen by hand replaces the one taken from the PDF (needs a PDF, new or already there)
  const custom = jpegFromDataUrl(spec?.customCover);
  if (custom && (cur.pdf || spec?.pdf?.token)) { cur.cover = `${coverDir}/${ed(code, L, "jpg")}`; await writeAtomic(path.join(SITE, cur.cover), custom); }
  for (const [from, to] of moves) await moveFile(from, to);
  used.forEach(uploads.release);
  if (!withWord) { delete cur.docx; delete cur.dsize; }
  if (!cur.pdf && !cur.docx) { if (rec.f) delete rec.f[L]; return; }
  if (cur.docx && !cur.pdf) throw new AppError(400, "need_pdf");
  const order = ["pdf", "docx", "cover", "pages", "size", "dsize", "chapters"];
  const ordered = {}; for (const k of order) if (k in cur) ordered[k] = cur[k];
  rec.f = rec.f || {}; rec.f[L] = Object.assign(ordered, cur);
}
const ORDER = ["code", "ar", "en", "ax", "sum", "status", "rev", "date", "tables", "figs", "refs", "inc", "pc", "kind", "f", "apx", "files"];
/** Keys in the same order the generator writes them, so version-control diffs stay small. */
function ordered(rec) { const o = {}; for (const k of ORDER) if (k in rec) o[k] = rec[k]; return Object.assign(o, rec); }

// ---------- shared validation ----------
function common(body, { isNew, existing }) {
  const code = String(body.code || existing?.code || "").trim().toUpperCase();
  if (!CODE_RE.test(code)) throw new AppError(400, "bad_code");
  const ar = clean(body.ar, 200), en = clean(body.en, 200);
  if (!ar || !en) throw new AppError(400, "need_titles");
  const sum = { ar: clean(body.sum?.ar, 3000), en: clean(body.sum?.en, 3000) };
  if (!sum.ar && !sum.en) throw new AppError(400, "need_description");
  const date = String(body.date || "");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError(400, "bad_date");
  return { code, ar, en, sum, rev: clean(body.rev, 20) || "—", date, status: ["prep", "ok"].includes(body.status) ? body.status : "rd" };
}
async function ensureFree(code, other) {
  if (other.some((x) => x.code === code)) throw new AppError(409, "code_exists");
}

// ---------- manuals ----------

// ---------- appendices of a manual: Excel workbook (+ optional PDF and Word copies) ----------
const APX_ID = /^[A-Za-z0-9-]{1,12}$/;
/** `list` is the final list of appendices: each { id, ar, en, xlsm|pdf|docx: { path } (keep) | { token } (new file) | absent (none) }. */
async function applyAppendices(rec, list) {
  const code = rec.code, have = rec.apx || [], out = [], moves = [], trash = [], seen = new Set();
  const KEYS = [["xlsm", "sheet"], ["pdf", "pdf"], ["docx", "word"]];
  for (const it of list.slice(0, 30)) {
    const id = String(it.id || "").trim();
    if (!APX_ID.test(id) || seen.has(id.toUpperCase())) throw new AppError(400, "bad_appendix");
    seen.add(id.toUpperCase());
    const old = have.find((x) => x.id === id) || {};
    const next = { id, ar: clean(it.ar, 200), en: clean(it.en, 200) };
    if (!next.ar || !next.en) throw new AppError(400, "bad_appendix");
    for (const [key, kind] of KEYS) {
      const act = it[key];
      if (act?.token) {
        const t = uploads.take(act.token, kind), rel = `docs/appendices/${code}-${id}${path.extname(t.name).toLowerCase()}`;
        moves.push({ from: t.path, rel, tok: act.token });
        next[key] = { path: rel, size: t.size };
        if (old[key] && old[key].path !== rel) trash.push(old[key].path);
      } else if (act?.path && old[key]?.path === act.path) next[key] = old[key];
      else if (old[key]) trash.push(old[key].path);
    }
    if (!next.xlsm) throw new AppError(400, "need_file");
    out.push(next);
  }
  for (const o of have) if (!seen.has(o.id.toUpperCase())) for (const [key] of KEYS) if (o[key]) trash.push(o[key].path);
  for (const rel of trash) await toTrash(rel);
  for (const m of moves) {
    if (await exists(path.join(SITE, m.rel))) await toTrash(m.rel);
    await moveFile(m.from, path.join(SITE, m.rel)); uploads.release(m.tok);
  }
  if (out.length) rec.apx = out; else delete rec.apx;
}

export function saveManual(body) {
  return withLock(async () => {
    const m = await readManuals(), drawings = await readDrawings();
    const code = String(body.code || "").trim().toUpperCase();
    let rec = m.docs.find((d) => d.code === code);
    const isNew = !rec;
    if (isNew) await ensureFree(code, drawings);
    const c = common(body, { isNew, existing: rec });
    if (!AXES.includes(body.ax)) throw new AppError(400, "bad_axis");
    rec = rec || { code: c.code, f: {} };
    Object.assign(rec, { ar: c.ar, en: c.en, ax: body.ax, sum: c.sum, status: c.status, rev: c.rev, date: c.date });
    if (body.tables !== undefined) rec.tables = num(body.tables);
    if (body.figs !== undefined) rec.figs = num(body.figs);
    if (body.inc !== undefined) rec.inc = num(body.inc);
    if (body.refs && typeof body.refs === "object") {
      rec.refs = {};
      for (const [k, v] of Object.entries(body.refs).slice(0, 40)) if (CODE_RE.test(k) && num(v) > 0) rec.refs[k] = num(v);
    } else rec.refs = rec.refs || {};
    for (const L of LANGS) if (body.editions?.[L]) await applyEdition(rec, L, body.editions[L], { dir: "docs", coverDir: "assets/covers", withWord: true });
    if (Array.isArray(body.apx)) await applyAppendices(rec, body.apx);
    if (!rec.f) rec.f = {};
    if (c.status !== "prep" && !rec.f.ar && !rec.f.en) throw new AppError(400, "need_file");
    if (isNew) m.docs.push(ordered(rec)); else m.docs[m.docs.indexOf(m.docs.find((d) => d.code === code))] = ordered(rec);
    await saveManuals(m);
    return { manual: ordered(rec) };
  });
}
export function removeManual(codeIn) {
  return withLock(async () => {
    const m = await readManuals(), code = String(codeIn).toUpperCase();
    const i = m.docs.findIndex((d) => d.code === code);
    if (i < 0) throw new AppError(404, "not_found");
    const rec = m.docs[i];
    for (const L of LANGS) {
      const f = rec.f?.[L] || {};
      for (const k of ["pdf", "docx", "cover"]) await toTrash(f[k]);
      await toTrash(`text/${code}-${L}.js`);
    }
    for (const x of rec.apx || []) for (const k of ["xlsm", "pdf", "docx"]) await toTrash(x[k]?.path);
    m.docs.splice(i, 1);
    await saveManuals(m);
    return { ok: true };
  });
}

// ---------- drawings ----------
const safeName = (n) => path.basename(String(n)).replace(/[^\p{L}\p{N} ._()-]/gu, "_").replace(/^\.+/, "").slice(0, 120) || "file";
export function saveDrawing(body) {
  return withLock(async () => {
    const m = await readManuals(), drawings = await readDrawings();
    const code = String(body.code || "").trim().toUpperCase();
    let rec = drawings.find((d) => d.code === code);
    const isNew = !rec;
    if (isNew) await ensureFree(code, m.docs);
    const c = common(body, { isNew, existing: rec });
    rec = rec || { code: c.code, f: {} };
    Object.assign(rec, { ar: c.ar, en: c.en, ax: "drawings", sum: c.sum, status: c.status === "prep" ? "rd" : c.status, rev: c.rev, date: c.date, kind: "dwg", refs: {} });
    for (const L of LANGS) if (body.editions?.[L]) await applyEdition(rec, L, body.editions[L], { dir: "drawings", coverDir: "drawings/covers", withWord: false });
    // original files (DWG, DXF, XLSX, ZIP ...): the final list arrives; anything not listed is removed
    if (Array.isArray(body.files)) {
      const keep = [], have = rec.files || [];
      const staged = [];
      for (const it of body.files.slice(0, 40)) {
        if (it.path) { const f = have.find((x) => x.path === it.path); if (f) keep.push(f); }
        else if (it.token) {
          const t = uploads.take(it.token, "other");
          let name = safeName(t.name), rel = `drawings/${code}/${name}`, k = 1;
          while (keep.concat(staged).some((x) => x.path === rel) || (await exists(path.join(SITE, rel)) && !have.some((x) => x.path === rel))) { name = safeName(t.name).replace(/(\.[^.]*)?$/, ` (${++k})$1`); rel = `drawings/${code}/${name}`; }
          staged.push({ name, path: rel, size: t.size, _from: t.path, _tok: it.token });
        }
      }
      for (const f of have) if (!keep.some((x) => x.path === f.path)) await toTrash(f.path);
      for (const s of staged) {
        if (await exists(path.join(SITE, s.path))) await toTrash(s.path);
        await moveFile(s._from, path.join(SITE, s.path)); uploads.release(s._tok);
        keep.push({ name: s.name, path: s.path, size: s.size });
      }
      rec.files = keep;
    }
    if (!rec.files) rec.files = [];
    if (!rec.f?.ar && !rec.f?.en && !rec.files.length) throw new AppError(400, "need_file");
    if (isNew) drawings.push(ordered(rec)); else drawings[drawings.findIndex((d) => d.code === code)] = ordered(rec);
    await saveDrawings(drawings);
    return { drawing: ordered(rec) };
  });
}
export function removeDrawing(codeIn) {
  return withLock(async () => {
    const drawings = await readDrawings(), code = String(codeIn).toUpperCase();
    const i = drawings.findIndex((d) => d.code === code);
    if (i < 0) throw new AppError(404, "not_found");
    const rec = drawings[i];
    for (const L of LANGS) { const f = rec.f?.[L] || {}; for (const k of ["pdf", "cover"]) await toTrash(f[k]); await toTrash(`text/${code}-${L}.js`); }
    for (const f of rec.files || []) await toTrash(f.path);
    drawings.splice(i, 1);
    await saveDrawings(drawings);
    return { ok: true };
  });
}

// ---------- glossary (inside data.js) and update log (js/updates.js) ----------
const codesOk = async (codes, m, drawings) => {
  const known = new Set(m.docs.map((d) => d.code).concat(drawings.map((d) => d.code)));
  const out = [...new Set((Array.isArray(codes) ? codes : []).map((c) => String(c).toUpperCase()))];
  if (out.some((c) => !known.has(c))) throw new AppError(400, "bad_codes");
  return out;
};
/** `was` guards against editing a stale row: the entry at idx must still be the one the admin saw. */
const checkWas = (list, idx, was, keys) => {
  const it = list[idx];
  if (!it || keys.some((k) => it[k] !== was?.[k])) throw new AppError(409, "stale");
  return it;
};

export function saveTerm(body) {
  return withLock(async () => {
    const m = await readManuals(), gl = parseGlossary(m.tail), drawings = await readDrawings();
    const a = clean(body.a, 80), en = clean(body.en, 300), ar = clean(body.ar, 300);
    if (!a || !en || !ar) throw new AppError(400, "need_term");
    const src = await codesOk(body.src, m, drawings);
    if (body.idx !== undefined && body.idx !== null) { checkWas(gl, Number(body.idx), body.was, ["a", "en"]); gl.splice(Number(body.idx), 1); }
    if (gl.some((x) => x.a === a && x.en === en)) throw new AppError(409, "term_exists");
    // keep the list alphabetical by abbreviation, like the delivered glossary
    let at = gl.findIndex((x) => x.a.toLowerCase() > a.toLowerCase()); if (at < 0) at = gl.length;
    gl.splice(at, 0, { a, en, ar, src });
    m.tail = glossaryTail(gl);
    await saveManuals(m);
    return { ok: true };
  });
}
export function removeTerm(body) {
  return withLock(async () => {
    const m = await readManuals(), gl = parseGlossary(m.tail);
    checkWas(gl, Number(body.idx), body.was, ["a", "en"]);
    gl.splice(Number(body.idx), 1);
    m.tail = glossaryTail(gl);
    await saveManuals(m);
    return { ok: true };
  });
}
export function saveUpdate(body) {
  return withLock(async () => {
    const m = await readManuals(), drawings = await readDrawings(), list = await readUpdates();
    const d = String(body.d || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new AppError(400, "bad_date");
    const ar = clean(body.ar, 600), en = clean(body.en, 600);
    if (!ar || !en) throw new AppError(400, "need_update_text");
    const c = await codesOk(body.c, m, drawings);
    if (body.idx !== undefined && body.idx !== null) { checkWas(list, Number(body.idx), body.was, ["d", "en"]); list.splice(Number(body.idx), 1); }
    list.push({ d, ar, en, c });
    list.sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : 0));   // newest first (stable for equal dates)
    await saveUpdates(list);
    return { ok: true };
  });
}
export function removeUpdate(body) {
  return withLock(async () => {
    const list = await readUpdates();
    checkWas(list, Number(body.idx), body.was, ["d", "en"]);
    list.splice(Number(body.idx), 1);
    await saveUpdates(list);
    return { ok: true };
  });
}

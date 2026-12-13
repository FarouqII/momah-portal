/*
 * The portal's forms (guideline feedback, contact message, update subscription) are stored here and shown
 * on the admin page, in their own inbox, separate from anything else. Nothing is emailed.
 *   POST /api/forms            public: { type, ...fields }
 *   GET/PATCH/DELETE ...       admin only (checked by server.mjs)
 */
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { DATA, AppError } from "./config.mjs";
import * as settings from "./settings.mjs";

const FILE = path.join(DATA, "submissions.json");
const TYPES = ["feedback", "contact"]; // subscriptions are not collected: nothing here can send email
const CODE_RE = /^[A-Z][A-Z0-9]{1,7}-\d{1,3}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (s, max) => (typeof s === "string" ? s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
const one = (s, max) => clean(s, max).replace(/\s+/g, " ");

let chain = Promise.resolve();
const withLock = (fn) => { const run = chain.then(fn, fn); chain = run.catch(() => {}); return run; };

async function read() { try { return JSON.parse(await fsp.readFile(FILE, "utf8")); } catch (e) { if (e.code === "ENOENT") return []; throw e; } }
async function write(list) {
  await fsp.mkdir(DATA, { recursive: true });
  const tmp = `${FILE}.tmp-${crypto.randomBytes(4).toString("hex")}`;
  await fsp.writeFile(tmp, JSON.stringify(list, null, 1), { mode: 0o600 });
  await fsp.rename(tmp, FILE);
}

// simple per-IP limit: 10 submissions an hour
const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (arr.length >= 10) { hits.set(ip, arr); return true; }
  arr.push(now); hits.set(ip, arr); return false;
}

export async function submit(body, ip) {
  if (body && body.website) return { ok: true, ref: "—" };               // hidden field: only bots fill it
  if (limited(ip)) throw new AppError(429, "too_many");
  const type = String(body?.type || "");
  if (!TYPES.includes(type)) throw new AppError(400, "invalid");
  const cfg = await settings.get();
  if (type === "contact" && !cfg.contact) throw new AppError(403, "closed");
  if (type === "feedback" && (!cfg.feedback || cfg.off.includes(String(body.doc || "").toUpperCase()))) throw new AppError(403, "closed");
  const item = { type, status: "new", at: new Date().toISOString(), lang: body.lang === "en" ? "en" : "ar" };
  if (type === "subscribe") {
    item.email = one(body.email, 200);
    if (!EMAIL_RE.test(item.email)) throw new AppError(400, "invalid");
    item.codes = (Array.isArray(body.codes) ? body.codes : []).filter((c) => CODE_RE.test(String(c))).slice(0, 60);
  } else {
    item.name = one(body.name, 100); item.email = one(body.email, 200); item.text = clean(body.text, 3000);
    if (!item.name || !EMAIL_RE.test(item.email) || item.text.length < 20) throw new AppError(400, "invalid");
    if (type === "feedback") {
      item.org = one(body.org, 120); if (!item.org) throw new AppError(400, "invalid");
      const code = String(body.doc || "").toUpperCase();
      if (!CODE_RE.test(code)) throw new AppError(400, "invalid");
      item.doc = code; item.kind = one(body.kind, 80); item.chapter = one(body.chapter, 300);
      item.page = Number.isFinite(Number(body.page)) && Number(body.page) > 0 ? Math.round(Number(body.page)) : null;
    }
  }
  return withLock(async () => {
    const list = await read();
    if (type === "subscribe") {
      const same = list.find((x) => x.type === "subscribe" && x.email.toLowerCase() === item.email.toLowerCase());
      if (same) { same.codes = item.codes; same.at = item.at; same.status = "new"; await write(list); return { ok: true, ref: same.ref }; }
    }
    const prefix = type === "feedback" ? item.doc : type === "contact" ? "SUP" : "SUB";
    let ref; do ref = `${prefix}-${new Date().getFullYear()}-${crypto.randomInt(10000, 100000)}`; while (list.some((x) => x.ref === ref));
    item.ref = ref;
    item.id = crypto.randomBytes(6).toString("hex");
    list.push(item);
    await write(list);
    return { ok: true, ref };
  });
}

const csvCell = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? `"${(/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g, '""')}"` : s; };

export async function handleAdmin({ route, method, query, body }) {
  if (route === "forms" && method === "GET") {
    const list = await read();
    const type = query.get("type");
    const out = (TYPES.includes(type) ? list.filter((x) => x.type === type) : list).slice().reverse();
    return { body: { items: out, counts: Object.fromEntries(TYPES.map((t) => [t, list.filter((x) => x.type === t && x.status === "new").length])) } };
  }
  if (route === "forms/export" && method === "GET") {
    const list = await read();
    const cols = ["ref", "type", "at", "status", "name", "org", "email", "doc", "kind", "chapter", "page", "text", "codes"];
    const rows = [cols.join(",")].concat(list.map((x) => cols.map((c) => csvCell(Array.isArray(x[c]) ? x[c].join(" ") : x[c])).join(",")));
    return { raw: "﻿" + rows.join("\r\n") + "\r\n", headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="portal-forms.csv"' } };
  }
  const m = route.match(/^forms\/([a-f0-9]{12})$/);
  if (m && method === "PATCH") return withLock(async () => {
    const list = await read(), it = list.find((x) => x.id === m[1]);
    if (!it) throw new AppError(404, "not_found");
    if (body.status) it.status = body.status === "done" ? "done" : "new";
    await write(list); return { body: { ok: true } };
  });
  if (m && method === "DELETE") return withLock(async () => {
    const list = await read(), i = list.findIndex((x) => x.id === m[1]);
    if (i < 0) throw new AppError(404, "not_found");
    list.splice(i, 1); await write(list); return { body: { ok: true } };
  });
  return null;
}

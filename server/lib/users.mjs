/*
 * Admin accounts. One OWNER (full rights, manages the others) and any number of ADMIN users whose rights
 * the owner ticks per area. Stored in server/data/users.json (passwords as salted scrypt hashes).
 * The owner can always be replaced from the server: node server/server.mjs --reset-owner
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { DATA, AppError } from "./config.mjs";

const FILE = path.join(DATA, "users.json");
const LEGACY = path.join(DATA, "admin.json");   // single-password file of the earlier version
export const AREAS = ["manuals", "drawings", "glossary", "updates", "forms"];
export const LEVELS = ["view", "edit", "delete"];
const USER_RE = /^[a-z0-9._-]{3,32}$/;

const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? no(e) : ok(k))));
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const DUMMY = crypto.randomBytes(16);
async function mkCred(pw) { const salt = crypto.randomBytes(16); return { salt: salt.toString("hex"), hash: (await scrypt(pw, salt)).toString("hex") }; }
async function verify(u, pw) {
  const h = await scrypt(pw, Buffer.from(u.salt, "hex")), b = Buffer.from(u.hash, "hex");
  return h.length === b.length && crypto.timingSafeEqual(h, b);
}

let db = null, loaded = false, chain = Promise.resolve();
const lock = (fn) => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
async function ensureLoaded() {
  if (loaded) return;
  try { db = JSON.parse(await fs.readFile(FILE, "utf8")); } catch { db = null; }
  loaded = true;
}
async function save() {
  await fs.mkdir(DATA, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 1), { mode: 0o600 });
  await fs.rename(tmp, FILE);
}
const newId = () => crypto.randomBytes(6).toString("hex");
const now = () => new Date().toISOString();
const checkPw = (pw) => { if (typeof pw !== "string" || pw.length < 8 || pw.length > 200) throw new AppError(400, "weak_password"); };

export function sanitizePerms(p) {
  const out = {};
  for (const a of AREAS) {
    const have = new Set((Array.isArray(p?.[a]) ? p[a] : []).filter((l) => LEVELS.includes(l)));
    if (have.has("edit") || have.has("delete")) have.add("view");
    out[a] = LEVELS.filter((l) => have.has(l));
  }
  return out;
}
const ALL = () => Object.fromEntries(AREAS.map((a) => [a, [...LEVELS]]));
export function perms(u) { return u.role === "owner" ? ALL() : sanitizePerms(u.perms); }
export function can(u, area, level) { return Boolean(u && !u.disabled && perms(u)[area]?.includes(level)); }
export function pub(u) {
  return { id: u.id, username: u.username, name: u.name || "", role: u.role, perms: perms(u), disabled: Boolean(u.disabled), mustChange: Boolean(u.mustChange), created: u.created, lastLogin: u.lastLogin || null, envManaged: u.role === "owner" && Boolean(process.env.ADMIN_PASSWORD) };
}
export function getById(id) { return db?.users.find((u) => u.id === id) || null; }

/** First start: keeps the old single password (admin.json) as the owner's, or makes a random one. Returns it only if generated. */
export async function init() {
  await ensureLoaded();
  if (db) return null;
  let cred, pw = null;
  try { const l = JSON.parse(await fs.readFile(LEGACY, "utf8")); if (l.salt && l.hash) cred = { salt: l.salt, hash: l.hash }; } catch { /* none */ }
  if (!cred) {
    const start = process.env.ADMIN_PASSWORD || (pw = crypto.randomBytes(9).toString("base64url"));
    cred = await mkCred(start);
  }
  db = { users: [{ id: newId(), username: "admin", name: "", role: "owner", perms: {}, disabled: false, mustChange: false, created: now(), ...cred }] };
  await save();
  return pw;
}

export async function login(username, pw) {
  await ensureLoaded();
  if (typeof pw !== "string" || !pw || pw.length > 200) return null;
  const u = db?.users.find((x) => x.username === String(username || "").trim().toLowerCase());
  if (!u) { await scrypt(pw, DUMMY); return null; }
  const ok = u.role === "owner" && process.env.ADMIN_PASSWORD ? crypto.timingSafeEqual(sha(pw), sha(process.env.ADMIN_PASSWORD)) : await verify(u, pw);
  if (!ok || u.disabled) return null;
  return lock(async () => { u.lastLogin = now(); await save(); return u; });
}

export const list = () => db.users.map(pub);

export function createUser({ username, name, password, perms: p }) {
  return lock(async () => {
    username = String(username || "").trim().toLowerCase();
    if (!USER_RE.test(username)) throw new AppError(400, "bad_username");
    if (db.users.some((u) => u.username === username)) throw new AppError(409, "username_taken");
    checkPw(password);
    const u = { id: newId(), username, name: String(name || "").trim().slice(0, 80), role: "admin", perms: sanitizePerms(p), disabled: false, mustChange: true, created: now(), ...(await mkCred(password)) };
    db.users.push(u); await save(); return pub(u);
  });
}
export function updateUser(id, patch) {
  return lock(async () => {
    const u = getById(id);
    if (!u) throw new AppError(404, "not_found");
    if (u.role === "owner") throw new AppError(403, "owner_locked");
    if (typeof patch.name === "string") u.name = patch.name.trim().slice(0, 80);
    if (patch.perms) u.perms = sanitizePerms(patch.perms);
    if (typeof patch.disabled === "boolean") u.disabled = patch.disabled;
    await save(); return pub(u);
  });
}
export function resetPassword(id, pw) {
  return lock(async () => {
    const u = getById(id);
    if (!u) throw new AppError(404, "not_found");
    if (u.role === "owner") throw new AppError(403, "owner_locked");
    checkPw(pw); Object.assign(u, await mkCred(pw)); u.mustChange = true; await save();
  });
}
export function removeUser(id) {
  return lock(async () => {
    const i = db.users.findIndex((u) => u.id === id);
    if (i < 0) throw new AppError(404, "not_found");
    if (db.users[i].role === "owner") throw new AppError(403, "owner_locked");
    db.users.splice(i, 1); await save();
  });
}
export function changeOwn(u, current, pw) {
  return lock(async () => {
    if (u.role === "owner" && process.env.ADMIN_PASSWORD) throw new AppError(400, "env_managed");
    if (!(await verify(u, String(current || "")))) throw new AppError(401, "bad_current");
    checkPw(pw);
    if (pw === current) throw new AppError(400, "same_password");
    Object.assign(u, await mkCred(pw)); u.mustChange = false; await save();
  });
}

/** Server-side recovery: makes `username` the owner with a new password. The previous owner is disabled and demoted. */
export function resetOwner(username, pw) {
  return lock(async () => {
    await ensureLoaded();
    username = String(username || "").trim().toLowerCase();
    if (!USER_RE.test(username)) throw new AppError(400, "bad_username");
    checkPw(pw);
    if (!db) db = { users: [] };
    let target = db.users.find((u) => u.username === username);
    for (const o of db.users) if (o.role === "owner" && o !== target) { o.role = "admin"; o.disabled = true; o.perms = sanitizePerms({}); }
    if (!target) { target = { id: newId(), username, name: "", created: now() }; db.users.push(target); }
    Object.assign(target, { role: "owner", perms: {}, disabled: false, mustChange: false }, await mkCred(pw));
    await save(); return pub(target);
  });
}

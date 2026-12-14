import crypto from "node:crypto";
import * as users from "./users.mjs";

const SESSION_MS = 8 * 60 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

/** On first start creates the owner account ("admin") and returns its random password to print once, or null. */
export const ensurePassword = () => users.init();

// ---- sessions (in memory: a restart signs everyone out) ----
const sessions = new Map();   // token -> { uid, exp }
export function newSession(uid) {
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { uid, exp: Date.now() + SESSION_MS });
  return token;
}
/** The signed-in user (read live, so disabling or changing rights takes effect at once), or null. */
export function current(token) {
  const s = token && sessions.get(token);
  if (!s) return null;
  const u = users.getById(s.uid);
  if (s.exp < Date.now() || !u || u.disabled) { sessions.delete(token); return null; }
  return u;
}
export function endSession(token) { sessions.delete(token); }
export function endUserSessions(uid, keep) { for (const [t, s] of sessions) if (s.uid === uid && t !== keep) sessions.delete(t); }
export const SESSION_SECONDS = SESSION_MS / 1000;

// ---- login attempt limiting, per IP and per username ----
const fails = new Map();
export function tooManyAttempts(key) {
  const f = fails.get(key);
  if (!f) return false;
  if (Date.now() - f.first > WINDOW_MS) { fails.delete(key); return false; }
  return f.count >= MAX_FAILS;
}
export function recordFail(key) {
  const f = fails.get(key);
  if (!f || Date.now() - f.first > WINDOW_MS) fails.set(key, { count: 1, first: Date.now() });
  else f.count++;
}
export function clearFails(key) { fails.delete(key); }

/*
 * Portal server: serves the static site, the admin page (/admin/) and a small JSON API.
 * Uses only Node's built-in modules - nothing to install.
 *
 *   node server/server.mjs                 start (default http://localhost:8080)
 *   node server/server.mjs --set-password  choose a new password for the owner account
 *   node server/server.mjs --reset-owner   replace the owner (left the company / lost access)
 *
 * Settings (environment variables): PORT, HOST, MAX_UPLOAD_MB, TRUST_PROXY=1, ADMIN_PASSWORD
 */
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { SITE, ADMIN_DIR, PORT, HOST, TRUST_PROXY, AppError } from "./lib/config.mjs";
import * as auth from "./lib/auth.mjs";
import * as users from "./lib/users.mjs";
import * as audit from "./lib/audit.mjs";
import * as catalog from "./lib/catalog.mjs";
import * as uploads from "./lib/uploads.mjs";
import * as forms from "./lib/forms.mjs";
import * as settings from "./lib/settings.mjs";
import { seed } from "./lib/volume.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".doc": "application/msword",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsm": "application/vnd.ms-excel.sheet.macroEnabled.12", ".xls": "application/vnd.ms-excel",
  ".ftl": "text/plain; charset=utf-8", ".properties": "text/plain; charset=utf-8", ".bcmap": "application/octet-stream",
  ".wasm": "application/wasm", ".txt": "text/plain; charset=utf-8"
};

// ---------- small helpers ----------
const SECURITY = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "X-Frame-Options": "SAMEORIGIN" };

function json(res, status, obj, headers = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { ...SECURITY, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(body);
}
function clientIp(req) {
  if (TRUST_PROXY && req.headers["x-forwarded-for"]) return String(req.headers["x-forwarded-for"]).split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
}
function isHttps(req) {
  return Boolean(req.socket.encrypted) || (TRUST_PROXY && req.headers["x-forwarded-proto"] === "https");
}
function cookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
async function readJson(req, limit) {
  const chunks = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new AppError(413, "too_large");
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { throw new AppError(400, "invalid"); }
}
function sessionCookie(req, token, seconds) {
  return `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${seconds}${isHttps(req) ? "; Secure" : ""}`;
}

// ---------- API ----------
async function handleApi(req, res, url) {
  const route = url.pathname.slice("/api/".length).replace(/\/+$/, "");
  const method = req.method;

  // Browsers cannot add this header on a cross-site request, which blocks CSRF.
  if (method !== "GET" && req.headers["x-admin"] !== "1" && req.headers["x-portal"] !== "1") throw new AppError(403, "forbidden");

  const sid = cookies(req).sid;
  const ip = clientIp(req);

  if (route === "session" && method === "GET") {
    const u = auth.current(sid);
    return json(res, 200, u ? { authenticated: true, user: users.pub(u) } : { authenticated: false });
  }
  if (route === "login" && method === "POST") {
    const body = await readJson(req, 10_000);
    const name = String(body.username || "admin").trim().toLowerCase();
    if (auth.tooManyAttempts(ip) || auth.tooManyAttempts("u:" + name)) throw new AppError(429, "too_many");
    const u = await users.login(name, body.password);
    if (!u) { auth.recordFail(ip); auth.recordFail("u:" + name); audit.log(name, "login.failed", "", ip); throw new AppError(401, "bad_login"); }
    auth.clearFails(ip); auth.clearFails("u:" + name);
    audit.log(u.username, "login", "", ip);
    return json(res, 200, { ok: true, user: users.pub(u) }, { "Set-Cookie": sessionCookie(req, auth.newSession(u.id), auth.SESSION_SECONDS) });
  }
  if (route === "logout" && method === "POST") {
    const u = auth.current(sid);
    if (u) audit.log(u.username, "logout", "", ip);
    auth.endSession(sid);
    return json(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(req, "", 0) });
  }

  // Public: lets the site know the forms are connected, and receives them.
  if (route === "ping" && method === "GET") return json(res, 200, { forms: true, cfg: await settings.get() });
  if (route === "forms" && method === "POST") return json(res, 200, await forms.submit(await readJson(req, 60_000), ip));

  // Everything below needs a signed-in admin user.
  const me = auth.current(sid);
  if (!me) throw new AppError(401, "unauthorized");
  const need = (area, level) => { if (!users.can(me, area, level)) throw new AppError(403, "no_permission"); };
  const needAny = (level) => { if (!users.AREAS.some((a) => users.can(me, a, level))) throw new AppError(403, "no_permission"); };
  const owner = () => { if (me.role !== "owner") throw new AppError(403, "no_permission"); };
  const who = me.username;

  if (route === "account/password" && method === "POST") {
    const body = await readJson(req, 10_000);
    await users.changeOwn(me, body.current, body.password);
    auth.endUserSessions(me.id, sid);
    audit.log(who, "account.password", "", ip);
    return json(res, 200, { ok: true, user: users.pub(me) });
  }
  // A user whose password was set by the owner must choose their own before doing anything else.
  if (me.mustChange) throw new AppError(403, "must_change");

  if (route === "settings" && method === "GET") return json(res, 200, await settings.get());
  if (route === "settings" && method === "POST") { need("forms", "edit"); const r = await settings.save(await readJson(req, 20_000)); audit.log(who, "settings.save", "", ip); return json(res, 200, r); }
  if (route === "data" && method === "GET") {
    const d = await catalog.list();
    return json(res, 200, Object.fromEntries(Object.entries(d).map(([k, v]) => [k, users.can(me, k, "view") ? v : []])));
  }

  if (route === "upload" && method === "PUT") {
    if (!users.can(me, "manuals", "edit") && !users.can(me, "drawings", "edit")) throw new AppError(403, "no_permission");
    const result = await uploads.receive(req, String(url.searchParams.get("kind")), String(url.searchParams.get("name") || ""));
    return json(res, 200, result);
  }
  const BIG = 80 * 1024 * 1024;   // page text of a long manual + cover image
  if (route === "manual" && method === "POST") { need("manuals", "edit"); const b = await readJson(req, BIG); const r = await catalog.saveManual(b); audit.log(who, "manual.save", b.code, ip); return json(res, 200, r); }
  if (route === "drawing" && method === "POST") { need("drawings", "edit"); const b = await readJson(req, BIG); const r = await catalog.saveDrawing(b); audit.log(who, "drawing.save", b.code, ip); return json(res, 200, r); }
  const m = route.match(/^(manual|drawing)\/([A-Za-z0-9-]+)$/);
  if (m && method === "DELETE") {
    need(m[1] === "manual" ? "manuals" : "drawings", "delete");
    const r = await (m[1] === "manual" ? catalog.removeManual(m[2]) : catalog.removeDrawing(m[2]));
    audit.log(who, m[1] + ".delete", m[2], ip); return json(res, 200, r);
  }

  // Glossary terms and update log
  if (route === "glossary" && method === "POST") { need("glossary", "edit"); const b = await readJson(req, 100_000); const r = await catalog.saveTerm(b); audit.log(who, "glossary.save", b.a || b.abbr || "", ip); return json(res, 200, r); }
  if (route === "glossary/remove" && method === "POST") { need("glossary", "delete"); const b = await readJson(req, 100_000); const r = await catalog.removeTerm(b); audit.log(who, "glossary.delete", b.a || b.abbr || "", ip); return json(res, 200, r); }
  if (route === "updates" && method === "POST") { need("updates", "edit"); const b = await readJson(req, 100_000); const r = await catalog.saveUpdate(b); audit.log(who, "updates.save", b.date || "", ip); return json(res, 200, r); }
  if (route === "updates/remove" && method === "POST") { need("updates", "delete"); const b = await readJson(req, 100_000); const r = await catalog.removeUpdate(b); audit.log(who, "updates.delete", b.date || "", ip); return json(res, 200, r); }

  // Forms inbox
  if (route.startsWith("forms")) {
    need("forms", method === "PATCH" ? "edit" : method === "DELETE" ? "delete" : "view");
    const f = await forms.handleAdmin({ route, method, query: url.searchParams, body: method === "PATCH" ? await readJson(req, 10_000) : null });
    if (f) {
      if (method !== "GET") audit.log(who, "forms." + method.toLowerCase(), route.slice(6), ip);
      if (f.raw !== undefined) { res.writeHead(200, { ...SECURITY, "Cache-Control": "no-store", ...f.headers }); return res.end(f.raw); }
      return json(res, 200, f.body);
    }
  }

  // Admin users and the activity log: owner only
  if (route === "users" && method === "GET") { owner(); return json(res, 200, { users: users.list() }); }
  if (route === "users" && method === "POST") {
    owner(); const b = await readJson(req, 20_000);
    const u = await users.createUser(b); audit.log(who, "user.create", u.username, ip); return json(res, 200, u);
  }
  const um = route.match(/^users\/([a-f0-9]{12})(\/password)?$/);
  if (um && method === "PATCH") {
    owner(); const b = await readJson(req, 20_000);
    const u = await users.updateUser(um[1], b);
    if (u.disabled || b.perms) auth.endUserSessions(um[1]);
    audit.log(who, b.perms ? "user.permissions" : "user.update", u.username + (typeof b.disabled === "boolean" ? (b.disabled ? " (disabled)" : " (enabled)") : ""), ip);
    return json(res, 200, u);
  }
  if (um && um[2] && method === "POST") {
    owner(); const b = await readJson(req, 10_000);
    await users.resetPassword(um[1], b.password); auth.endUserSessions(um[1]);
    audit.log(who, "user.password_reset", users.getById(um[1])?.username, ip); return json(res, 200, { ok: true });
  }
  if (um && !um[2] && method === "DELETE") {
    owner(); const name = users.getById(um[1])?.username;
    await users.removeUser(um[1]); auth.endUserSessions(um[1]); audit.log(who, "user.delete", name, ip); return json(res, 200, { ok: true });
  }
  if (route === "audit" && method === "GET") { owner(); return json(res, 200, { items: await audit.recent(300) }); }

  throw new AppError(404, "not_found");
}

// ---------- static files ----------
async function serveStatic(req, res, root, relPath) {
  let rel;
  try { rel = decodeURIComponent(relPath); } catch { throw new AppError(400, "invalid"); }
  if (rel.includes("\0")) throw new AppError(400, "invalid");
  const segments = rel.split(/[\\/]+/).filter(Boolean);
  if (segments.some((s) => s.startsWith(".") || s === "..")) throw new AppError(404, "not_found");

  let file = path.join(root, ...segments);
  let st = await fsp.stat(file).catch(() => null);
  if (st?.isDirectory()) { file = path.join(file, "index.html"); st = await fsp.stat(file).catch(() => null); }
  if (!st || !st.isFile()) throw new AppError(404, "not_found");

  const ext = path.extname(file).toLowerCase();
  const headers = {
    ...SECURITY,
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Last-Modified": st.mtime.toUTCString(),
    "Cache-Control": "no-cache",   // always check for a newer copy (cheap: answers 304 if unchanged)
    "Accept-Ranges": "bytes"
  };
  const since = req.headers["if-modified-since"];
  if (since && new Date(since) >= new Date(Math.floor(st.mtimeMs / 1000) * 1000)) { res.writeHead(304, headers); return res.end(); }

  let start = 0, end = st.size - 1, status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
  if (range && (range[1] || range[2])) {
    if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
    else { start = Math.max(0, st.size - Number(range[2])); }
    if (start > end || start >= st.size) { res.writeHead(416, { ...headers, "Content-Range": `bytes */${st.size}` }); return res.end(); }
    status = 206;
    headers["Content-Range"] = `bytes ${start}-${end}/${st.size}`;
  }
  headers["Content-Length"] = end - start + 1;
  res.writeHead(status, headers);
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file, { start, end }).on("error", () => res.destroy()).pipe(res);
}

// ---------- server ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") throw new AppError(405, "method");
    if (url.pathname === "/admin") { res.writeHead(302, { Location: "/admin/" }); return res.end(); }
    if (url.pathname.startsWith("/admin/")) return await serveStatic(req, res, ADMIN_DIR, url.pathname.slice("/admin/".length));
    return await serveStatic(req, res, SITE, url.pathname);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (e instanceof AppError) {
      if (req.url.startsWith("/api/")) return json(res, e.status, { error: e.code });
      res.writeHead(e.status, { ...SECURITY, "Content-Type": "text/plain; charset=utf-8" });
      return res.end(e.status === 404 ? "Not found" : "Error");
    }
    console.error(e);
    return json(res, 500, { error: "server" });
  }
});
server.requestTimeout = 0; // large uploads on slow networks

// ---------- command line ----------
async function askPasswords(first = "New password (at least 8 characters): ") {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
  let muted = false;
  const write = rl._writeToOutput;
  rl._writeToOutput = (str) => { if (!muted) write.call(rl, str); };   // hide what is typed
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (question, hide = true) => {
    process.stdout.write(question); muted = hide;
    const { value } = await lines.next();
    muted = false; if (hide) process.stdout.write("\n");
    return value ?? "";
  };
  return { ask, close: () => rl.close(), pair: async () => [await ask(first), await ask("Repeat the password: ")] };
}

if (process.argv.includes("--set-password") || process.argv.includes("--reset-owner")) {
  const reset = process.argv.includes("--reset-owner");
  const io = await askPasswords();
  let username = "";
  if (reset) {
    console.log("Replace the OWNER account. The current owner (if any) is disabled and demoted. Use this when the owner left or lost access.");
    username = (await io.ask("Username of the new owner (a new one, or an existing admin user to promote): ", false)).trim();
  }
  const [a, b] = await io.pair();
  io.close();
  if (a.length < 8) { console.error("Too short."); process.exit(1); }
  if (a !== b) { console.error("The two passwords do not match."); process.exit(1); }
  try {
    if (reset) {
      const u = await users.resetOwner(username, a);
      await audit.log("cli", "owner.reset", u.username);
      console.log(`Done. "${u.username}" is now the owner. Restart the server if it is running (everyone is signed out on restart).`);
    } else {
      await users.init();
      const owner = users.list().find((x) => x.role === "owner");
      await users.resetOwner(owner.username, a);
      await audit.log("cli", "owner.password", owner.username);
      console.log(`Password of the owner "${owner.username}" updated. Restart the server if it is running.`);
    }
  } catch (e) { console.error("Failed:", e.code || e.message); process.exit(1); }
  process.exit(0);
}

await uploads.cleanup();
seed();
const firstPassword = await auth.ensurePassword();
server.listen(PORT, HOST, () => {
  console.log(`\nPortal running:  http://localhost:${PORT}/`);
  console.log(`Admin page:      http://localhost:${PORT}/admin/`);
  if (firstPassword) {
    console.log("\n  First start - owner account:  admin   password:  " + firstPassword);
    console.log("  Write it down now; it is not shown again. Change it with:  npm run admin:password");
    console.log("  If the owner is ever lost, replace them with:  node server/server.mjs --reset-owner\n");
  }
  if (!TRUST_PROXY) console.log("Note: use HTTPS in production (put the portal behind your web server/proxy and set TRUST_PROXY=1).\n");
});

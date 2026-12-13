/*
 * Portal server: serves the static site, the admin page (/admin/) and a small JSON API.
 * Uses only Node's built-in modules - nothing to install.
 *
 *   node server/server.mjs                 start (default http://localhost:8080)
 *   node server/server.mjs --set-password  choose a new admin password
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
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xls": "application/vnd.ms-excel",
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

  if (route === "session" && method === "GET") {
    return json(res, 200, { authenticated: auth.validSession(cookies(req).sid) });
  }
  if (route === "login" && method === "POST") {
    const ip = clientIp(req);
    if (auth.tooManyAttempts(ip)) throw new AppError(429, "too_many");
    const body = await readJson(req, 10_000);
    if (!(await auth.checkPassword(body.password))) { auth.recordFail(ip); throw new AppError(401, "bad_login"); }
    auth.clearFails(ip);
    return json(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(req, auth.newSession(), auth.SESSION_SECONDS) });
  }
  if (route === "logout" && method === "POST") {
    auth.endSession(cookies(req).sid);
    return json(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(req, "", 0) });
  }

  // Public: lets the site know the forms are connected, and receives them.
  if (route === "ping" && method === "GET") return json(res, 200, { forms: true, cfg: await settings.get() });
  if (route === "forms" && method === "POST") return json(res, 200, await forms.submit(await readJson(req, 60_000), clientIp(req)));

  // Everything below needs a signed-in admin.
  if (!auth.validSession(cookies(req).sid)) throw new AppError(401, "unauthorized");

  if (route === "settings" && method === "GET") return json(res, 200, await settings.get());
  if (route === "settings" && method === "POST") return json(res, 200, await settings.save(await readJson(req, 20_000)));
  if (route === "data" && method === "GET") return json(res, 200, await catalog.list());

  if (route === "upload" && method === "PUT") {
    const result = await uploads.receive(req, String(url.searchParams.get("kind")), String(url.searchParams.get("name") || ""));
    return json(res, 200, result);
  }
  const BIG = 80 * 1024 * 1024;   // page text of a long manual + cover image
  if (route === "manual" && method === "POST") return json(res, 200, await catalog.saveManual(await readJson(req, BIG)));
  if (route === "drawing" && method === "POST") return json(res, 200, await catalog.saveDrawing(await readJson(req, BIG)));
  const m = route.match(/^(manual|drawing)\/([A-Za-z0-9-]+)$/);
  if (m && method === "DELETE") return json(res, 200, await (m[1] === "manual" ? catalog.removeManual(m[2]) : catalog.removeDrawing(m[2])));

  // Glossary terms and update log
  if (route === "glossary" && method === "POST") return json(res, 200, await catalog.saveTerm(await readJson(req, 100_000)));
  if (route === "glossary/remove" && method === "POST") return json(res, 200, await catalog.removeTerm(await readJson(req, 100_000)));
  if (route === "updates" && method === "POST") return json(res, 200, await catalog.saveUpdate(await readJson(req, 100_000)));
  if (route === "updates/remove" && method === "POST") return json(res, 200, await catalog.removeUpdate(await readJson(req, 100_000)));

  // Forms inbox
  const f = route.startsWith("forms") ? await forms.handleAdmin({ route, method, query: url.searchParams, body: method === "PATCH" ? await readJson(req, 10_000) : null }) : null;
  if (f) {
    if (f.raw !== undefined) { res.writeHead(200, { ...SECURITY, "Cache-Control": "no-store", ...f.headers }); return res.end(f.raw); }
    return json(res, 200, f.body);
  }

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
async function askPasswords() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
  let muted = false;
  const write = rl._writeToOutput;
  rl._writeToOutput = (str) => { if (!muted) write.call(rl, str); };   // hide what is typed
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (question) => {
    process.stdout.write(question); muted = true;
    const { value } = await lines.next();
    muted = false; process.stdout.write("\n");
    return value ?? "";
  };
  const first = await ask("New admin password (at least 8 characters): ");
  const second = await ask("Repeat the password: ");
  rl.close();
  return [first, second];
}

if (process.argv.includes("--set-password")) {
  const [a, b] = await askPasswords();
  if (a.length < 8) { console.error("Too short."); process.exit(1); }
  if (a !== b) { console.error("The two passwords do not match."); process.exit(1); }
  await auth.setPassword(a);
  console.log("Password updated. Restart the server if it is running (everyone is signed out on restart).");
  process.exit(0);
}

await uploads.cleanup();
seed();
const firstPassword = await auth.ensurePassword();
server.listen(PORT, HOST, () => {
  console.log(`\nPortal running:  http://localhost:${PORT}/`);
  console.log(`Admin page:      http://localhost:${PORT}/admin/`);
  if (firstPassword) {
    console.log("\n  First start - your admin password is:  " + firstPassword);
    console.log("  Write it down now; it is not shown again. Change it with:  npm run admin:password\n");
  }
  if (!TRUST_PROXY) console.log("Note: use HTTPS in production (put the portal behind your web server/proxy and set TRUST_PROXY=1).\n");
});

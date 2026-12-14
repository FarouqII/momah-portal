/* Activity log: who did what, when, from where. One JSON line per event in server/data/audit.log. */
import fs from "node:fs/promises";
import path from "node:path";
import { DATA } from "./config.mjs";

const FILE = path.join(DATA, "audit.log");
const MAX = 5 * 1024 * 1024;
let chain = Promise.resolve();

export function log(user, action, target = "", ip = "") {
  const line = JSON.stringify({ t: new Date().toISOString(), user: user || "-", action, target: String(target || "").slice(0, 200), ip: ip || "" }) + "\n";
  chain = chain.then(async () => {
    try {
      await fs.mkdir(DATA, { recursive: true });
      const st = await fs.stat(FILE).catch(() => null);
      if (st && st.size > MAX) await fs.rename(FILE, FILE + ".1");
      await fs.appendFile(FILE, line, { mode: 0o600 });
    } catch { /* logging must never break the request */ }
  });
  return chain;
}

export async function recent(n = 300) {
  let text = "";
  try { text = await fs.readFile(FILE, "utf8"); } catch { return []; }
  return text.split("\n").filter(Boolean).slice(-n).reverse().map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

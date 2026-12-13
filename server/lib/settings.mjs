/* Switches the admin can flip: accept guideline comments (everywhere / per guideline), accept contact messages. */
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { DATA } from "./config.mjs";

const FILE = path.join(DATA, "settings.json");
const CODE_RE = /^[A-Z][A-Z0-9]{1,7}-\d{1,3}$/;
const DEFAULTS = { feedback: true, contact: true, off: [] };
let chain = Promise.resolve();

export async function get() {
  try { const j = JSON.parse(await fsp.readFile(FILE, "utf8")); return { ...DEFAULTS, ...j, off: Array.isArray(j.off) ? j.off.filter((c) => CODE_RE.test(c)) : [] }; }
  catch { return { ...DEFAULTS }; }
}
export function save(patch) {
  const run = chain.then(async () => {
    const cur = await get();
    const next = { feedback: patch.feedback === undefined ? cur.feedback : !!patch.feedback, contact: patch.contact === undefined ? cur.contact : !!patch.contact, off: cur.off };
    if (Array.isArray(patch.off)) next.off = [...new Set(patch.off.map(String).filter((c) => CODE_RE.test(c)))].sort();
    await fsp.mkdir(DATA, { recursive: true });
    const tmp = `${FILE}.tmp-${crypto.randomBytes(4).toString("hex")}`;
    await fsp.writeFile(tmp, JSON.stringify(next, null, 1)); await fsp.rename(tmp, FILE);
    return next;
  });
  chain = run.catch(() => {});
  return run;
}

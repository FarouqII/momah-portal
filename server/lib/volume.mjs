/*
 * With DATA_DIR set, the site is served from a copy on the permanent disk.
 *   first start : everything in site/ is copied there, and a marker file is written
 *   every start : only the code files (index.html, css, app.js, fonts, images) are refreshed from the project,
 *                 so code updates still arrive; content the admin manages is never touched again.
 */
import fs from "node:fs";
import path from "node:path";
import { REPO_SITE, SITE, VOLUME } from "./config.mjs";

const isContent = (p) => /^(docs|text|drawings)\//.test(p) || p.startsWith("assets/covers/") || ["js/data.js", "js/drawings.js", "js/updates.js"].includes(p);

export function seed() {
  if (!VOLUME) return;
  fs.mkdirSync(SITE, { recursive: true });
  for (const d of ["docs", "text", "drawings", "assets/covers"]) fs.mkdirSync(path.join(SITE, d), { recursive: true });
  const marker = path.join(VOLUME, ".seeded");
  const first = !fs.existsSync(marker);
  let copied = 0;
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(REPO_SITE, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { walk(r); continue; }
      if (!first && isContent(r)) continue;
      const to = path.join(SITE, r);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(REPO_SITE, r), to); copied++;
    }
  };
  walk("");
  if (first) fs.writeFileSync(marker, new Date().toISOString());
  console.log(`Permanent disk ${VOLUME}: ${first ? "first start, copied the whole site" : "refreshed code files"} (${copied} files).`);
}

import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const REPO_SITE = path.join(ROOT, "site");
// DATA_DIR = a permanent disk (e.g. a Railway Volume). Unset: everything stays in the project folder as before.
export const VOLUME = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : "";
export const SITE = VOLUME ? path.join(VOLUME, "site") : REPO_SITE;                    // what is served and edited
export const DATA = process.env.STATE_DIR ? path.resolve(process.env.STATE_DIR) : VOLUME ? path.join(VOLUME, "data") : path.join(ROOT, "server", "data");
export const ADMIN_DIR = path.join(ROOT, "server", "admin");

// Settings come from environment variables so nothing needs editing in code.
export const PORT = Number(process.env.PORT) || 8080;
export const HOST = process.env.HOST || "0.0.0.0";
export const MAX_UPLOAD = (Number(process.env.MAX_UPLOAD_MB) || 200) * 1024 * 1024;
export const TRUST_PROXY = process.env.TRUST_PROXY === "1";   // set to 1 when behind nginx/IIS so client IP + https are read from headers

export class AppError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

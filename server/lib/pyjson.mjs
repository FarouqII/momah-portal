/*
 * JSON in the same layout Python's json.dumps(..., ensure_ascii=False) writes: ", " and ": " separators,
 * no line breaks. Their generator (tools/gen_data.py) writes data.js this way, so saving from the admin
 * leaves untouched records byte-for-byte identical and keeps version-control diffs small.
 */
export function dumps(v) {
  if (v === null || v === undefined) return "null";
  if (Array.isArray(v)) return "[" + v.map(dumps).join(", ") + "]";
  if (typeof v === "object") return "{" + Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => JSON.stringify(k) + ": " + dumps(x)).join(", ") + "}";
  return JSON.stringify(v);
}

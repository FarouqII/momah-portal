#!/usr/bin/env python3
"""Adds appendices (Excel workbooks with PDF/Word copies) to the portal: a section on the guideline page and a PDF viewer
for each appendix that swaps with the guideline's viewer. Run from the project folder:  python3 apply_appendices.py [site folder]
Changes only site/js/app.js and appends to site/css/portal.css. All-or-nothing, safe to run twice, keeps CRLF/LF,
and upgrades an earlier version of itself. Works with Prettier-formatted files."""
import os, sys, re
site = sys.argv[1] if len(sys.argv) > 1 else "site"
BLOCK = '/* ADDED: appendices of a manual (Excel workbooks with PDF and Word copies) */\nObject.assign(S.ar, { apx_t: "الملاحق المرفقة", apx_p: "ملفات مرفقة بهذا الدليل وصادرة معه. يمكن عرض نسخة PDF منها أو تنزيل ملف Excel الأصلي (قد يحتوي على وحدات ماكرو) أو نسخة Word.", apx_xlsm: "تنزيل ملف Excel", apx_pdf: "عرض PDF", apx_pdfd: "تنزيل PDF", apx_docx: "تنزيل Word", apx_v: "الدليل وملاحقه", apx_man: "الدليل" });\nObject.assign(S.en, { apx_t: "Appendices", apx_p: "Files issued with this guideline and bound to it. View the PDF copy, download the original Excel workbook (it may contain macros), or the Word copy.", apx_xlsm: "Download Excel", apx_pdf: "View PDF", apx_pdfd: "Download PDF", apx_docx: "Download Word", apx_v: "Guideline and appendices", apx_man: "Guideline" });\nconst apxHref = (c, id) => "#view-" + c.toLowerCase() + "-apx-" + String(id).toLowerCase();\nconst apxDl = (d, x, f, k) => `<a class="btn small ghost" href="${esc(f.path)}" download="${esc(d.code + " - Appendix " + x.id + "." + f.path.split(".").pop())}">${esc(t(k))}</a>`;\nfunction apxMini(d, cur) { /* small list under the table of contents: the guideline and its appendices that have a PDF */\n  const xs = (d.apx || []).filter(x => x.pdf); if (!xs.length) return "";\n  const L = d.f[lang] ? lang : other(lang), mine = d.f && d.f[L];\n  const it = (on, h, label, tag) => `<li><a class="${on ? "on" : ""}" href="${h}"><span>${esc(label)}</span><span class="pg">${esc(tag)}</span></a></li>`;\n  return `<h2 class="h3">${esc(t("apx_v"))}</h2><ol class="vapx" dir="${lang === "ar" ? "rtl" : "ltr"}">${cur && mine ? it(false, href(d.code, 1, L), tt(d), t("apx_man")) : ""}${xs.map(x => it(String(x.id).toLowerCase() === String(cur).toLowerCase(), apxHref(d.code, x.id), (lang === "ar" ? x.ar : x.en), x.id)).join("")}</ol>`;\n}\nfunction apxFind(code, id) { const d = BY[code], x = d && (d.apx || []).find(a => String(a.id).toLowerCase() === String(id).toLowerCase()); return [d, x]; }\nfunction apxViewer(code, id) {\n  const [d, x] = apxFind(code, id); if (!x || !x.pdf) return notFound();\n  const nm = lang === "ar" ? x.ar : x.en, sub = lang === "ar" ? x.en : x.ar;\n  return `<div class="viewer"><aside class="vside"><a class="vback" href="${href(code)}">${lang === "ar" ? "→" : "←"} ${esc(t("v_back"))}</a><div class="vhead"><div><span class="code">${d.code} · ${esc(x.id)}</span><b lang="${lang}">${esc(nm)}</b><small lang="${lang === "ar" ? "en" : "ar"}">${esc(sub)}</small></div></div>\n  <div class="vbtns">${apxDl(d, x, x.pdf, "apx_pdfd")}${x.docx ? apxDl(d, x, x.docx, "apx_docx") : ""}${x.xlsm ? apxDl(d, x, x.xlsm, "apx_xlsm") : ""}</div>${apxMini(d, x.id)}</aside>\n  <div class="vmain" id="vmain"></div></div>`;\n}\nfunction bindApxViewer(code, id) {\n  const [d, x] = apxFind(code, id); if (!x || !x.pdf) return;\n  vState = { key: code + "-apx-" + x.id, f: { pdf: x.pdf.path, pages: 0, chapters: [] }, title: (lang === "ar" ? x.ar : x.en), zoom: 1, n: 1 };\n  buildPages(1);\n}\nfunction apxSection(d) {\n  if (!d.apx || !d.apx.length) return "";\n  const ext = f => f.path.split(".").pop().toUpperCase();\n  return `<section class="dsec" id="appendices"><h2>${esc(t("apx_t"))}</h2><p class="lead">${esc(t("apx_p"))}</p><ul class="apx-list">${d.apx.map(x => {\n    const nm = lang === "ar" ? x.ar : x.en, sub = lang === "ar" ? x.en : x.ar;\n    const b = (f, key, cls, extra) => f ? `<a class="btn small ${cls}" href="${esc(f.path)}" ${extra}>${esc(t(key))} <small>${esc(ext(f))} · ${esc(mb(f.size))}</small></a>` : "";\n    const dn = f => `download="${esc(d.code + " - Appendix " + x.id + "." + f.path.split(".").pop())}"`;\n    return `<li><div class="apx-t"><b lang="${lang}">${esc(nm)}</b><small lang="${lang === "ar" ? "en" : "ar"}">${esc(sub)}</small></div><div class="btns">${(x.pdf ? `<a class="btn small" href="${apxHref(d.code, x.id)}">${esc(t("apx_pdf"))} <small>PDF · ${esc(mb(x.pdf.size))}</small></a>` : "")}${b(x.pdf, "apx_pdfd", "ghost", dn(x.pdf || {path: "x.pdf"}))}${b(x.docx, "apx_docx", "ghost", dn(x.docx || {path: "x.docx"}))}${b(x.xlsm, "apx_xlsm", "ghost", dn(x.xlsm || {path: "x.xlsm"}))}</div></li>`;\n  }).join("")}</ul></section>`;\n}\n'
ANCHOR = 'function doc(code) {'
MARK = "/* ADDED: appendices of a manual"
HOOK = ('\n  ${d.chapters.length ? `<section class="dsec"><h2>${esc(t("d_toc"))}', '\n  ${apxSection(d)}\n  ${d.chapters.length ? `<section class="dsec"><h2>${esc(t("d_toc"))}')
REPS = [('.join("")}</ol></aside>', '.join("")}</ol>${apxMini(d, "")}</aside>'), ('Math.min(f.pages, Math.max(1, +e.target.value || 1))', 'Math.min(f.pages || 9999, Math.max(1, +e.target.value || 1))'), ('max="${f.pages}" value="${n}"', 'max="${f.pages || 9999}" value="${n}"'), ('/ ${num(f.pages)}</label>', '/ <span id="pgtot">${f.pages ? num(f.pages) : "…"}</span></label>'), ('if (!vState || vState.key !== key || !document.contains(m)) return;', 'if (!vState || vState.key !== key || !document.contains(m)) return;\n  if (!f.pages) { f.pages = pdf.numPages; const pt = $("#pgtot"); if (pt) pt.textContent = num(pdf.numPages); $("#pgin").max = pdf.numPages; }')]
RX = [('html = v \\? viewer\\(c, VL\\) : doc\\(c\\);', 'const ax = v && /^(.+)-APX-([A-Z0-9-]+)$/.exec(c);\n      html = ax ? apxViewer(ax[1], ax[2]) : v ? viewer(c, VL) : doc(c);'), ('after = \\(\\) => \\{(\\s+)if \\(BY\\[c\\]\\) \\{', 'after = () => {\\1if (ax) return bindApxViewer(ax[1], ax[2]);\\1if (BY[c]) {')]
CSS = "/* ADDED: appendices of a manual */\n.apx-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}\n.apx-list li{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}\n.apx-t{display:grid;gap:4px;min-width:0;flex:1 1 320px}\n.apx-t small{color:var(--mute)}\n.apx-list .btns{display:flex;flex-wrap:wrap;gap:8px}\n.apx-list .btn small{opacity:.8;font-weight:400;margin-inline-start:6px}\n/* ADDED: appendix list under the viewer's table of contents */\n.vapx{list-style:none;margin:0;padding:0;display:grid;gap:2px}\n.vapx a{display:flex;justify-content:space-between;gap:8px;border-radius:6px;padding:6px 8px;color:inherit;text-decoration:none;font-size:.9rem}\n.vapx a:hover{background:var(--bg)}\n.vapx a.on{background:var(--teal);color:#fff}\n.vapx .pg{opacity:.7;white-space:nowrap}\n"

def rw(path, fn):
    raw = open(path, "rb").read()
    crlf = b"\r\n" in raw
    text = raw.decode("utf-8").replace("\r\n", "\n")
    new = fn(text)
    if new == text:
        print("already applied:", path); return
    if crlf: new = new.replace("\n", "\r\n")
    open(path, "wb").write(new.encode("utf-8")); print("updated:", path)

def app(t):
    if "apxViewer" in t: return t
    reps = [HOOK] + REPS
    if "apxSection" in t:  # upgrade from the first version of this script: drop its old block, keep its hook
        i = t.find(MARK)
        if i < 0 or t.find(ANCHOR) < i: sys.exit("older appendices block found but not where expected; send me: grep -n 'ADDED\\|apxSection' site/js/app.js")
        t = t[:i] + t[t.index(ANCHOR):]
        reps = REPS
    bad = [o[:70] for o, n in reps if t.count(o) != 1] + ([ANCHOR] if t.count(ANCHOR) != 1 else []) + [r[:70] for r, n in RX if len(re.findall(r, t)) != 1]
    if bad: sys.exit("app.js is not the expected version. Not found exactly once:\n  " + "\n  ".join(bad))
    t = t.replace(ANCHOR, BLOCK + ANCHOR, 1)
    for o, n in reps: t = t.replace(o, n, 1)
    for r, n in RX: t = re.sub(r, n, t, count=1)
    return t
def css(t):
    if "apx-list" not in t: return t.rstrip("\n") + "\n\n" + CSS
    if ".vapx" in t: return t
    return t.rstrip("\n") + "\n\n" + CSS[CSS.index("/* ADDED: appendix list under"):]
rw(os.path.join(site, "js", "app.js"), app)
rw(os.path.join(site, "css", "portal.css"), css)
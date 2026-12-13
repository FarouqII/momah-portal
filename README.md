# Technical Guidelines Portal (with admin page)

The public portal is the delivered one (`site/`), unchanged in look and behaviour. This package adds:

* an **admin page** (`/admin/`) to add, edit and delete manuals and drawings (with their files), glossary terms and update-log entries;
* a **drawings** section that appears only when at least one drawing exists;
* the portal's **forms** (guideline feedback and contact messages) delivered to the admin page;
* small reading aids: Tiles/List view switch, previous/next manual, document title bar while scrolling.

## Run it

Needs [Node.js 18 or later](https://nodejs.org). Nothing to install.

```
node server/server.mjs          (or: ./start.sh   /   start.bat)
```

* Portal: http://localhost:8080/  ·  Admin: http://localhost:8080/admin/
* First start prints a random admin password once. Change it with `node server/server.mjs --set-password`.
* Settings (environment variables): `PORT`, `HOST`, `MAX_UPLOAD_MB` (default 200), `TRUST_PROXY=1` when behind a reverse proxy with HTTPS, `ADMIN_PASSWORD` to set the password from the environment.
* The server only serves `site/`; you can still open `site/index.html` directly or host `site/` on any static server. Without the server there is no admin page and the portal's forms report that they could not be sent..

## The admin page

**Manuals** – every field of the portal's manual records: code, Arabic/English titles, axis, status (draft / approved / in preparation), revision, date, Arabic/English official summaries, tables, figures, cross-references, related manuals, and for each language edition a PDF and a Word file.
When you choose a PDF the admin reads it in your browser, exactly the data the portal needs, and shows it before saving: page count, contents list from the PDF bookmarks, cover (page 1) and the text of every page for search (`site/text/<CODE>-<lang>.js`). Arabic text is repaired against the matching Word file, as `tools/arfix.py` does. Files are stored as `site/docs/<CODE>-<ar|en>.pdf|docx`, covers as `site/assets/covers/<CODE>-<lang>.jpg`, and the record is saved into `site/js/data.js` in the same layout `tools/gen_data.py` writes. Other records in that file are left byte-for-byte as they were.
A published manual needs at least one PDF; a Word file needs its PDF. Set the status to “In preparation” to add a manual with no files (it shows the placeholder cover).

**Drawings** – code, titles, summary, revision, date; a PDF per language (optional, shown in the portal's reader like a manual) and any number of original files (DWG, DXF, DWF, RVT, IFC, XLSX, ZIP, images). Saved into `site/js/drawings.js`; files under `site/drawings/`. Delete the last drawing and every drawing page, link and band disappears from the portal.

**Glossary** – add, edit, delete and search terms (abbreviation, English and Arabic meaning, and the manuals that define it). The list stays alphabetical. Saved in the `GLOSSARY` part of `site/js/data.js`.

**Updates** – the timeline shown on the home page and the Updates page: date, Arabic/English text and the guidelines it concerns, newest first. Saved in `site/js/updates.js` (the portal falls back to the delivered list if that file is missing). The “last content update” date in the footer follows the newest entry.

**Manuals / Drawings** – a small version of the portal: search by code or name (press `/`), filter by status, manuals grouped by axis with covers. Each card has an *Accept comments* switch that closes new comments on that guideline only.

**Forms** – the top of this tab has two switches that close new guideline comments everywhere, or contact messages. The portal then shows “currently closed” instead of the form, and the server refuses submissions. Saved in `server/data/settings.json`.  everything submitted through the portal's forms, in its own inbox (separate from anything else): filter by type, mark as handled, delete, download all as CSV. Stored in `server/data/submissions.json`. Nothing is emailed. Each submission gets a reference number shown to the sender (`GL-02-2026-48210`, `SUP-…`).

Deleted or replaced files are moved to `server/data/trash/`, and `server/data/backups/` keeps one copy of the previous `data.js` / `drawings.js`.

## Notes

* **Reader and PDF loading are untouched.** The portal still loads PDF.js from cdnjs as delivered. To self-host it, set `window.PORTAL_PDFJS` in `index.html` as their comment says. (The admin uses its own bundled PDF.js copy in `server/admin/vendor/`, so it works offline.)
* **`tools/gen_data.py` and the admin work on the same data.** `gen_data.py` now only rebuilds the manuals it finds sources for (`python3 gen_data.py <work folder> [--only GL-02 DM-01] [--date 2026-12-20]`). It keeps everything edited in the admin (titles, summaries, status, axis, glossary, update log, drawings) and never deletes files it has no source for. Manuals added in the admin are listed as “not in data.js … add it in the admin” only when you have sources for a code it does not know; add new manuals in the admin first. The admin always reads the files fresh, so a `gen_data.py` run shows up on the portal immediately. Re-running it on a manual rewrites that manual's files, cover and search text only.
* **Search text.** The admin extracts page text with PDF.js; `gen_data.py` uses PyMuPDF/pdftotext. English text is identical; Arabic agrees except for small differences in reading order.
* **Not in the admin:** the axis descriptions, FAQ, help and legal pages (`app.js`).
* Put the server behind HTTPS in production (`TRUST_PROXY=1`). Never ship the development password.

## What changed in their files

| File | Change |
|---|---|
| `site/index.html` | two lines: load `js/drawings.js` and `js/updates.js` |
| `site/js/app.js` | new code, marked `ADDED` (drawings pages and nav link, forms hookup, view switch, pager, title bar), plus about two dozen existing lines extended in place to call it. Output for the current 16 manuals is identical (checked page by page, Arabic and English). Three small robustness changes with no effect on current data: download buttons skip a missing Word file, the “read” button opens the edition that exists, search uses the edition that exists. |
| `site/css/portal.css` | one block appended at the end |
| `site/js/drawings.js`, `site/js/updates.js` | new: drawings (empty until the admin adds one) and the update log (seeded with the delivered five entries) |
| `tools/gen_data.py` | made safe to run next to the admin (see above) |
| `server/`, `README.md`, `package.json`, `start.*` | new |

`changes-to-their-files.patch` shows the exact edits to their three files.

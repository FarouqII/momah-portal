#!/usr/bin/env python3
"""
Makes a PDF (for viewing in the portal) and a Word copy from an Excel workbook (.xlsm / .xlsx).

    python3 tools/xlsm_export.py "OM-01 Appendix L.xlsm" [more.xlsm ...] [--out folder] [--no-word] [--no-pdf]

Needs: LibreOffice (soffice) for the PDF, and the Python packages openpyxl and python-docx.
The original workbook is never changed. Macros are not run and do not appear in the copies.

PDF  : every sheet is scaled to the page width (landscape A4) and printed with LibreOffice; headers, colours,
       logos and Arabic layout are kept. Sheets with print areas keep them.
Word : each sheet becomes a table in a landscape A4 section (values, bold, fills, merged cells, Arabic text
       right-to-left). It is a readable copy, not an editable twin: formulas become their calculated values and
       logos/pictures are not carried over. If a layout looks wrong in Word, fix it there, or rely on the PDF.
"""
import argparse, os, re, shutil, subprocess, sys, tempfile

def die(msg):
    print(msg, file=sys.stderr); sys.exit(1)

try:
    import openpyxl
    from openpyxl.worksheet.properties import PageSetupProperties
    from openpyxl.utils import get_column_letter
except ImportError:
    die("openpyxl is missing:  pip install openpyxl")

AR = re.compile(r"[؀-ۿ]")

# ------------------------------------------------------------------ PDF
def make_pdf(src, out_pdf):
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if not soffice:
        print("  PDF skipped: LibreOffice (soffice) not found", file=sys.stderr); return False
    tmp = tempfile.mkdtemp()
    try:
        wb = openpyxl.load_workbook(src)        # a printing copy only: macros are dropped, the original stays as it is
        for ws in wb:
            ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
            ws.page_setup.orientation = "landscape"; ws.page_setup.paperSize = 9
            ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
        copy = os.path.join(tmp, "print.xlsx"); wb.save(copy)
        subprocess.run([soffice, "--headless", "--convert-to", "pdf", "--outdir", tmp, copy], check=True, capture_output=True, timeout=300)
        shutil.copy(os.path.join(tmp, "print.pdf"), out_pdf)
        return True
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

# ------------------------------------------------------------------ Word
def make_docx(src, out_docx):
    try:
        import docx
        from docx.enum.section import WD_ORIENT, WD_SECTION
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        from docx.oxml import OxmlElement
        from docx.oxml.ns import qn
        from docx.shared import Mm, Pt, RGBColor
    except ImportError:
        print("  Word skipped: python-docx is missing (pip install python-docx)", file=sys.stderr); return False

    wb = openpyxl.load_workbook(src, data_only=True)
    d = docx.Document()
    first = True
    for ws in wb:
        if ws.sheet_state != "visible":
            continue
        # used area: the print area if the sheet has one, else everything with content
        rng = None
        if ws.print_area:
            try:
                pa = ws.print_area if isinstance(ws.print_area, str) else ws.print_area[0]
                rng = ws[pa.split("!")[-1].replace("$", "")]
            except Exception:
                rng = None
        rows = [list(r) for r in (rng if rng else ws.iter_rows())]
        # merged ranges: top-left cell -> (rows, cols); cells covered by a merge
        span, covered = {}, set()
        for m in ws.merged_cells.ranges:
            span[(m.min_row, m.min_col)] = (m.max_row - m.min_row + 1, m.max_col - m.min_col + 1)
            for r in range(m.min_row, m.max_row + 1):
                for c in range(m.min_col, m.max_col + 1):
                    if (r, c) != (m.min_row, m.min_col):
                        covered.add((r, c))
        def val(c):
            v = c.value
            if v is None: return ""
            if isinstance(v, float): return f"{v:,.2f}"
            if isinstance(v, int) and not isinstance(v, bool): return f"{v:,}" if abs(v) >= 10000 else str(v)
            return str(v).strip()
        keep_rows = [r for r in rows if r and not ws.row_dimensions[r[0].row].hidden and any(val(c) for c in r if (c.row, c.column) not in covered)]
        if not keep_rows:
            continue
        cols = sorted({c.column for r in keep_rows for c in r if val(c) and (c.row, c.column) not in covered})
        cols = [c for c in cols if not ws.column_dimensions[get_column_letter(c)].hidden]
        if not cols:
            continue
        widths = {c: max(ws.column_dimensions[get_column_letter(c)].width or 9, 4) for c in cols}

        sec = d.sections[0] if first else d.add_section(WD_SECTION.NEW_PAGE)
        first = False
        sec.orientation = WD_ORIENT.LANDSCAPE; sec.page_width, sec.page_height = Mm(297), Mm(210)
        sec.left_margin = sec.right_margin = Mm(10); sec.top_margin = sec.bottom_margin = Mm(10)
        usable = 277
        h = d.add_paragraph(); run = h.add_run(ws.title); run.bold = True; run.font.size = Pt(11)
        t = d.add_table(rows=0, cols=len(cols)); t.style = "Table Grid"; t.autofit = False
        tot = sum(widths.values())
        idx = {c: i for i, c in enumerate(cols)}
        for r in keep_rows:
            cells = t.add_row().cells
            by = {c.column: c for c in r}
            done = set()
            for c in cols:
                if c in done or (r[0].row, c) in covered:
                    continue
                cell = by.get(c)
                if cell is None:
                    continue
                n = span.get((cell.row, cell.column), (1, 1))[1]
                tcols = [k for k in cols if c <= k < c + n]
                a, b = cells[idx[c]], cells[idx[tcols[-1]]]
                tgt = a.merge(b) if len(tcols) > 1 else a
                done.update(tcols)
                text = val(cell)
                p = tgt.paragraphs[0]
                run = p.add_run(text); run.font.size = Pt(7.5)
                f = cell.font
                if f and f.bold: run.bold = True
                if f and f.color is not None and f.color.type == "rgb" and isinstance(f.color.rgb, str) and f.color.rgb not in ("FF000000",):
                    try: run.font.color.rgb = RGBColor.from_string(f.color.rgb[-6:])
                    except Exception: pass
                fill = cell.fill
                if fill and fill.fill_type == "solid" and fill.fgColor.type == "rgb" and isinstance(fill.fgColor.rgb, str) and fill.fgColor.rgb[-6:] not in ("000000", "FFFFFF"):
                    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill.fgColor.rgb[-6:])
                    tgt._tc.get_or_add_tcPr().append(shd)
                arabic = len(AR.findall(text)) > len(text) / 3
                al = cell.alignment.horizontal if cell.alignment else None
                if arabic:
                    pPr = p._p.get_or_add_pPr(); bidi = OxmlElement("w:bidi"); pPr.append(bidi)
                    rPr = run._r.get_or_add_rPr()
                    rf = rPr.find(qn("w:rFonts"))
                    if rf is None: rf = OxmlElement("w:rFonts"); rPr.insert(0, rf)
                    rf.set(qn("w:cs"), "Arial")
                    cs = OxmlElement("w:szCs"); cs.set(qn("w:val"), "15"); rPr.append(cs)
                    if f and f.bold: rPr.append(OxmlElement("w:bCs"))
                    rPr.append(OxmlElement("w:rtl"))
                    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT if al in (None, "general", "right") else WD_ALIGN_PARAGRAPH.CENTER if al == "center" else WD_ALIGN_PARAGRAPH.LEFT
                else:
                    p.alignment = {"center": WD_ALIGN_PARAGRAPH.CENTER, "right": WD_ALIGN_PARAGRAPH.RIGHT}.get(al, WD_ALIGN_PARAGRAPH.LEFT)
        t.alignment = 1
        for i, c in enumerate(cols):
            t.columns[i].width = Mm(usable * widths[c] / tot)
        for row in t.rows:
            for i, c in enumerate(cols):
                row.cells[i].width = Mm(usable * widths[c] / tot)
        tblPr = t._tbl.tblPr; lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblPr.append(lay)
    d.save(out_docx)
    return True

# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+"); ap.add_argument("--out", default=".")
    ap.add_argument("--no-pdf", action="store_true"); ap.add_argument("--no-word", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for f in a.files:
        stem = os.path.splitext(os.path.basename(f))[0]
        print(stem)
        if not a.no_pdf and make_pdf(f, os.path.join(a.out, stem + ".pdf")): print("  ->", stem + ".pdf")
        if not a.no_word and make_docx(f, os.path.join(a.out, stem + ".docx")): print("  ->", stem + ".docx")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Build the three blank A4 vouchers and previews from the same vector artwork.

Run manually; this is not a production/runtime dependency.
Requires reportlab, fonttools[woff], Pillow, pypdf, and Poppler's pdftoppm.
The legacy lahjakorttipohja-a4.pdf is deliberately left untouched.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
import subprocess
import tempfile

from fontTools.ttLib import TTFont as FontToolsFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


SITE = Path(__file__).resolve().parents[1]
OUTPUT = SITE / "tulostettava-lahjakortti"
QA = Path(tempfile.gettempdir()) / "lahjaideaamo-voucher-qa"
WIDTH, HEIGHT = 148, 210
INK, MUTED, LINE = "#202743", "#596175", "#b7bed1"
COBALT, MINT, BUTTER, LAVENDER = "#3949d8", "#e5eee4", "#f5e8a9", "#e7e5fb"
THEMES = {
    "joulu": ("Jouluinen ajatus", "joulu"),
    "syntymapaiva": ("Onnea sinulle", "syntymapaiva"),
    "hetki": ("Aikaa yhdessä", "yhteinen-hetki"),
}


def star(cx, cy, outer, inner):
    return [
        (cx + math.cos(-math.pi / 2 + i * math.pi / 8) * (outer if i % 2 == 0 else inner),
         cy + math.sin(-math.pi / 2 + i * math.pi / 8) * (outer if i % 2 == 0 else inner))
        for i in range(16)
    ]


def artwork(theme):
    shapes = [("rect", (0, 0, WIDTH, HEIGHT), "#ffffff", None, 0)]
    if theme == "joulu":
        shapes += [
            ("rect", (0, 0, 8, HEIGHT), MINT, None, 0),
            ("polygon", star(118, 34, 15, 5), COBALT, None, 0),
            ("polygon", star(101, 15, 3, 1), COBALT, None, 0),
            ("polygon", star(133, 55, 3, 1), COBALT, None, 0),
            ("line", (16, 62, 132, 62), None, COBALT, .45),
        ]
    elif theme == "syntymapaiva":
        shapes += [("rect", (0, 0, WIDTH, 64), BUTTER, None, 0)]
        for x, top, color in [(106, 34, COBALT), (116, 28, INK), (126, 37, COBALT)]:
            shapes += [
                ("rect", (x, top, 4, 17 if x == 116 else 14), color, None, 0),
                ("circle", (x + 2, top - 4, 1.8), color, None, 0),
            ]
        shapes += [("circle", (98, 21, 1.6), COBALT, None, 0),
                   ("line", (132, 23, 135, 20), None, COBALT, 1.1)]
    else:
        shapes += [
            ("rect", (0, 0, WIDTH, 64), LAVENDER, None, 0),
            ("circle", (111, 34, 11), None, COBALT, 1.8),
            ("circle", (124, 34, 11), None, COBALT, 1.8),
            ("line", (99, 51, 135, 51), None, COBALT, .45),
        ]
    shapes.append(("rect", (.15, .15, WIDTH - .3, HEIGHT - .3), None, LINE, .3))
    return shapes


def make_svg(shapes):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 148 210" width="1480" height="2100">']
    for kind, values, fill, stroke, weight in shapes:
        attrs = f'fill="{fill or "none"}" stroke="{stroke or "none"}" stroke-width="{weight}"'
        if kind == "rect":
            x, y, w, h = values
            parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" {attrs}/>')
        elif kind == "circle":
            x, y, radius = values
            parts.append(f'<circle cx="{x}" cy="{y}" r="{radius}" {attrs}/>')
        elif kind == "line":
            x1, y1, x2, y2 = values
            parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" {attrs}/>')
        else:
            points = " ".join(f"{x:.4f},{y:.4f}" for x, y in values)
            parts.append(f'<polygon points="{points}" {attrs}/>')
    parts.append("</svg>\n")
    return "\n".join(parts)


def draw_art(c, shapes, left, top):
    c.saveState()
    c.translate(left, top)
    c.scale(mm, -mm)
    for kind, values, fill, stroke, weight in shapes:
        if fill:
            c.setFillColor(HexColor(fill))
        if stroke:
            c.setStrokeColor(HexColor(stroke))
        c.setLineWidth(weight)
        options = dict(fill=int(bool(fill)), stroke=int(bool(stroke)))
        if kind == "rect":
            c.rect(*values, **options)
        elif kind == "circle":
            c.circle(*values, **options)
        elif kind == "line":
            c.line(*values)
        else:
            path = c.beginPath()
            path.moveTo(*values[0])
            for point in values[1:]:
                path.lineTo(*point)
            path.close()
            c.drawPath(path, **options)
    c.restoreState()


def register_fonts(temp):
    for weight, label in [(400, "Voucher"), (700, "VoucherBold")]:
        font = FontToolsFont(SITE / f"manrope-{weight}.woff2")
        if "fvar" in font:
            font = instantiateVariableFont(font, {"wght": weight}, inplace=False)
        if not all(ord(char) in font.getBestCmap() for char in "ÄÖÅäöå"):
            raise ValueError("The source font is missing Finnish characters")
        font.flavor = None
        path = Path(temp) / f"manrope-{weight}.ttf"
        font.save(path)
        pdfmetrics.registerFont(TTFont(label, str(path)))


def create_pdf(theme, occasion, stem):
    path = OUTPUT / f"lahjakortti-{stem}-a4.pdf"
    c = canvas.Canvas(str(path), pagesize=A4, invariant=1, pageCompression=1)
    c.setTitle(f"Lahjakortti - {occasion} - tyhjä A4-pohja")
    c.setAuthor("Lahjaideaamo")
    c.setSubject("Tulosta A4-arkille 100 % koossa. Kortti 148 x 210 mm; leikataan, ei taiteta.")
    left = (A4[0] - WIDTH * mm) / 2
    top = (A4[1] + HEIGHT * mm) / 2
    draw_art(c, artwork(theme), left, top)

    def text(value, x, y, size, bold=False, color=INK):
        c.setFillColor(HexColor(color))
        c.setFont("VoucherBold" if bold else "Voucher", size)
        c.drawString(left + x * mm, top - y * mm, value)

    def rule(x1, y, x2):
        c.setStrokeColor(HexColor(LINE))
        c.setLineWidth(.3)
        c.line(left + x1 * mm, top - y * mm, left + x2 * mm, top - y * mm)

    text(occasion, 16, 24, 10)
    text("Lahjakortti", 16, 43, 30, True)
    text("Lahja", 16, 78, 9, True)
    rule(16, 94, 132)
    text("Viesti ja päiväehdotus", 16, 108, 9, True)
    for y in [120, 132, 144, 156]:
        rule(16, y, 132)
    text("Saajalle", 16, 174, 9, True)
    text("Lahjan antaja", 80, 174, 9, True)
    rule(16, 188, 68)
    rule(80, 188, 132)
    text("lahjaideaamo.fi", 16, 201, 7, color=MUTED)

    # Crop marks are outside the final card and never cross the artwork/text.
    c.setStrokeColor(HexColor(MUTED))
    c.setLineWidth(.35)
    for x, direction in [(left, -1), (left + WIDTH * mm, 1)]:
        for y, vertical in [(top, 1), (top - HEIGHT * mm, -1)]:
            c.line(x + direction * 2 * mm, y, x + direction * 5 * mm, y)
            c.line(x, y + vertical * 2 * mm, x, y + vertical * 5 * mm)
    c.setFont("Voucher", 8)
    c.setFillColor(HexColor(MUTED))
    c.drawCentredString(A4[0] / 2, top - (HEIGHT + 12) * mm,
                       "Tulosta A4:lle 100 % koossa. Leikkaa merkkien mukaan. Kortti 148 x 210 mm, ei taiteta.")
    c.showPage()
    c.save()
    return path


def verify_and_preview(path, stem, occasion):
    reader = PdfReader(path)
    assert len(reader.pages) == 1, f"Unexpected page count: {path}"
    page = reader.pages[0]
    assert abs(float(page.mediabox.width) - A4[0]) < .02
    assert abs(float(page.mediabox.height) - A4[1]) < .02
    extracted = page.extract_text()
    for expected in [occasion, "Lahjakortti", "Lahja", "Viesti ja päiväehdotus", "Saajalle", "Lahjan antaja", "148 x 210 mm"]:
        assert expected in extracted, f"Missing PDF text {expected}: {path}"
    prefix = QA / stem
    subprocess.run(["pdftoppm", "-f", "1", "-singlefile", "-r", "96", "-png", str(path), str(prefix)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    with Image.open(str(prefix) + ".png") as page_image:
        x_scale = page_image.width / 210
        y_scale = page_image.height / 297
        crop = page_image.crop((round(31 * x_scale), round(43.5 * y_scale),
                               round(179 * x_scale), round(253.5 * y_scale)))
        crop.thumbnail((360, 512), Image.Resampling.LANCZOS)
        preview = OUTPUT / f"esikatselu-{stem}.webp"
        crop.save(preview, "WEBP", quality=88, method=6)
        grayscale = page_image.convert("L")
        grayscale.save(QA / f"{stem}-mustavalkoinen.png")
        return {"pdf": path.name, "bytes": path.stat().st_size, "pages": 1,
                "preview": preview.name, "previewSize": list(crop.size), "previewBytes": preview.stat().st_size}


def main():
    OUTPUT.mkdir(exist_ok=True)
    QA.mkdir(exist_ok=True)
    results = []
    with tempfile.TemporaryDirectory(prefix="voucher-fonts-") as temp:
        register_fonts(temp)
        for theme, (occasion, stem) in THEMES.items():
            (OUTPUT / f"pohja-{theme}.svg").write_text(make_svg(artwork(theme)), encoding="utf-8")
            path = create_pdf(theme, occasion, stem)
            results.append(verify_and_preview(path, stem, occasion))
    print(json.dumps({"assets": results, "renderedQA": str(QA)}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Letter shapes for the workbooks (packages/sheets): the Latin font Andika, and ready-shaped Tamil words.
   pip install fonttools brotli uharfbuzz ; python3 tools/sheets/glyphs.py"""
import json
import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

class Pen(BasePen):
    """absolute M L C Z, 1000 units to the em, y upwards"""
    def __init__(self, gs, k, dx=0, dy=0): super().__init__(gs); self.k, self.dx, self.dy, self.o = k, dx, dy, []
    def p(self, *pts): return " ".join(f"{round((x + self.dx) * self.k)} {round((y + self.dy) * self.k)}" for x, y in pts)
    def _moveTo(self, a): self.o.append("M" + self.p(a))
    def _lineTo(self, a): self.o.append("L" + self.p(a))
    def _curveToOne(self, a, b, c): self.o.append("C" + self.p(a, b, c))
    def _closePath(self): self.o.append("Z")

out = {}
for name, f in (("r", "Regular"), ("b", "Bold")):
    t = TTFont(f"sites/maths/public/fonts/Andika-{f}.woff2"); k = 1000 / t["head"].unitsPerEm; gs = t.getGlyphSet(); cm = t.getBestCmap(); out[name] = {}
    for c in [chr(i) for i in range(32, 127)] + list("\u00d7\u00f7\u2212\u00a2\u2019\u201c\u201d\u2013\u2026\u00a9\u00b7"):
        if ord(c) not in cm: raise SystemExit(f"no {c}")
        g = gs[cm[ord(c)]]; pen = Pen(gs, k); g.draw(pen); out[name][c] = [round(g.width * k), "".join(pen.o)]
json.dump(out, open("packages/sheets/font.json", "w"), ensure_ascii=False, separators=(",", ":"))

WORDS = ["எழுத்துப் பயிற்சி", "பெயர்:", "நாள்:", "உயிர் எழுத்துக்கள்", "மெய் எழுத்துக்கள்", "எல்லா எழுத்துக்களும்", "தமிழ் தேனீ · இலவசம்"]
t = instancer.instantiateVariableFont(TTFont("sites/tamil/public/fonts/NotoSansTamil.woff2"), {"wght": 700}); t.flavor = None; t.save("/tmp/tamil-bold.ttf")
font = hb.Font(hb.Face(hb.Blob.from_file_path("/tmp/tamil-bold.ttf"))); t = TTFont("/tmp/tamil-bold.ttf"); k = 1000 / t["head"].unitsPerEm; gs = t.getGlyphSet(); order = t.getGlyphOrder(); ta = {}
for w in WORDS:
    b = hb.Buffer(); b.add_str(w); b.guess_segment_properties(); hb.shape(font, b); x = 0; d = ""
    for i, q in zip(b.glyph_infos, b.glyph_positions):
        pen = Pen(gs, k, x + q.x_offset, q.y_offset); gs[order[i.codepoint]].draw(pen); d += "".join(pen.o); x += q.x_advance
    ta[w] = [round(x * k), d]
json.dump(ta, open("packages/sheets/tamil.json", "w"), ensure_ascii=False, separators=(",", ":"))

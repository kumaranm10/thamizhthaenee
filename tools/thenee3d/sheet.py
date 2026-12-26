"""Packs the rendered parts into packages/ui/thenee/thenee.webp and writes parts.css: where each part is, in percent.
Run:  python3 tools/thenee3d/sheet.py out/"""
import sys
from pathlib import Path
from PIL import Image
SRC, DST = Path(sys.argv[1]), Path(__file__).parents[2] / "packages/ui/thenee"; DST.mkdir(exist_ok=True)
U = 1.8          # pixels a unit: 360 px for the whole bee
MX, MY = 40, 60
css = ["/* made by tools/thenee3d/sheet.py: do not edit */"]
def pack(name, parts, W):
    """one picture for the parts that are needed together"""
    items = []
    for p in parts:
        im = Image.open(SRC / f"{p}.png"); im = im.resize((round(280 * U),) * 2, Image.LANCZOS)
        box = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); box = (box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1)
        items.append((p, im.crop(box), box))
    x = y = row = 0; at = {}
    for p, im, _ in sorted(items, key=lambda i: -i[1].height):
        if x + im.width > W: x, y, row = 0, y + row + 2, 0
        at[p] = (x, y); x += im.width + 2; row = max(row, im.height)
    W = max(at[p][0] + im.width for p, im, _ in items); H = y + row; sheet = Image.new("RGBA", (W, H))
    css.append(", ".join(f".bee-svg .p-{p}" for p in parts) + f" {{ background-image: url(./{name}.webp); }}")
    pc = lambda a, b: f"{round(a / b * 100, 2) if b else 0:g}%"
    for p, im, b in items:
        sheet.paste(im, at[p])
        css.append(f".bee-svg .p-{p} {{ left: {pc(b[0] / U - MX, 200)}; top: {pc(b[1] / U - MY, 200)}; width: {pc(im.width / U, 200)}; height: {pc(im.height / U, 200)}; background-size: {pc(W, im.width)} {pc(H, im.height)}; background-position: {pc(at[p][0], W - im.width)} {pc(at[p][1], H - im.height)}; }}")
    sheet.save(DST / f"{name}.webp", quality=74, method=6, alpha_quality=70); print(name, W, H, (DST / f"{name}.webp").stat().st_size)
pack("thenee", ["wingL", "wingR", "torso", "basket", "arm", "antennae", "head", "eyes"], 372)
pack("oops", ["frizz", "dizzy"], 400)   # only when something goes bang
(DST / "parts.css").write_text("\n".join(css) + "\n")

#!/usr/bin/env python3
"""Generate PNG PWA icons matching icon.svg / icon-maskable.svg.

Run by .github/workflows/generate-icons.yml because the publish
connector only carries UTF-8 text, so PNGs are created in-repo.
"""
from PIL import Image, ImageDraw

GREEN = (11, 110, 79, 255)      # #0b6e4f
WHITE = (255, 255, 255, 255)
MINT = (201, 231, 219, 255)     # #c9e7db


def draw(size, maskable=False):
    s = size / 512.0
    img = Image.new("RGBA", (size, size), GREEN)
    d = ImageDraw.Draw(img)
    if maskable:
        card = (146, 106, 366, 406)
        head_c, head_r = (256, 206), 46
        body = [(186, 340), (200, 290), (256, 258), (312, 290), (326, 340)]
        bar = None
    else:
        card = (116, 76, 396, 436)
        head_c, head_r = (256, 196), 58
        body = [(168, 356), (186, 294), (256, 264), (326, 294), (344, 356)]
        bar = (168, 386, 344, 404)
    d.rounded_rectangle([c * s for c in card], radius=24 * s, fill=WHITE)
    cx, cy = head_c[0] * s, head_c[1] * s
    r = head_r * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GREEN)
    d.polygon([(x * s, y * s) for x, y in body], fill=GREEN)
    if bar:
        d.rounded_rectangle([c * s for c in bar], radius=9 * s, fill=MINT)
    return img


for name, size, maskable in [
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-maskable-512.png", 512, True),
    ("apple-touch-icon.png", 180, True),
]:
    draw(size, maskable).convert("RGB").save(name, "PNG")
    print("wrote", name)

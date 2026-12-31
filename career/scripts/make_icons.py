#!/usr/bin/env python3
"""Generate app icons for the OPIc IH · Big 4 Interview Trainer PWA.

Pastel lavender → mint gradient, a microphone glyph and a small sparkle.
Run: python3 scripts/make_icons.py
"""
from math import cos, sin, radians
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
ICONS.mkdir(parents=True, exist_ok=True)

S = 1024


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(top, bottom, size=S):
    small = 256
    img = Image.new("RGB", (small, small))
    px = []
    for y in range(small):
        for x in range(small):
            t = min(1.0, max(0.0, (x * 0.35 + y * 0.65) / (small - 1)))
            px.append(lerp(top, bottom, t))
    img.putdata(px)
    return img.resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")


def rounded_mask(size, radius):
    m = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return m


def sparkle(draw, cx, cy, outer, inner, fill):
    pts = []
    for i in range(8):
        angle = -90 + i * 45
        r = outer if i % 2 == 0 else inner
        pts.append((cx + cos(radians(angle)) * r, cy + sin(radians(angle)) * r))
    draw.polygon(pts, fill=fill)


def build(scale_glyph=1.0, maskable=False):
    base = gradient((255, 176, 214), (150, 170, 255))  # pink → periwinkle
    # soft mint glow bottom-right
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((560, 600, 1280, 1320), fill=(140, 240, 214, 130))
    glow = glow.filter(ImageFilter.GaussianBlur(110))
    base = Image.alpha_composite(base, glow)

    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    k = scale_glyph

    def P(x, y):
        return (S / 2 + (x - S / 2) * k, S / 2 + (y - S / 2) * k)

    # microphone capsule
    cx, top_y, bottom_y = S / 2, 250, 610
    w = 150 * k
    d.rounded_rectangle((cx - w, top_y, cx + w, bottom_y), radius=w, fill=(255, 255, 255, 250))
    # capsule highlight stripe
    d.rounded_rectangle((cx - w * 0.55, 300, cx - w * 0.25, 540), radius=28 * k, fill=(214, 205, 255, 170))

    # mic cradle arc
    arc_w = 232 * k
    arc_top = 400
    arc_bottom = 700
    d.arc((cx - arc_w, arc_top - 40, cx + arc_w, arc_bottom + 120), start=0, end=180, fill=(255, 255, 255, 250), width=int(46 * k))
    # stand
    d.rounded_rectangle((cx - 23 * k, arc_bottom + 70, cx + 23 * k, 830), radius=20 * k, fill=(255, 255, 255, 250))
    d.rounded_rectangle((cx - 150 * k, 808, cx + 150 * k, 860), radius=26 * k, fill=(255, 255, 255, 250))

    # sparkles
    sparkle(d, 760, 300, 78 * k, 22 * k, (255, 255, 255, 240))
    sparkle(d, 820, 470, 40 * k, 12 * k, (255, 255, 255, 220))
    sparkle(d, 280, 790, 46 * k, 13 * k, (255, 255, 255, 220))

    # tiny sound bars left of mic
    for i, h in enumerate((46, 96, 70)):
        bx = 232 + i * 34
        d.rounded_rectangle((bx, 560 - h, bx + 16, 560 + h), radius=8, fill=(255, 255, 255, 205))

    out = Image.alpha_composite(base, layer)
    if maskable:
        # full-bleed: no rounded corners, glyph smaller and centred inside safe zone
        return out.convert("RGB")
    mask = rounded_mask(S, 228)
    out.putalpha(mask)
    return out


def save_all():
    master = build(1.0, maskable=False)
    for size, name in ((192, "icon-192.png"), (512, "icon-512.png"), (180, "apple-touch-icon.png")):
        im = master.resize((size, size), Image.Resampling.LANCZOS)
        if name == "apple-touch-icon.png":
            flat = Image.new("RGB", (size, size), (255, 176, 214))
            flat.paste(im, mask=rounded_mask(size, int(228 * size / S)))
            flat.save(ICONS / name)
        else:
            im.save(ICONS / name)

    maskable = build(0.82, maskable=True)
    maskable.resize((512, 512), Image.Resampling.LANCZOS).save(ICONS / "icon-maskable-512.png")

    favicon = (
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>"
        "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
        "<stop offset='0' stop-color='#ffb0d6'/><stop offset='1' stop-color='#96aaff'/>"
        "</linearGradient></defs>"
        "<rect width='64' height='64' rx='15' fill='url(#g)'/>"
        "<rect x='25' y='13' width='14' height='26' rx='7' fill='#fff'/>"
        "<path d='M19.5 29a12.5 12.5 0 0 0 25 0' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round'/>"
        "<path d='M32 41.5V49M24 49h16' stroke='#fff' stroke-width='4' stroke-linecap='round'/>"
        "<path d='M50 15l1.8 4.7L56.5 21l-4.7 1.8L50 27.5l-1.8-4.7L43.5 21l4.7-1.3z' fill='#fff'/>"
        "</svg>"
    )
    (ICONS / "favicon.svg").write_text(favicon, encoding="utf-8")
    print("icons written:", sorted(p.name for p in ICONS.iterdir()))


if __name__ == "__main__":
    save_all()

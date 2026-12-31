#!/usr/bin/env python3
"""Generate the 2027 민꿍 커맨드 센터 app icons (pastel gradient + '27' + sparkle)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
ICONS.mkdir(parents=True, exist_ok=True)

SIZE = 1024


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient_image(size=SIZE):
    stops = [(0.0, (255, 166, 204)), (0.52, (180, 155, 255)), (1.0, (132, 209, 255))]
    small = 256
    px = []
    for y in range(small):
        for x in range(small):
            t = (x + y) / (2 * (small - 1))
            for i in range(len(stops) - 1):
                t0, c0 = stops[i]
                t1, c1 = stops[i + 1]
                if t <= t1:
                    px.append(lerp(c0, c1, (t - t0) / (t1 - t0)))
                    break
            else:
                px.append(stops[-1][1])
    img = Image.new("RGB", (small, small))
    img.putdata(px)
    return img.resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")


def find_font(bold=True):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/workspace/.tools/pwlibs/fonts/DejaVuSans-Bold.ttf" if bold else "/workspace/.tools/pwlibs/fonts/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return path
    return None


def sparkle(draw, cx, cy, outer, inner, fill):
    # Four-point sparkle with concave curved edges.
    pts = []
    for i in range(8):
        angle = -90 + i * 45
        radius = outer if i % 2 == 0 else inner
        from math import cos, sin, radians

        pts.append((cx + cos(radians(angle)) * radius, cy + sin(radians(angle)) * radius))
    draw.polygon(pts, fill=fill)


def build_icon():
    base = gradient_image()

    # Soft glossy light blobs.
    glow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-180, -220, 520, 420), fill=(255, 255, 255, 72))
    gd.ellipse((660, 650, 1260, 1250), fill=(190, 255, 232, 52))
    glow = glow.filter(ImageFilter.GaussianBlur(85))
    base = Image.alpha_composite(base, glow)

    # Subtle glass ring.
    ring = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse((-260, 560, 420, 1240), outline=(255, 255, 255, 34), width=26)
    rd.ellipse((610, -250, 1230, 370), outline=(255, 255, 255, 30), width=22)
    base = Image.alpha_composite(base, ring)

    layer = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    # Soft shadow behind the numbers.
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    font_path = find_font(True)
    font_big = ImageFont.truetype(font_path, 330) if font_path else ImageFont.load_default()
    bbox = draw.textbbox((0, 0), "27", font=font_big)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    tx = 192
    ty = 610 - text_h / 2 - bbox[1] / 2
    sd.text((tx + 10, ty + 18), "27", font=font_big, fill=(45, 30, 95, 72))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    base = Image.alpha_composite(base, shadow)

    draw.text((tx, ty), "27", font=font_big, fill=(44, 37, 71, 255))

    # Sparkles.
    sparkle(draw, 704, 306, 98, 27, (255, 255, 255, 255))
    sparkle(draw, 790, 408, 39, 11, (255, 255, 255, 238))
    draw.ellipse((290, 240, 322, 272), fill=(255, 255, 255, 155))
    draw.ellipse((806, 752, 840, 786), fill=(255, 255, 255, 132))
    draw.ellipse((170, 298, 190, 318), fill=(255, 255, 255, 110))

    # Small white highlight inside the "2" area for a glassy finish.
    highlight = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    hd = ImageDraw.Draw(highlight)
    hd.ellipse((230, 400, 610, 456), fill=(255, 255, 255, 38))
    highlight = highlight.filter(ImageFilter.GaussianBlur(20))
    base = Image.alpha_composite(base, highlight)
    base = Image.alpha_composite(base, layer)

    return base.convert("RGB")


def main():
    icon = build_icon()
    icon.resize((512, 512), Image.Resampling.LANCZOS).save(ICONS / "icon-512.png", optimize=True)
    icon.resize((512, 512), Image.Resampling.LANCZOS).save(ICONS / "icon-maskable-512.png", optimize=True)
    icon.resize((192, 192), Image.Resampling.LANCZOS).save(ICONS / "icon-192.png", optimize=True)
    icon.resize((180, 180), Image.Resampling.LANCZOS).save(ICONS / "apple-touch-icon.png", optimize=True)
    print("icons written to", ICONS)


if __name__ == "__main__":
    main()

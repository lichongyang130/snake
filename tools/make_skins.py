#!/usr/bin/env python3
"""Generate snake skin sprite sets (head / body / tail) in the game's glossy
cartoon style. Each sprite is 256x256 RGBA, transparent background.

Style reference (matches assets/skins from the original art pack):
  - body : round glossy ball, radial shading, pattern overlay, rim outline
  - head : glossy blob with two big eyes, mouth + forked tongue on the RIGHT
           (the head sprite is drawn rotated toward the movement direction),
           neck opening on the left
  - tail : teardrop, round end toward the head (right), tapering to the left

Usage:  python3 tools/make_skins.py
Output: assets/skins/<id>-{head,body,tail}.png
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SIZE = 256


# ---------------------------------------------------------------- shading --
def ball_shading(base, accent, rim, pattern=None, seed=0):
    """Return an RGBA PIL image of a glossy patterned ball."""
    s = SIZE
    y, x = np.mgrid[0:s, 0:s].astype(np.float32)
    cx = cy = s / 2
    r = s * 0.44
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / r
    inside = d < 1.0

    base = np.array(base, dtype=np.float32)
    accent = np.array(accent, dtype=np.float32)
    rim = np.array(rim, dtype=np.float32)

    # radial falloff + specular bump up-left
    shade = 1.18 - 0.58 * np.clip(d, 0, 1) ** 1.8
    spec = np.exp(-(((x - cx + r * 0.34) ** 2 + (y - cy + r * 0.42) ** 2) /
                    (2 * (r * 0.34) ** 2))) * 0.28
    light = np.clip(shade + spec, 0, 1.6)[..., None]
    rgb = np.clip(base * light, 0, 255)

    # pattern overlay (darker accent)
    pat = np.zeros((s, s), dtype=np.float32)
    if pattern == 'stripes':
        wav = np.sin((x * 0.055) + np.sin(y * 0.02) * 2.2)
        pat = np.clip((wav - 0.55) * 3.2, 0, 1) * 0.75
    elif pattern == 'scales':
        u = (x / 26.0) + (y / 52.0)
        v = y / 26.0
        scallop = np.sin(u * math.pi * 2) * np.sin(v * math.pi * 2)
        pat = np.clip((scallop - 0.35) * 2.2, 0, 1) * 0.45
    elif pattern == 'frost':
        chev = np.sin(y * 0.09 + np.abs(x - cx) * 0.045)
        pat = np.clip((chev - 0.45) * 2.6, 0, 1) * 0.5
    elif pattern == 'cracks':
        w1 = np.abs(np.sin(x * 0.045 + y * 0.021) - 0.5)
        w2 = np.abs(np.sin(y * 0.038 - x * 0.017) - 0.5)
        pat = np.clip((0.13 - np.minimum(w1, w2)) * 9, 0, 1) * 0.8
    elif pattern == 'none':
        pass
    rgb = rgb * (1 - pat[..., None]) + accent * pat[..., None] * light

    # rim outline
    rimw = np.clip((d - 0.86) / 0.14, 0, 1) * np.clip((1.02 - d) / 0.12, 0, 1)
    rgb = rgb * (1 - rimw[..., None] * 0.85) + rim * (rimw[..., None] * 0.85)

    # crisp edge: full opacity inside, ~1.5 px anti-aliased falloff
    alpha = np.clip((1.0 - d) * r * 0.65, 0, 1) * 255
    # MUST clip before the uint8 cast: pattern blends can exceed 255 and
    # wrap around (290 -> 34) producing phantom saturated colors
    out = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    img = Image.fromarray(out, 'RGBA')

    # speckles / stars / spots drawn on top
    if pattern == 'spots':
        dr = ImageDraw.Draw(img)
        rng = np.random.default_rng(seed)
        for _ in range(26):
            a = rng.uniform(0, math.tau)
            rr = rng.uniform(0, 0.78) * r
            px, py = cx + math.cos(a) * rr, cy + math.sin(a) * rr
            rad = rng.uniform(7, 15)
            dr.ellipse([px - rad, py - rad, px + rad, py + rad],
                       fill=tuple(int(c) for c in accent) + (170,))
        img = img.filter(ImageFilter.GaussianBlur(1.2))
    elif pattern == 'stars':
        dr = ImageDraw.Draw(img)
        rng = np.random.default_rng(seed)
        for _ in range(22):
            a = rng.uniform(0, math.tau)
            rr = rng.uniform(0, 0.82) * r
            px, py = cx + math.cos(a) * rr, cy + math.sin(a) * rr
            rad = rng.uniform(1.6, 3.4)
            dr.ellipse([px - rad, py - rad, px + rad, py + rad],
                       fill=(255, 255, 235, 210))
        for _ in range(4):  # a few 4-point sparkles
            a = rng.uniform(0, math.tau)
            rr = rng.uniform(0.15, 0.75) * r
            px, py = cx + math.cos(a) * rr, cy + math.sin(a) * rr
            L = rng.uniform(9, 15)
            dr.line([px - L, py, px + L, py], fill=(255, 255, 255, 230), width=2)
            dr.line([px, py - L, px, py + L], fill=(255, 255, 255, 230), width=2)
    return img


def soft_ellipse(img, box, fill, blur=0):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse(box, fill=fill)
    if blur:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(layer)


# ---------------------------------------------------------------- sprites --
def make_body(base, accent, rim, pattern, seed):
    return ball_shading(base, accent, rim, pattern, seed)


def make_tail(base, accent, rim, pattern, seed):
    ball = ball_shading(base, accent, rim, pattern, seed)
    # taper the left side into a point (tail trails behind, left = away)
    mask = Image.new('L', ball.size, 0)
    dr = ImageDraw.Draw(mask)
    dr.pieslice([-SIZE * 0.62, SIZE * 0.12, SIZE * 1.02, SIZE * 0.88],
                start=-90, end=90, fill=255)   # round right half
    dr.polygon([(SIZE * 0.52, SIZE * 0.30), (SIZE * 0.52, SIZE * 0.70),
                (SIZE * 0.02, SIZE * 0.50)], fill=255)  # taper left
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    out = Image.new('RGBA', ball.size, (0, 0, 0, 0))
    out.paste(ball, (0, 0), mask)
    return out


def make_head(base, accent, rim, pattern, seed, eye_style='round'):
    img = ball_shading(base, accent, rim, pattern, seed)
    s = SIZE

    # neck opening (left): darker ellipse suggesting the body funnel
    soft_ellipse(img, [s * 0.02, s * 0.30, s * 0.26, s * 0.70],
                 tuple(int(c * 0.55) for c in base) + (255,), blur=3)
    soft_ellipse(img, [s * 0.07, s * 0.36, s * 0.21, s * 0.64],
                 tuple(int(c * 0.32) for c in base) + (255,), blur=2)

    # mouth + forked tongue (right)
    soft_ellipse(img, [s * 0.80, s * 0.42, s * 0.96, s * 0.58],
                 tuple(int(c * 0.42) for c in base) + (255,), blur=1.5)
    dr = ImageDraw.Draw(img)
    dr.line([s * 0.94, s * 0.50, s * 1.06, s * 0.44], fill=(214, 60, 66, 255), width=9)
    dr.line([s * 0.94, s * 0.50, s * 1.06, s * 0.56], fill=(214, 60, 66, 255), width=9)
    dr.line([s * 0.84, s * 0.50, s * 0.95, s * 0.50], fill=(190, 48, 54, 255), width=11)

    # eyes (two big stacked eyes toward the right half)
    for cy in (s * 0.375, s * 0.625):
        cx = s * 0.615
        rad = s * 0.135
        soft_ellipse(img, [cx - rad, cy - rad, cx + rad, cy + rad],
                     (250, 250, 252, 255), blur=1)
        pr = rad * 0.52
        px = cx + rad * 0.22
        soft_ellipse(img, [px - pr, cy - pr, px + pr, cy + pr],
                     (26, 30, 38, 255), blur=0.8)
        hr = rad * 0.18
        soft_ellipse(img, [px - hr * 1.6, cy - hr * 2.2, px - hr * 0.2, cy - hr * 0.8],
                     (255, 255, 255, 235), blur=0.6)

    # brow accents for character
    if eye_style == 'spike':
        dr.line([s * 0.46, s * 0.27, s * 0.72, s * 0.31],
                fill=tuple(int(c * 0.5) for c in base) + (200,), width=7)
        dr.line([s * 0.46, s * 0.73, s * 0.72, s * 0.69],
                fill=tuple(int(c * 0.5) for c in base) + (200,), width=7)
    return img


# ---------------------------------------------------------------- catalog --
SKINS = [
    dict(id='emerald-viper', name='Emerald Viper', price=1200,
         base=(46, 196, 122), accent=(22, 132, 84), rim=(18, 96, 62),
         pattern='scales', hue='#35e08a'),
    dict(id='golden-king', name='Golden King', price=1500,
         base=(238, 196, 62), accent=(255, 236, 150), rim=(166, 118, 22),
         pattern='spots', hue='#ffd23e'),
    dict(id='crimson-shark', name='Crimson Shark', price=1800,
         base=(226, 82, 72), accent=(140, 26, 30), rim=(120, 20, 24),
         pattern='stripes', hue='#ff5a4f'),
    dict(id='frost-dragon', name='Frost Dragon', price=2100,
         base=(150, 205, 240), accent=(238, 250, 255), rim=(86, 138, 180),
         pattern='frost', hue='#9fd8ff'),
    dict(id='galaxy-worm', name='Galaxy Worm', price=2400,
         base=(140, 92, 214), accent=(84, 52, 150), rim=(72, 40, 128),
         pattern='stars', hue='#b06bff'),
    dict(id='lava-serpent', name='Lava Serpent', price=2700,
         base=(240, 122, 48), accent=(122, 32, 16), rim=(96, 26, 12),
         pattern='cracks', hue='#ff8c3a'),
]


def main():
    for i, sk in enumerate(SKINS):
        args = (sk['base'], sk['accent'], sk['rim'], sk['pattern'], 100 + i * 7)
        make_body(*args).save(f"assets/skins/{sk['id']}-body.png")
        make_tail(*args).save(f"assets/skins/{sk['id']}-tail.png")
        make_head(*args, eye_style='spike' if sk['id'] in
                  ('crimson-shark', 'frost-dragon', 'lava-serpent') else 'round'
                  ).save(f"assets/skins/{sk['id']}-head.png")
        print('generated', sk['id'])


if __name__ == '__main__':
    main()

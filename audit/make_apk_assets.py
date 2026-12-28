#!/usr/bin/env python3
"""Derive the full APK asset set from the four generated masters in images/apk/."""
import os
from PIL import Image, ImageDraw, ImageFilter

SRC_ICON = 'images/apk/icon-master-raw.png'
SRC_SPLASH_SQ = 'images/apk/splash-square-raw.png'
SRC_SPLASH_PORT = 'images/apk/splash-portrait-raw.png'
SRC_FEATURE = 'images/apk/feature-graphic-raw.png'
SRC_SPLASH_LAND = 'public/43-loading-highres.png'
OUT = 'apk-assets'

def save(im, sub, name):
    d = os.path.join(OUT, sub)
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, name)
    im.save(p)
    print(p, im.size)
    return p

def cover(im, w, h):
    """Resize+center-crop to exact w x h."""
    iw, ih = im.size
    scale = max(w / iw, h / ih)
    nw, nh = round(iw * scale), round(ih * scale)
    r = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = (nh - h) // 2
    return r.crop((x, y, x + w, y + h))

def corner_color(im):
    small = im.convert('RGB').resize((8, 8))
    px = [small.getpixel((0, 0)), small.getpixel((7, 0)), small.getpixel((0, 7)), small.getpixel((7, 7))]
    return tuple(sum(c[i] for c in px) // 4 for i in range(3))

icon = Image.open(SRC_ICON).convert('RGB')

# --- App icons -------------------------------------------------------------
save(cover(icon, 1024, 1024), 'icons', 'icon-master-1024.png')
save(cover(icon, 512, 512), 'store', 'play-icon-512.png')
for size in (192, 144, 96, 72, 48):
    save(cover(icon, size, size), 'icons/legacy', f'icon-{size}.png')
# Round variant (circular alpha mask)
rnd = cover(icon, 192, 192).convert('RGBA')
mask = Image.new('L', (192, 192), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 191, 191), fill=255)
rnd.putalpha(mask)
save(rnd, 'icons/legacy', 'round-icon-192.png')
# Favicon set for the web build
save(cover(icon, 180, 180), 'icons', 'apple-touch-180.png')
save(cover(icon, 32, 32), 'icons', 'favicon-32.png')
save(cover(icon, 16, 16), 'icons', 'favicon-16.png')

# --- Adaptive icon layers (432x432) ---------------------------------------
bg = corner_color(icon)
save(Image.new('RGB', (432, 432), bg), 'icons/adaptive', 'background-432.png')
save(cover(icon, 432, 432), 'icons/adaptive', 'foreground-432.png')
# Monochrome silhouette: alpha from distance to the background color,
# taken from the central 72% so corner leaves do not leak in.
mono_src = cover(icon, 432, 432)
cw = round(432 * 0.72)
crop = mono_src.crop(((432 - cw) // 2, (432 - cw) // 2, (432 + cw) // 2, (432 + cw) // 2))
canvas = Image.new('RGBA', (432, 432), (255, 255, 255, 0))
cpix = crop.load()
cp = canvas.load()
off = (432 - cw) // 2
for y in range(cw):
    for x in range(cw):
        r, g, b = cpix[x, y]
        dist = abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2])
        a = max(0, min(255, (dist - 90) * 3))
        dx = (x - cw / 2) / (cw / 2); dy = (y - cw / 2) / (cw / 2)
        fade = max(0.0, min(1.0, (1.25 - (dx * dx + dy * dy)) * 2.5))
        a = int(a * fade)
        if a:
            cp[x + off, y + off] = (255, 255, 255, a)
save(canvas, 'icons/adaptive', 'monochrome-432.png')

# --- Splash screens ---------------------------------------------------------
# Square: blurred cover background + the logo band re-centered.
sq = Image.open(SRC_SPLASH_SQ).convert('RGB')
band = sq.crop((0, 220, 1024, 920))  # snake + sign (sign sits low in the raw art)
bg_im = cover(sq, 2732, 2732).filter(ImageFilter.GaussianBlur(45))
dark = Image.new('RGB', bg_im.size, (0, 0, 0))
bg_im = Image.blend(bg_im, dark, 0.45)
bw = 2350
bh = round(band.size[1] * bw / band.size[0])
band_r = band.resize((bw, bh), Image.LANCZOS).convert('RGBA')
feather = Image.new('L', (bw, bh), 0)
ImageDraw.Draw(feather).rectangle((25, 25, bw - 25, bh - 25), fill=255)
feather = feather.filter(ImageFilter.GaussianBlur(35))
band_r.putalpha(feather)
bg_im.paste(band_r, ((2732 - bw) // 2, (2732 - bh) // 2), band_r)
save(bg_im, 'splash', 'splash-square-2732.png')

save(cover(Image.open(SRC_SPLASH_PORT).convert('RGB'), 1536, 2732), 'splash', 'splash-portrait-1536x2732.png')
save(cover(Image.open(SRC_SPLASH_LAND).convert('RGB'), 2732, 1536), 'splash', 'splash-landscape-2732x1536.png')

# --- Play Store feature graphic --------------------------------------------
save(cover(Image.open(SRC_FEATURE).convert('RGB'), 1024, 500), 'store', 'feature-graphic-1024x500.png')
print('DONE')

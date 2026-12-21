#!/usr/bin/env python3
"""生成 docs/assets-inventory.png：素材清单总览（透明度用棋盘格显示）。"""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "app", "src", "main", "res", "drawable-nodpi")
OUT = os.path.join(ROOT, "docs", "assets-inventory.png")
FONT = os.path.join(ROOT, "app", "src", "main", "res", "font", "fredoka_semibold.ttf")

# 说明文字保持 ASCII（本图用 Fredoka 渲染，不含中文字形）
ITEMS = [
    ("bg_home.webp", "background 1080x1935"),
    ("logo_home.webp", "title logo 1000x531"),
    ("mascot_home.webp", "mascot 750x760"),
    ("btn_play.webp", "play leaf 1000x402"),
    ("btn_daily.webp", "daily btn 560x189"),
    ("btn_settings.webp", "settings btn 560x198"),
    ("ic_coin_gold.webp", "coin icon 180x180"),
    ("ic_avatar_bloom.webp", "avatar 256x256"),
]

COLS, CELL_W, CELL_H, PAD = 4, 300, 290, 16
ROWS = (len(ITEMS) + COLS - 1) // COLS
W = COLS * (CELL_W + PAD) + PAD
H = ROWS * (CELL_H + PAD) + PAD + 64


def checker(w, h, size=12):
    im = Image.new("RGB", (w, h), (255, 255, 255))
    d = ImageDraw.Draw(im)
    for y in range(0, h, size):
        for x in range(0, w, size):
            if (x // size + y // size) % 2 == 0:
                d.rectangle([x, y, x + size - 1, y + size - 1], fill=(226, 226, 222))
    return im


def main():
    canvas = Image.new("RGB", (W, H), (38, 54, 34))
    d = ImageDraw.Draw(canvas)
    title_f = ImageFont.truetype(FONT, 30)
    label_f = ImageFont.truetype(FONT, 18)
    d.text((PAD + 4, 16), "SNAKE BLOOM  /  drawable-nodpi asset set", font=title_f, fill=(240, 248, 225))

    for i, (name, desc) in enumerate(ITEMS):
        cx = PAD + (i % COLS) * (CELL_W + PAD)
        cy = 64 + PAD + (i // COLS) * (CELL_H + PAD)
        cell = Image.new("RGB", (CELL_W, CELL_H - 52), (250, 250, 246))
        cell.paste(checker(CELL_W, CELL_H - 52), (0, 0))
        im = Image.open(os.path.join(D, name))
        alpha = im.mode == "RGBA"
        box_w, box_h = CELL_W - 24, CELL_H - 52 - 24
        sc = min(box_w / im.width, box_h / im.height)
        thumb = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
        if alpha:
            cell.paste(thumb.convert("RGB"), ((CELL_W - thumb.width) // 2, (CELL_H - 52 - thumb.height) // 2),
                       thumb.split()[-1])
        else:
            cell.paste(thumb.convert("RGB"), ((CELL_W - thumb.width) // 2, (CELL_H - 52 - thumb.height) // 2))
        canvas.paste(cell, (cx, cy))
        d.text((cx + 4, cy + CELL_H - 44), name, font=label_f, fill=(214, 236, 186))
        d.text((cx + 4, cy + CELL_H - 22), desc, font=ImageFont.truetype(FONT, 15), fill=(150, 176, 140))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    canvas.save(OUT, optimize=True)
    print("saved", OUT, canvas.size)


if __name__ == "__main__":
    main()

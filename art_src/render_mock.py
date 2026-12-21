#!/usr/bin/env python3
"""
SNAKE BLOOM — 主界面效果图渲染（用真实素材 + 真实布局参数合成，非手绘）

用途：
  * 在没有 Android SDK / 真机的环境里核对构图（与 HomeScreen.kt 参数一一对应）；
  * 产出文档用效果图 docs/preview-home.jpg。

用法: .venv/bin/python art_src/render_mock.py
"""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "app", "src", "main", "res")
D = os.path.join(RES, "drawable-nodpi")
OUT = os.path.join(ROOT, "docs", "preview-home.jpg")

S = 3                              # 3x 缩放（≈ xxhdpi）
W, H = 393, 852                    # 逻辑尺寸（dp）= 参考机型
PAD_H = 14
CREAM = (255, 247, 231)
COCOA = (91, 58, 27)
LEAF = (143, 214, 79)
LEAF_LIGHT = (198, 238, 143)
CREAM_DEEP = (241, 223, 182)
COCOA_SOFT = (140, 106, 69)

FONT_SB = os.path.join(RES, "font", "fredoka_semibold.ttf")
FONT_RG = os.path.join(RES, "font", "fredoka_regular.ttf")


def font(path, size_dp):
    return ImageFont.truetype(path, int(size_dp * S))


def px(*vals):
    return [v * S for v in vals]


def img(name):
    return Image.open(os.path.join(D, name)).convert("RGBA")


def paste(canvas, im, x, y):
    canvas.alpha_composite(im, (int(x * S), int(y * S)))


def rr(draw, box, radius, fill=None, outline=None, width=1):
    draw.rounded_rectangle([v * S for v in box], radius=radius * S, fill=fill,
                           outline=outline, width=int(width * S))


def cover(im, w, h):
    """CSS object-fit: cover"""
    ratio = max(w / im.width, h / im.height)
    im2 = im.resize((max(1, int(im.width * ratio)), max(1, int(im.height * ratio))), Image.LANCZOS)
    left = (im2.width - w) // 2
    top = (im2.height - h) // 2
    return im2.crop((left, top, left + w, top + h))


def build():
    Wp, Hp = int(W * S), int(H * S)
    canvas = Image.new("RGBA", (Wp, Hp), (255, 247, 231, 255))
    draw = ImageDraw.Draw(canvas)

    # ---------- 背景 ----------
    bg = cover(img("bg_home.webp"), Wp, Hp)
    canvas.alpha_composite(bg, (0, 0))

    # ---------- 顶部 HUD ----------
    top = 26
    hud_h = 54
    pad_px = PAD_H
    content_w = W - 2 * PAD_H

    # 金币卡先量宽度
    coin = img("ic_coin_gold.webp")
    coin_sz = 38
    coin_im = coin.resize((int(coin_sz * S), int(coin_sz * S)), Image.LANCZOS)
    num_font = font(FONT_SB, 16)
    num_text = "1,250"
    num_w = draw.textlength(num_text, font=num_font) / S
    coin_card_w = 2 + coin_sz + 2 + num_w + 6 + 30 + 5
    coin_card_h = 48
    coin_x = W - PAD_H - coin_card_w
    coin_y = top + (hud_h - coin_card_h) / 2

    # 玩家卡
    player_w = content_w - coin_card_w - 8
    rr(draw, (pad_px, top, pad_px + player_w, top + hud_h), hud_h / 2, fill=CREAM, outline=(255, 255, 255), width=2)
    avatar = img("ic_avatar_bloom.webp").resize((int(46 * S), int(46 * S)), Image.LANCZOS)
    paste(canvas, avatar, pad_px + 6, top + 4)
    # 头像白圈
    draw.ellipse([(pad_px + 6) * S, (top + 4) * S, (pad_px + 52) * S, (top + 50) * S],
                 outline=(255, 255, 255), width=int(2 * S))
    name_font = font(FONT_SB, 16)
    draw.text(((pad_px + 62) * S, (top + 8) * S), "Player", font=name_font, fill=COCOA)

    lvl_font = font(FONT_SB, 10.5)
    lvl_text = "Lv. 3"
    lvl_w = draw.textlength(lvl_text, font=lvl_font) / S + 12
    lvl_box = (pad_px + 62, top + 32, pad_px + 62 + lvl_w, top + 32 + 14)
    rr(draw, lvl_box, 7, fill=LEAF)
    draw.text(((pad_px + 62 + 6) * S, (top + 33.5) * S), lvl_text, font=lvl_font, fill=(255, 255, 255))

    bar_x = lvl_box[2] + 5
    bar_w = pad_px + player_w - 12 - bar_x
    rr(draw, (bar_x, top + 34.5, bar_x + bar_w, top + 43.5), 4.5, fill=CREAM_DEEP, outline=(255, 255, 255), width=1)
    rr(draw, (bar_x, top + 34.5, bar_x + bar_w * 0.55, top + 43.5), 4.5, fill=LEAF)

    # 金币卡
    rr(draw, (coin_x, coin_y, coin_x + coin_card_w, coin_y + coin_card_h), coin_card_h / 2,
       fill=CREAM, outline=(255, 255, 255), width=2)
    paste(canvas, coin_im, coin_x + 4, coin_y + 5)
    draw.text(((coin_x + 2 + coin_sz + 2) * S, (coin_y + 13) * S), num_text, font=num_font, fill=COCOA)
    plus_sz = 30
    plus_x = coin_x + coin_card_w - 5 - plus_sz
    plus_y = coin_y + (coin_card_h - plus_sz) / 2
    rr(draw, (plus_x, plus_y, plus_x + plus_sz, plus_y + plus_sz), 9,
       fill=LEAF, outline=(255, 255, 255), width=1.5)
    draw.text(((plus_x + 11) * S, (plus_y + 4) * S), "+", font=font(FONT_SB, 17), fill=(255, 255, 255))

    # ---------- Logo ----------
    logo = img("logo_home.webp")
    logo_w = content_w * 0.76
    logo_h = logo_w * logo.height / logo.width
    logo_top = top + hud_h + 2
    paste(canvas, logo.resize((int(logo_w * S), int(logo_h * S)), Image.LANCZOS),
          (W - logo_w) / 2, logo_top)

    # ---------- 中部：角色 + 叶子 PLAY ----------
    bottom_row_h = 62
    bottom_top = H - 20 - bottom_row_h
    mid_top = logo_top + logo_h
    mid_h = bottom_top - mid_top
    avail_w, avail_h = content_w, mid_h

    leaf_w = min(avail_w * 0.96, avail_h * 0.66 / 0.402)
    leaf_h = leaf_w * 0.402
    mascot_w = leaf_w * 0.44
    mascot_h = mascot_w * (760 / 750)

    leaf_left = (W - leaf_w) / 2
    leaf_top = mid_top + (mid_h - leaf_h) / 2 + mid_h * 0.06
    mascot_left = leaf_left + leaf_w * 0.02
    mascot_top = leaf_top + leaf_h * 0.58 - mascot_h

    mascot = img("mascot_home.webp").resize((int(mascot_w * S), int(mascot_h * S)), Image.LANCZOS)
    paste(canvas, mascot, mascot_left, mascot_top)

    play = img("btn_play.webp").resize((int(leaf_w * S), int(leaf_h * S)), Image.LANCZOS)
    paste(canvas, play, leaf_left, leaf_top)

    # ---------- 底部两个按钮 ----------
    gap = 10
    btn_w = (content_w - gap) / 2
    for i, name in enumerate(["btn_daily.webp", "btn_settings.webp"]):
        b = img(name)
        bh = min(bottom_row_h, btn_w * b.height / b.width)
        bw = bh * b.width / b.height
        bx = pad_px + i * (btn_w + gap) + (btn_w - bw) / 2
        by = bottom_top + (bottom_row_h - bh) / 2
        paste(canvas, b.resize((int(bw * S), int(bh * S)), Image.LANCZOS), bx, by)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    canvas.convert("RGB").save(OUT, optimize=True)
    print("saved", OUT, canvas.size)


if __name__ == "__main__":
    build()

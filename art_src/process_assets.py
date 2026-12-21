#!/usr/bin/env python3
"""
SNAKE BLOOM — 启动页 / 主界面 素材处理脚本

作用：
  1. 把 AI 生成的「纯白底单物件」图（art_src/raw/*.png）抠成透明背景；
  2. 从原始设计稿（/tmp/arena-coding-uploads/1.png）里按圆心/半径抠金币、头像；
  3. 统一缩放并压缩成 WebP，输出到 app/src/main/res/drawable-nodpi/。

依赖: python3 -m venv .venv && .venv/bin/pip install pillow
用法: .venv/bin/python art_src/process_assets.py
"""
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art_src", "raw")
OUT = os.path.join(ROOT, "app", "src", "main", "res", "drawable-nodpi")
SCREENSHOT = "/tmp/arena-coding-uploads/1.png"  # 原始设计稿 1672x941
os.makedirs(OUT, exist_ok=True)

MAGIC = (255, 0, 255)


def key_white(src, thresh=42, erode=1, feather=0.8, pad=6):
    """把与画布边缘连通的纯白背景去掉，保留物件内部的白（文字高光、奶白描边等）。"""
    im = Image.open(src).convert("RGB")
    w, h = im.size
    for pt in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)]:
        if im.getpixel(pt) != MAGIC:
            ImageDraw.floodfill(im, pt, MAGIC, thresh=thresh)

    alpha = Image.new("L", (w, h), 255)
    px, src_px = alpha.load(), im.load()
    for y in range(h):
        for x in range(w):
            if src_px[x, y] == MAGIC:
                px[x, y] = 0

    if erode:                              # 收 1px，去掉白边光晕
        alpha = alpha.filter(ImageFilter.MinFilter(2 * erode + 1))
    if feather:                            # 羽化 + 提亮，边缘抗锯齿
        alpha = alpha.filter(ImageFilter.GaussianBlur(feather))
        alpha = alpha.point(lambda v: min(255, int(v * 1.25)))

    rgba = Image.open(src).convert("RGBA")
    rgba.putalpha(alpha)
    bbox = alpha.getbbox()
    if bbox:
        l, t, r, b = bbox
        rgba = rgba.crop((max(0, l - pad), max(0, t - pad), min(w, r + pad), min(h, b + pad)))
    return rgba


def save(img, name, target_w=None, target_h=None):
    """缩放 + 压缩输出。透明大图统一走 WebP(q92)，体积约为 PNG 的 1/6。"""
    if target_w and img.width != target_w:
        img = img.resize((target_w, max(1, round(img.height * target_w / img.width))), Image.LANCZOS)
    elif target_h and img.height != target_h:
        img = img.resize((max(1, round(img.width * target_h / img.height)), target_h), Image.LANCZOS)
    path = os.path.join(OUT, name)
    if name.endswith(".webp"):
        img.save(path, quality=92, method=6)
    else:
        img.save(path, optimize=True)
    print(f"  {name:22s} {img.width}x{img.height}  {os.path.getsize(path) / 1024:7.1f} KB")


def circle_from_screenshot(cx, cy, r, out_size):
    """从原始设计稿里按圆心/半径抠圆形图标（金币、头像）。坐标基于 1672x941 的设计稿。"""
    src = Image.open(SCREENSHOT).convert("RGB")
    img = src.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).convert("RGBA")
    s = img.width
    mask = Image.new("L", (s * 4, s * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
    mask = mask.resize((s, s), Image.LANCZOS)
    img.putalpha(mask)
    return img.resize((out_size, out_size), Image.LANCZOS)


def main():
    print("== 透明化 / 输出 ==")

    # 背景：整张铺满（不透明），1080 宽，由 Compose 端 ContentScale.Crop 裁切
    bg = Image.open(os.path.join(RAW, "bg_home.png")).convert("RGB")
    save(bg, "bg_home.webp", target_w=1080)

    save(key_white(os.path.join(RAW, "logo_home.png")), "logo_home.webp", target_w=1000)
    save(key_white(os.path.join(RAW, "mascot_home.png")), "mascot_home.webp", target_h=760)
    save(key_white(os.path.join(RAW, "btn_play.png")), "btn_play.webp", target_w=1000)
    save(key_white(os.path.join(RAW, "btn_daily.png")), "btn_daily.webp", target_w=560)
    save(key_white(os.path.join(RAW, "btn_settings.png")), "btn_settings.webp", target_w=560)

    # 金币：设计稿中圆心 (1362, 83)、半径 50
    save(circle_from_screenshot(1362, 83, 50, 180), "ic_coin_gold.webp")
    # 头像：设计稿中蓝色头像圆 圆心 (112, 108)、半径 71（奶白外圈在 Compose 里画）
    save(circle_from_screenshot(112, 108, 71, 256), "ic_avatar_bloom.webp")

    print("== done ==")


if __name__ == "__main__":
    main()

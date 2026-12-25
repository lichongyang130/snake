#!/usr/bin/env python3
"""Key out the near-white background from raw generated assets -> transparent PNG.

Strategy: flood-fill from the four corners over pixels that are "white-ish"
(all channels >= threshold, low saturation). This keeps interior whites
(button highlights, cream panels' inner areas are usually not pure white,
and are not connected to the border) intact.
"""
import sys
from pathlib import Path
from PIL import Image

RAW = Path(__file__).parent / "raw"
KEYED = Path(__file__).parent / "keyed"
ASSETS = Path(__file__).parent / "assets"

WHITE_THRESH = 236   # min channel value to count as background-white
SAT_THRESH = 18      # max channel spread to count as white (max-min <= this)


def is_white(px):
    r, g, b = px[:3]
    return min(r, g, b) >= WHITE_THRESH and (max(r, g, b) - min(r, g, b)) <= SAT_THRESH


def key_image(src: Path, dst: Path):
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    pixels = im.load()

    # BFS flood fill from all border pixels that are white
    from collections import deque
    seen = bytearray(w * h)
    q = deque()

    def try_push(x, y):
        idx = y * w + x
        if seen[idx]:
            return
        if is_white(pixels[x, y]):
            seen[idx] = 1
            q.append((x, y))

    for x in range(w):
        try_push(x, 0)
        try_push(x, h - 1)
    for y in range(h):
        try_push(0, y)
        try_push(w - 1, y)

    while q:
        x, y = q.popleft()
        pixels[x, y] = (255, 255, 255, 0)
        if x > 0:
            try_push(x - 1, y)
        if x < w - 1:
            try_push(x + 1, y)
        if y > 0:
            try_push(x, y - 1)
        if y < h - 1:
            try_push(x, y + 1)

    # soften alpha edge slightly: pixels adjacent to transparent that are
    # very light get partial alpha to reduce white fringe
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst)
    return dst


def main():
    only = set(sys.argv[1:])
    srcs = sorted(RAW.glob("*.png")) + sorted(RAW.glob("*.webp"))
    if only:
        srcs = [s for s in srcs if s.stem in only]
    for src in srcs:
        out = KEYED / (src.stem + ".png")
        key_image(src, out)
        # backgrounds skip transparency -> copy as-is to assets/background
        if src.stem.startswith("bg-"):
            final = ASSETS / "background" / (src.stem + ".png")
            final.parent.mkdir(parents=True, exist_ok=True)
            Image.open(src).convert("RGB").save(final, optimize=True)
        else:
            final = ASSETS / _category(src.stem) / (src.stem + ".png")
            final.parent.mkdir(parents=True, exist_ok=True)
            Image.open(out).save(final, optimize=True)
        print(f"keyed {src.name} -> {final}")


def _category(stem: str) -> str:
    if stem.startswith(("btn-", "btn")):
        return "button"
    if stem.startswith(("panel-", "card-", "row-", "tab-", "hud-", "banner-")):
        return "panel"
    if stem.startswith(("bar-", "toggle-", "slider-", "badge-", "progress-")):
        return "widget"
    if stem.startswith(("icon-", "medal-", "rank-")):
        return "icon"
    if stem.startswith(("char-", "skin-", "avatar-")):
        return "character"
    if stem.startswith("logo-"):
        return "logo"
    if stem.startswith("title-"):
        return "title"
    if stem.startswith("prop-"):
        return "prop"
    return "misc"


if __name__ == "__main__":
    main()

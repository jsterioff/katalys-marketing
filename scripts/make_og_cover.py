#!/usr/bin/env python3
"""Render images/og-cover.png, the site's link-preview card (1200 x 630).

Same parts as the home page (DESIGN.md): the black title band with the
wordmark, the headline, and the notice-yellow roll-call board, one square per
House member, drawn from data/roll-call.json in the order home.js uses. The
caption names the vote, so the board reads as a record, not decoration.

Light colours only: a preview sits on chrome we don't control, and a card with
its own solid ground reads on all of it.

Run from the repo root after snapshot_roll_call.py:  python3 scripts/make_og_cover.py
Needs Pillow, fontTools and brotli (the font ships as woff2).
"""
import datetime as dt
import io
import json
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "images" / "og-cover.png"

W, H, MARGIN = 1200, 630, 72
GROUND, INK, INK_2, INK_3 = "#FFFFFF", "#111111", "#3A3D44", "#5B5F68"
FIELD, BAND, BAND_INK_2, SPARK = "#F2E3A6", "#111111", "#C9CCD2", "#FF6200"
SQ = {"Y": "#111111", "N": "#FFFFFF", "NV": "#6E737C"}
ORDER = {"Y": 0, "N": 1, "P": 2, "NV": 3}  # home.js drawBoard

HEADLINE = "See what Congress is doing, and how your own members vote."

_TTF = io.BytesIO()
_f = TTFont(ROOT / "assets" / "fonts" / "public-sans-latin.woff2")
_f.flavor = None
_f.save(_TTF)


def ps(size: int, weight: int) -> ImageFont.FreeTypeFont:
    _TTF.seek(0)
    font = ImageFont.truetype(io.BytesIO(_TTF.read()), size)
    font.set_variation_by_axes([weight])
    return font


def wrap(draw, text, font, max_w):
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if cur and draw.textlength(trial, font=font) > max_w:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    return lines + [cur]


def main() -> None:
    house = json.loads((ROOT / "data" / "roll-call.json").read_text())["house"]
    members = sorted(house["members"], key=lambda m: (ORDER.get(m[1], 3), m[2]))
    t = house["totals"]
    assert len(members) == t["yea"] + t["nay"] + t["present"] + t["not_voting"], "totals disagree with members"

    img = Image.new("RGB", (W, H), GROUND)
    d = ImageDraw.Draw(img)

    # Title band: wordmark with the spark period, tagline right, hairline + heavy rule.
    d.rectangle([0, 0, W, 112], fill=BAND)
    mark = ps(44, 800)
    d.text((MARGIN, 56), "QuorumCivic", font=mark, fill="#FFFFFF", anchor="lm")
    d.text((MARGIN + d.textlength("QuorumCivic", font=mark), 56), ".", font=mark, fill=SPARK, anchor="lm")
    d.text((W - MARGIN, 58), "Hidden in plain sight", font=ps(24, 550), fill=BAND_INK_2, anchor="rm")
    d.rectangle([0, 115, W, 123], fill=BAND)

    # The board: 26 columns of 16 px squares, 3 px gaps, 12 px of field around them.
    cols, sq, gap, pad = 26, 16, 3, 12
    rows = -(-len(members) // cols)
    bw = pad * 2 + cols * sq + (cols - 1) * gap
    bh = pad * 2 + rows * sq + (rows - 1) * gap
    bx, by = W - MARGIN - bw, 163
    d.rectangle([bx, by, bx + bw - 1, by + bh - 1], fill=FIELD, outline=INK)
    for i, m in enumerate(members):
        x = bx + pad + (i % cols) * (sq + gap)
        y = by + pad + (i // cols) * (sq + gap)
        vote = m[1] if m[1] in SQ else "NV"
        d.rectangle([x, y, x + sq - 1, y + sq - 1], fill=SQ[vote],
                    outline=INK if vote == "N" else None, width=2)

    # Caption under the board, naming the vote.
    date = dt.date.fromisoformat(house["date"])
    measure = house["measure"].replace("H R ", "H.R. ")
    d.text((bx, by + bh + 18), "Every member of the House, one square.", font=ps(19, 750), fill=INK)
    d.text((bx, by + bh + 46),
           f"{measure} passed {t['yea']} to {t['nay']}, roll call {house['roll']}, "
           f"{date:%B} {date.day}, {date.year}.",
           font=ps(16, 400), fill=INK_2)

    # Headline left, filling the column beside the board; the footer line at the bottom.
    col_w = bx - 48 - MARGIN
    head = ps(56, 800)
    y = by - 8
    for line in wrap(d, HEADLINE, head, col_w):
        d.text((MARGIN, y), line, font=head, fill=INK)
        y += 62
    d.line([MARGIN, y + 22, MARGIN + col_w, y + 22], fill=INK, width=2)
    d.text((MARGIN, y + 42), "Free for iOS and Android.", font=ps(22, 650), fill=INK)
    d.text((MARGIN, y + 74), "quorumcivic.app", font=ps(22, 400), fill=INK_3)

    img.save(OUT, optimize=True)
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB), board {cols}x{rows}")


if __name__ == "__main__":
    main()

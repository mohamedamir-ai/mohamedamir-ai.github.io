#!/usr/bin/env python3
"""Build-time single-contour extractor for the Arabic word "بيان" from IBM Plex Sans Arabic 600.

Extracts the shaped cursive contours (ن isol + ا fina + ي medi + ب init), mathematically
verifies zero-slope (dy/dx == 0) horizontal rails on both sides of x_cut = 1290 between ي and ب,
strips internal overlap bevels, welds "بيا" into ONE closed contour, and emits a compact
typed TypeScript module (< 4 KB) with zero runtime font parsing and zero U+0640 tatweel.
"""

from __future__ import annotations

from pathlib import Path
from typing import List, Sequence, Tuple

from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONT_PATH = ROOT / "public" / "fonts" / "ibm-plex-sans-arabic-arabic-normal-600.woff2"
OUT_PATH = ROOT / "src" / "lib" / "bayanContour.ts"

# SVG baseline transform: svgY = SVG_BASELINE_Y - fontY
SVG_BASELINE_Y = 780
Y_TOP_FONT = 131
Y_BOT_FONT = 0
X_CUT = 1290

VIEWBOX_W = 2640
VIEWBOX_H = 1060

Point = Tuple[float, float]
# Tuple formats:
#   M: ("M", x, y, shift)
#   L: ("L", x, y, shift)
#   Q: ("Q", cx, cy, ex, ey, shift)
#   Z: ("Z",)
Cmd = tuple


def fmt_num(v: float) -> str:
    r = round(v, 1)
    if abs(r - round(r)) < 1e-6:
        return str(int(round(r)))
    return f"{r:.1f}"


def to_svg_y(font_y: float) -> float:
    return SVG_BASELINE_Y - font_y


def extract_glyph_contours(gs, gname: str, dx: float) -> List[List[Tuple[str, List[Point]]]]:
    pen = DecomposingRecordingPen(gs)
    gs[gname].draw(pen)
    contours: List[List[Tuple[str, List[Point]]]] = []
    cur: List[Tuple[str, List[Point]]] = []
    for cmd, pts in pen.value:
        if cmd == "moveTo":
            p = (pts[0][0] + dx, pts[0][1])
            cur = [("M", [p])]
        elif cmd == "lineTo":
            p = (pts[0][0] + dx, pts[0][1])
            cur.append(("L", [p]))
        elif cmd == "qCurveTo":
            shifted = [(x + dx, y) for (x, y) in pts]
            for ctrl, end in decomposeQuadraticSegment(shifted):
                cur.append(("Q", [ctrl, end]))
        elif cmd == "closePath":
            cur.append(("Z", []))
            contours.append(cur)
            cur = []
        else:
            raise ValueError(f"Unsupported path command in {gname}: {cmd}")
    return contours


def convert_contour(
    contour: Sequence[Tuple[str, List[Point]]],
    shift: int,
) -> List[Cmd]:
    out: List[Cmd] = []
    for op, pts in contour:
        if op == "M":
            out.append(("M", pts[0][0], to_svg_y(pts[0][1]), shift))
        elif op == "L":
            out.append(("L", pts[0][0], to_svg_y(pts[0][1]), shift))
        elif op == "Q":
            out.append(
                (
                    "Q",
                    pts[0][0],
                    to_svg_y(pts[0][1]),
                    pts[1][0],
                    to_svg_y(pts[1][1]),
                    shift,
                )
            )
        elif op == "Z":
            out.append(("Z",))
    return out


def verify_zero_slope_weld(
    alef_c: Sequence[Tuple[str, List[Point]]],
    yeh_c: Sequence[Tuple[str, List[Point]]],
    beh_c: Sequence[Tuple[str, List[Point]]],
) -> None:
    """Assert mathematically that dy/dx == 0 on all 4 transition points around x_cut = 1290."""
    # Top right of yeh before flat bridge: L(997,131) -> ... -> Q((1177,131), (1252,131)) -> L(1290,131)
    yeh_top_q = yeh_c[7]
    assert yeh_top_q[0] == "Q", f"Unexpected yeh top command: {yeh_top_q}"
    assert yeh_top_q[1][0][1] == Y_TOP_FONT and yeh_top_q[1][1] == (1252, Y_TOP_FONT), (
        f"Yeh top rail not flat at y={Y_TOP_FONT}: {yeh_top_q}"
    )

    # Top left of beh after flat bridge: L(1315,131) -> Q((1385,131), (1411.5,145.5))
    beh_top_l = beh_c[2]
    beh_top_q = beh_c[3]
    assert beh_top_l == ("L", [(1315, Y_TOP_FONT)]), f"Unexpected beh top start: {beh_top_l}"
    assert beh_top_q[0] == "Q" and beh_top_q[1][0][1] == Y_TOP_FONT, (
        f"Beh top transition not zero-slope at y={Y_TOP_FONT}: {beh_top_q}"
    )

    # Bottom right of beh before flat bridge: Q((1429,0), (1315,0)) -> L(1263,0)
    beh_bot_q = beh_c[13]
    assert beh_bot_q[0] == "Q" and beh_bot_q[1][0][1] == Y_BOT_FONT and beh_bot_q[1][1] == (1315, Y_BOT_FONT), (
        f"Beh bottom transition not zero-slope at y={Y_BOT_FONT}: {beh_bot_q}"
    )

    # Bottom left of yeh after flat bridge: L(1263,0) -> Q((1186,0), (1145.0,30.0))
    yeh_bot_l = yeh_c[10]
    yeh_bot_q = yeh_c[11]
    assert yeh_bot_l == ("L", [(1263, Y_BOT_FONT)]), f"Unexpected yeh bottom start: {yeh_bot_l}"
    assert yeh_bot_q[0] == "Q" and yeh_bot_q[1][0][1] == Y_BOT_FONT, (
        f"Yeh bottom transition not zero-slope at y={Y_BOT_FONT}: {yeh_bot_q}"
    )

    # Verify alef <-> yeh weld flush at (966, 131) and (939, 0) / (938, 0)
    assert alef_c[0] == ("M", [(938, Y_BOT_FONT)]), f"Unexpected alef start: {alef_c[0]}"
    assert alef_c[8] == ("L", [(966, Y_TOP_FONT)]), f"Unexpected alef top weld: {alef_c[8]}"
    assert yeh_c[1] == ("L", [(966, Y_TOP_FONT)]), f"Unexpected yeh left top weld: {yeh_c[1]}"
    assert yeh_c[15][1][-1] == (939, Y_BOT_FONT), f"Unexpected yeh left bottom weld: {yeh_c[15]}"


def build_cmds() -> tuple[List[Cmd], dict]:
    font = TTFont(FONT_PATH)
    gs = font.getGlyphSet()
    hmtx = font["hmtx"].metrics

    # Exact LTR advance chain (verified 0 GPOS kerning between these glyphs)
    x_noon = 0
    x_alef = x_noon + hmtx["uni0646"][0]
    x_yeh = x_alef + hmtx["uniFE8E"][0]
    x_beh = x_yeh + hmtx["uniFEF4"][0]
    assert (x_noon, x_alef, x_yeh, x_beh) == (0, 682, 966, 1290), (
        f"Unexpected glyph origins: {(x_noon, x_alef, x_yeh, x_beh)}"
    )

    noon_cs = extract_glyph_contours(gs, "uni0646", x_noon)
    alef_cs = extract_glyph_contours(gs, "uniFE8E", x_alef)
    yeh_cs = extract_glyph_contours(gs, "uniFEF4", x_yeh)
    beh_cs = extract_glyph_contours(gs, "uniFE91", x_beh)

    alef_main = alef_cs[0]
    yeh_main = yeh_cs[0]
    beh_main = beh_cs[0]

    verify_zero_slope_weld(alef_main, yeh_main, beh_main)

    # Weld "بيا" into ONE continuous closed contour with exact zero-slope split at x_cut = 1290.
    # Strip internal overlap bevels at x=966 and x=1290.
    welded_beya_font: List[Tuple[str, List[Point], int]] = []

    # 1. Fixed alef outer contour from M(938,0) through L(966,131)
    for op, pts in alef_main[0:9]:
        welded_beya_font.append((op, pts, 0))

    # 2. Fixed yeh top contour from L(997,131) over tooth to Q(..., (1252,131))
    for op, pts in yeh_main[2:8]:
        welded_beya_font.append((op, pts, 0))

    # 3. Exact split point on top flat rail (fixed side, then shifted side)
    welded_beya_font.append(("L", [(X_CUT, Y_TOP_FONT)], 0))
    welded_beya_font.append(("L", [(X_CUT, Y_TOP_FONT)], 1))

    # 4. Shifted beh outer contour from L(1315,131) over tooth and back to Q(..., (1315,0))
    for op, pts in beh_main[2:14]:
        welded_beya_font.append((op, pts, 1))

    # 5. Exact split point on bottom flat rail (shifted side, then fixed side)
    welded_beya_font.append(("L", [(X_CUT, Y_BOT_FONT)], 1))
    welded_beya_font.append(("L", [(X_CUT, Y_BOT_FONT)], 0))

    # 6. Fixed yeh bottom contour from L(1263,0) back to Q(..., (939,0)) and close to (938,0)
    for op, pts in yeh_main[10:16]:
        welded_beya_font.append((op, pts, 0))
    welded_beya_font.append(("Z", [], 0))

    all_cmds: List[Cmd] = []
    # Welded body contour ("بيا")
    for op, pts, shift in welded_beya_font:
        if op == "M":
            all_cmds.append(("M", pts[0][0], to_svg_y(pts[0][1]), shift))
        elif op == "L":
            all_cmds.append(("L", pts[0][0], to_svg_y(pts[0][1]), shift))
        elif op == "Q":
            all_cmds.append(
                (
                    "Q",
                    pts[0][0],
                    to_svg_y(pts[0][1]),
                    pts[1][0],
                    to_svg_y(pts[1][1]),
                    shift,
                )
            )
        elif op == "Z":
            all_cmds.append(("Z",))

    # Fixed yeh dots (2 contours)
    for dot in yeh_cs[1:]:
        all_cmds.extend(convert_contour(dot, 0))

    # Shifted beh dot (1 contour)
    for dot in beh_cs[1:]:
        all_cmds.extend(convert_contour(dot, 1))

    # Fixed noon bowl + dot (2 contours)
    for nc in noon_cs:
        all_cmds.extend(convert_contour(nc, 0))

    # Compute base horizontal ink bounds (at dx = 0)
    xs: List[float] = []
    ys: List[float] = []
    for c in all_cmds:
        if c[0] in ("M", "L"):
            xs.append(c[1])
            ys.append(c[2])
        elif c[0] == "Q":
            xs.extend([c[1], c[3]])
            ys.extend([c[2], c[4]])

    meta = {
        "xMin": min(xs),
        "xMax": max(xs),
        "yMin": min(ys),
        "yMax": max(ys),
        "baseSpan": max(xs) - min(xs),
        "xCut": X_CUT,
        "flatLeft": 1252,
        "flatRight": 1315,
        "yTopSvg": to_svg_y(Y_TOP_FONT),
        "yBottomSvg": to_svg_y(Y_BOT_FONT),
        "viewBoxW": VIEWBOX_W,
        "viewBoxH": VIEWBOX_H,
        "maxStretchUnits": 960,
    }
    return all_cmds, meta


def encode_cmd_array(cmds: Sequence[Cmd]) -> str:
    # Compact tuple representation to keep generated TS strictly < 4 KB.
    # M/L: [op, x, y, shift] (M=0, L=1)
    # Q:   [2, cx, cy, ex, ey, shift]
    # Z:   [3]
    rows: List[str] = []
    for c in cmds:
        op = c[0]
        if op == "M":
            rows.append(f"[0,{fmt_num(c[1])},{fmt_num(c[2])},{c[3]}]")
        elif op == "L":
            rows.append(f"[1,{fmt_num(c[1])},{fmt_num(c[2])},{c[3]}]")
        elif op == "Q":
            rows.append(
                f"[2,{fmt_num(c[1])},{fmt_num(c[2])},{fmt_num(c[3])},{fmt_num(c[4])},{c[5]}]"
            )
        elif op == "Z":
            rows.append("[3]")
    return "[" + ",".join(rows) + "]"


def main() -> None:
    cmds, meta = build_cmds()
    encoded = encode_cmd_array(cmds)
    ts = (
        "// Generated by scripts/extract-bayan-kashida.py from ibm-plex-sans-arabic-arabic-normal-600.woff2.\n"
        "// Single welded closed contour for \u0628\u064a\u0627 + fixed \u0646 + dots; 0 U+0640 tatweel; dy/dx == 0 at xCut.\n"
        "export type BayanCmd =\n"
        "  | readonly [0 | 1, number, number, 0 | 1]\n"
        "  | readonly [2, number, number, number, number, 0 | 1]\n"
        "  | readonly [3];\n"
        "\n"
        "export const BAYAN_META = {\n"
        f'  word: "\\u0628\\u064A\\u0627\\u0646",\n'
        f"  xMin: {fmt_num(meta['xMin'])},\n"
        f"  xMax: {fmt_num(meta['xMax'])},\n"
        f"  baseSpan: {fmt_num(meta['baseSpan'])},\n"
        f"  xCut: {meta['xCut']},\n"
        f"  flatLeft: {meta['flatLeft']},\n"
        f"  flatRight: {meta['flatRight']},\n"
        f"  yTopSvg: {meta['yTopSvg']},\n"
        f"  yBottomSvg: {meta['yBottomSvg']},\n"
        f"  viewBoxW: {meta['viewBoxW']},\n"
        f"  viewBoxH: {meta['viewBoxH']},\n"
        f"  maxStretchUnits: {meta['maxStretchUnits']},\n"
        "} as const;\n"
        "\n"
        f"export const BAYAN_CMDS: readonly BayanCmd[] = {encoded};\n"
    )
    OUT_PATH.write_text(ts, encoding="utf-8")
    size = OUT_PATH.stat().st_size
    assert size < 4096, f"Generated {OUT_PATH} is {size} bytes (>= 4096 limit)"
    print(f"Wrote {OUT_PATH} ({size} bytes), cmds={len(cmds)}, meta={meta}")


if __name__ == "__main__":
    main()

import { BAYAN_CMDS, BAYAN_META } from "./bayanContour";

export interface BayanKashidaGeometry {
  word: string;
  pathD: string;
  viewBox: string;
  viewBoxWidth: number;
  viewBoxHeight: number;
  stretchPct: number;
  stretchUnits: number;
  stretchPx: number;
  xCutSvg: number;
  yTopSvg: number;
  yBottomSvg: number;
  flatLeftSvg: number;
  flatRightSvg: number;
  pathCount: 1;
  tatweelCount: 0;
}

const RENDERED_SVG_HEIGHT_PX = 88;

function fmt(n: number): string {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/**
 * Generates ONE single closed SVG <path d="..."> for "بيان" from the build-time
 * IBM Plex Sans Arabic 600 contour table. Vertices with shift=0 stay fixed;
 * vertices with shift=1 translate horizontally along the dy/dx === 0 flat rail.
 * Strictly zero U+0640 tatweel characters in output or DOM text.
 */
export function buildBayanKashidaSvg(stretchPct: number): BayanKashidaGeometry {
  const clampedPct = Math.max(0, Math.min(100, Number.isFinite(stretchPct) ? stretchPct : 0));
  const dx = Math.round((clampedPct / 100) * BAYAN_META.maxStretchUnits * 10) / 10;

  const totalSpan = BAYAN_META.baseSpan + dx;
  const originOffsetX = (BAYAN_META.viewBoxW - totalSpan) / 2 - BAYAN_META.xMin;

  const parts: string[] = [];
  for (const cmd of BAYAN_CMDS) {
    if (cmd[0] === 0) {
      parts.push(`M${fmt(cmd[1] + originOffsetX + cmd[3] * dx)} ${fmt(cmd[2])}`);
    } else if (cmd[0] === 1) {
      parts.push(`L${fmt(cmd[1] + originOffsetX + cmd[3] * dx)} ${fmt(cmd[2])}`);
    } else if (cmd[0] === 2) {
      const shiftX = originOffsetX + cmd[5] * dx;
      parts.push(
        `Q${fmt(cmd[1] + shiftX)} ${fmt(cmd[2])} ${fmt(cmd[3] + shiftX)} ${fmt(cmd[4])}`,
      );
    } else {
      parts.push("Z");
    }
  }

  const scale = RENDERED_SVG_HEIGHT_PX / BAYAN_META.viewBoxH;

  return {
    word: BAYAN_META.word,
    pathD: parts.join(""),
    viewBox: `0 0 ${BAYAN_META.viewBoxW} ${BAYAN_META.viewBoxH}`,
    viewBoxWidth: BAYAN_META.viewBoxW,
    viewBoxHeight: BAYAN_META.viewBoxH,
    stretchPct: clampedPct,
    stretchUnits: dx,
    stretchPx: Number((dx * scale).toFixed(1)),
    xCutSvg: Number((BAYAN_META.xCut + originOffsetX).toFixed(1)),
    yTopSvg: BAYAN_META.yTopSvg,
    yBottomSvg: BAYAN_META.yBottomSvg,
    flatLeftSvg: Number((BAYAN_META.flatLeft + originOffsetX).toFixed(1)),
    flatRightSvg: Number((BAYAN_META.flatRight + dx + originOffsetX).toFixed(1)),
    pathCount: 1,
    tatweelCount: 0,
  };
}

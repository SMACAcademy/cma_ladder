/** V11 drawing: how fast the NPV falls when one factor moves against the firm. A steep line reaches nil soon. */
import { toDecimals } from '@/engine/math/round';

export interface Slope {
  label: string;
  /** Change, in per cent, at which the NPV is nil. */
  margin: number;
}
const [LEFT, NIL, PER_LAKH, PER_CENT] = [50, 140, 8, 14] as const;
const r = (n: number) => Math.round(n * 10) / 10;

/** Lines end where the NPV is `below` lakhs under nil. Give the steepest one first. */
export function marginLines(npv: number, slopes: readonly Slope[], below = 6): string {
  const x = (pct: number) => LEFT + pct * PER_CENT;
  const y = (v: number) => NIL - v * PER_LAKH;
  const text = (px: number, py: number, s: string, anchor: string, bold = false) => `<text x="${r(px)}" y="${r(py)}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const line = (x1: number, y1: number, x2: number, y2: number, w: number) => `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="currentColor" stroke-width="${w}"/>`;
  const parts = slopes.flatMap(({ label, margin }, i) => {
    const last = i === slopes.length - 1;
    const end = (margin * (npv + below)) / npv;
    return [line(x(0), y(npv), x(end), y(-below), 1.8), last ? text(x(margin) + 6, NIL - 8, `${toDecimals(margin, 1)}%`, 'start', true) : text(x(margin) - 6, NIL + 16, `${toDecimals(margin, 1)}%`, 'end', true), text(x(end), y(-below) + 16, label, 'middle')];
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 356 226"><g fill="currentColor" font-size="12">${[
    text(LEFT - 6, 14, 'NPV as planned', 'start'),
    text(LEFT - 7, NIL + 4, 'nil', 'end'),
    line(LEFT, y(npv) - 4, LEFT, y(-below), 1),
    line(LEFT, NIL, 348, NIL, 1),
    ...parts,
    text(198, 220, 'change against the firm', 'middle'),
  ].join('')}</g></svg>`;
}

/** V29 drawing: the risk of a fund of equal holdings falls towards a floor. Drawn in the colour of the text. */
import { toDecimals } from '@/engine/math/round';

/** `risk(n)` is the standard deviation with n holdings, `floor` the part that stays. */
export function fallingRisk(risk: (n: number) => number, floor: number): string {
  const [left, right, base, high] = [58, 400, 210, 20];
  const x = (n: number) => left + ((n - 1) / 29) * (right - left);
  const y = (r: number) => base - (r / 32) * (base - high);
  const t = (a: number, b: number, s: string, more = '') => `<text x="${Math.round(a)}" y="${Math.round(b)}"${more}>${s}</text>`;
  const line = (a: number, b: number, c: number, d: number, more = '') => `<line x1="${toDecimals(a, 1)}" y1="${toDecimals(b, 1)}" x2="${toDecimals(c, 1)}" y2="${toDecimals(d, 1)}" stroke="currentColor"${more}/>`;
  const points = Array.from({ length: 30 }, (_, i) => `${toDecimals(x(i + 1), 1)},${toDecimals(y(risk(i + 1)), 1)}`).join(' ');
  const middle = ' text-anchor="middle"';
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 262"><g fill="currentColor" font-size="12">',
    line(left, high - 8, left, base),
    line(left, base, right + 8, base),
    `<polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    line(left, y(floor), right, y(floor), ' stroke-dasharray="5 4"'),
    ...[0, 10, 20, 30].map((r) => t(left - 8, y(r) + 4, `${r}%`, ' text-anchor="end"')),
    ...[1, 5, 10, 20, 30].map((n) => t(x(n), base + 17, String(n), middle)),
    t((left + right) / 2, base + 38, 'Number of equal holdings', middle),
    t(x(9), y(risk(9)) - 16, 'Risk of the fund'),
    t(x(9), y(floor) + 20, `Floor of ${toDecimals(floor, 0)}%: what all have in common`, ''),
    '</g></svg>',
  ].join('');
}

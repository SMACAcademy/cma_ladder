/** R10 drawings: a rate path under a cap, and the cost of a loan with each tool. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${toDecimals(x, 1)}" y="${toDecimals(y, 1)}"${more}>${s}</text>`;
const MIDDLE = ' text-anchor="middle"';
const END = ' text-anchor="end"';
const line = (x1: number, y1: number, x2: number, y2: number, more = ' stroke-width="1.5"') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;

/** Reference rate of each half-year as steps, with the part above the cap shaded. */
export function pathPicture(rates: readonly number[], cap: number): string {
  const x = (i: number) => 60 + i * 95;
  const y = (r: number) => 190 - (r - 7) * 75;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 246">',
    line(60, 24, 60, 190) + line(60, 190, 440, 190),
    ...rates.map((r, i) => (r > cap ? `<rect x="${x(i)}" y="${toDecimals(y(r), 1)}" width="95" height="${toDecimals(y(cap) - y(r), 1)}" fill="currentColor" fill-opacity="0.2"/>` : '')),
    ...rates.map((r, i) => line(x(i), y(r), x(i + 1), y(r), ' stroke-width="2.5"')),
    line(60, y(cap), 440, y(cap), ' stroke-width="1.5" stroke-dasharray="7 4"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Reference rate, % a year'),
    t(448, y(cap) + 4, `Cap ${toDecimals(cap, 1)}`),
    ...rates.map((r, i) => t(x(i) + 47, y(r) + (r > cap ? -8 : 18), toDecimals(r, 1), MIDDLE)),
    ...rates.map((_, i) => t(x(i) + 47, 208, `Half-year ${i + 1}`, MIDDLE)),
    t(250, 236, 'Shaded: what the cap pays for', MIDDLE),
    '</g></svg>',
  ].join('');
}

export interface Costs { margin: number; swap: number; cap: number; capPremium: number; top: number; floor: number; collarPremium: number }
/** Cost of the loan against the reference rate, for swap, cap and collar. */
export function toolsPicture(c: Costs): string {
  const [lo, hi] = [5, 10];
  const x = (r: number) => 56 + (r - lo) * 62;
  const y = (cost: number) => 250 - (cost - 6) * 46;
  const path = (points: readonly (readonly [number, number])[], more: string) => `<polyline points="${points.map(([a, b]) => `${toDecimals(x(a), 1)},${toDecimals(y(b), 1)}`).join(' ')}" fill="none" stroke="currentColor"${more}/>`;
  const [m, p, q] = [c.margin, c.capPremium, c.collarPremium];
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300">',
    line(56, 24, 56, 250) + line(56, 250, 366, 250),
    path([[lo, c.swap + m], [hi, c.swap + m]], ' stroke-width="1.5" stroke-dasharray="3 3"'),
    path([[lo, lo + m + p], [c.cap, c.cap + m + p], [hi, c.cap + m + p]], ' stroke-width="2.5"'),
    path([[lo, c.floor + m + q], [c.floor, c.floor + m + q], [c.top, c.top + m + q], [hi, c.top + m + q]], ' stroke-width="1.5" stroke-dasharray="9 4"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Cost of the loan, % a year'),
    t(374, y(c.cap + m + p) - 2, `Cap ${toDecimals(c.cap + m + p, 2)}`),
    t(374, y(c.top + m + q) + 8, `Collar ${toDecimals(c.top + m + q, 2)}`),
    t(374, y(c.swap + m) + 8, `Swap ${toDecimals(c.swap + m, 2)}`),
    ...[6, 7, 8, 9, 10].map((v) => t(48, y(v) + 4, String(v), END)),
    ...[5, 6, 7, 8, 9, 10].map((r) => t(x(r), 266, String(r), MIDDLE)),
    t(211, 290, 'Reference rate, %', MIDDLE),
    '</g></svg>',
  ].join('');
}

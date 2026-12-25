/** V26 drawings: two ways to the same end, and what is left of the return of an index. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${toDecimals(x, 1)}" y="${toDecimals(y, 1)}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;
const MIDDLE = ' text-anchor="middle"';
const END = ' text-anchor="end"';

/** NAVs of two schemes at the end of the years 0 to 5. */
export function twoWays(a: readonly number[], b: readonly number[]): string {
  const x = (i: number) => 54 + i * 66;
  const h = (v: number) => 232 - (v - 15) * 8;
  const way = (v: readonly number[], more: string) => `<polyline fill="none" stroke="currentColor" stroke-width="2"${more} points="${v.map((y, i) => `${toDecimals(x(i), 1)},${toDecimals(h(y), 1)}`).join(' ')}"/>`;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 276">',
    line(54, 24, 54, 232, ' stroke-width="1.5"') + line(54, 232, 400, 232, ' stroke-width="1.5"'),
    ...[20, 30, 40].map((v) => line(54, h(v), 400, h(v), ' stroke-opacity="0.2"')),
    way(a, '') + way(b, ' stroke-dasharray="7 4"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'NAV in rupees'),
    ...[20, 30, 40].map((v) => t(46, h(v) + 4, String(v), END)),
    ...a.map((_, i) => t(x(i), 248, String(i), MIDDLE)),
    t(219, 268, 'End of year', MIDDLE),
    t(238, 200, 'Scheme B, dashed') + t(206, 92, 'Scheme A, full line', END),
    '</g></svg>',
  ].join('');
}

/** From the return of the index to that of the holder: each cost takes a slice. */
export function lagPicture(parts: readonly (readonly [string, number])[], index: number): string {
  // Drawn from 13% on, so that small slices can be seen.
  const base = 13;
  const w = (v: number) => (v - base) * 210;
  let left = index;
  const rows = parts.map(([name, cost], i) => {
    const y = 74 + i * 38;
    const from = left;
    left -= cost;
    return `<rect x="${toDecimals(150 + w(left), 1)}" y="${y}" width="${toDecimals(w(from) - w(left), 1)}" height="22" fill="currentColor" fill-opacity="0.35" stroke="currentColor"/>`
      + `<g fill="currentColor" font-size="12">${t(8, y + 15, name)}${t(150 + w(left) - 7, y + 15, `−${toDecimals(cost, 2)}`, END)}</g>`;
  });
  const bar = (y: number, v: number, name: string) => `<rect x="150" y="${y}" width="${toDecimals(w(v), 1)}" height="22" fill="currentColor" fill-opacity="0.12" stroke="currentColor"/><g fill="currentColor" font-size="12">${t(8, y + 15, name)}${t(158, y + 15, `${toDecimals(v, 2)}%`)}</g>`;
  const last = 74 + parts.length * 38;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 ${last + 50}">`,
    bar(36, index, 'Index, dividends in'),
    ...rows,
    bar(last, left, 'Holder of the fund'),
    `<g fill="currentColor" font-size="12">${t(8, 16, 'One year of an index fund. The bars start at 13%.')}</g>`,
    '</svg>',
  ].join('');
}

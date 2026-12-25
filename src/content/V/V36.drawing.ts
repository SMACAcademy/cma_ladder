/** V36 drawings: from the return of the benchmark to that of the manager, and the bent line of somebody who times well. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${toDecimals(x, 1)}" y="${toDecimals(y, 1)}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;
const MIDDLE = ' text-anchor="middle"';
const END = ' text-anchor="end"';
const sign = (x: number) => `${x < 0 ? '−' : '+'}${toDecimals(Math.abs(x), 2)}`;

/** Steps from the benchmark to the portfolio. The bars start at `base`. */
export function steps(from: number, moves: readonly (readonly [string, number])[], base: number): string {
  const y = (v: number) => 214 - (v - base) * 42;
  const x = (i: number) => 14 + i * 82;
  const bar = (i: number, a: number, b: number, fill: number) => `<rect x="${x(i)}" y="${toDecimals(y(Math.max(a, b)), 1)}" width="70" height="${toDecimals(Math.abs(y(a) - y(b)), 1)}" fill="currentColor" fill-opacity="${fill}" stroke="currentColor"/>`;
  const name = (i: number, s: string) => t(x(i) + 35, 232, s, MIDDLE);
  let at = from;
  const mid = moves.map(([label, m], i) => {
    const old = at;
    at += m;
    return bar(i + 1, old, at, 0.35) + `<g fill="currentColor" font-size="12">${t(x(i + 1) + 35, y(Math.max(old, at)) - 6, sign(m), MIDDLE)}${name(i + 1, label)}</g>`;
  });
  const last = moves.length + 1;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x(last) + 84} 244">`,
    bar(0, base, from, 0.12) + mid.join('') + bar(last, base, at, 0.12),
    line(8, y(base), x(last) + 76, y(base)),
    '<g fill="currentColor" font-size="12">',
    t(x(0) + 35, y(from) - 6, `${toDecimals(from, 2)}%`, MIDDLE) + name(0, 'Benchmark'),
    t(x(last) + 35, y(at) - 6, `${toDecimals(at, 2)}%`, MIDDLE) + name(last, 'Own'),
    t(8, 14, `Return of the year. The bars start at ${toDecimals(base, 0)}%.`),
    '</g></svg>',
  ].join('');
}

/** Extra return of the fund against that of the market: a straight line, and one with a second beta for rising markets. */
export function bentLine(low: number, high: number): string {
  const [cx, cy] = [200, 150];
  const u = 80;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 262">',
    line(30, cy, 390, cy) + line(cx, 20, cx, 240),
    `<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${cx - 1.9 * u},${toDecimals(cy + 1.9 * u * low, 1)} ${cx},${cy} ${toDecimals(cx + 1.05 * u, 1)},${toDecimals(cy - 1.05 * u * high, 1)}"/>`,
    line(cx, cy, cx + 1.9 * u, cy - 1.9 * u * low, ' stroke-width="1.5" stroke-dasharray="6 4"'),
    '<g fill="currentColor" font-size="12">',
    t(cx + 8, 252, 'Market less bills'),
    t(cx - 8, 28, 'Fund less bills', END),
    t(cx + 1.05 * u + 8, cy - 1.05 * u * high + 4, `Beta ${toDecimals(high, 1)}: timer`),
    t(388, cy - 1.9 * u * low - 12, `Beta ${toDecimals(low, 1)}`, END),
    t(cx - 14, cy + 1.9 * u * low + 20, `Falling market: beta ${toDecimals(low, 1)}`, END),
    '</g></svg>',
  ].join('');
}

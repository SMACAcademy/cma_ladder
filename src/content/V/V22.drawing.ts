/** V22 drawings: the curve of price against yield with its straight line, and the price of a convertible against the share. */
import { bondFlows, worthOf } from '@/engine/investment/bonds';
import { changeOf, macaulay, modified } from '@/engine/investment/duration';
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;
const curve = (points: readonly (readonly [number, number])[], more = '') =>
  `<polyline fill="none" stroke="currentColor" stroke-width="2"${more} points="${points.map(([x, y]) => `${toDecimals(x, 1)},${toDecimals(y, 1)}`).join(' ')}"/>`;
const MIDDLE = ' text-anchor="middle"';

/** A bond of twenty years at 8%: true prices for yields from 3% to 16%, and the line that duration draws at 8%. */
export function bendPicture(): string {
  const flows = bondFlows(80, 1000, 20);
  const x = (y: number) => 56 + (y - 3) * 26;
  const h = (price: number) => 250 - (price - 300) * 0.148;
  const m = modified(macaulay(flows, 8), 8);
  const straight = (y: number) => 1000 * (1 + changeOf(m, y - 8) / 100);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 286">',
    line(56, 22, 56, 250, ' stroke-width="1.5"') + line(56, 250, 410, 250, ' stroke-width="1.5"'),
    curve(Array.from({ length: 27 }, (_, i) => 3 + i / 2).map((y) => [x(y), h(worthOf(flows, y))] as const)),
    line(x(3.6), h(straight(3.6)), x(14.4), h(straight(14.4)), ' stroke-dasharray="7 4" stroke-width="1.5"'),
    `<circle cx="${x(8)}" cy="${toDecimals(h(1000), 1)}" r="4" fill="currentColor"/>`,
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Price in rupees'),
    t(50, 150, '1,000', ' text-anchor="end"'),
    t(210, 118, 'True price: a curve') + t(300, 176, 'Above the line') + t(120, 226, 'By duration: a line'),
    t(x(4), 266, '4%', MIDDLE) + t(x(8), 266, '8%', MIDDLE) + t(x(12), 266, '12%', MIDDLE) + t(x(16), 266, '16%', MIDDLE),
    t(150, 282, 'Yield to maturity'),
    '</g></svg>',
  ].join('');
}

/** Worth as shares, worth as a plain bond, and the price above both, against the share price. */
export function convertiblePicture(): string {
  const x = (share: number) => 56 + share * 1.7;
  const h = (v: number) => 250 - v * 0.135;
  const floor = 848;
  // Eases from the plain bond to the shares: the premium is largest where both are worth the same.
  const price = (s: number) => { const gap = 8 * s - floor; return floor + (gap + Math.sqrt(gap * gap + 90_000)) / 2; };
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 286">',
    line(56, 22, 56, 250, ' stroke-width="1.5"') + line(56, 250, 416, 250, ' stroke-width="1.5"'),
    curve(Array.from({ length: 34 }, (_, i) => i * 6).map((s) => [x(s), h(price(s))] as const)),
    line(x(0), h(floor), x(204), h(floor), ' stroke-dasharray="7 4" stroke-width="1.5"'),
    line(x(0), h(0), x(204), h(8 * 204), ' stroke-dasharray="2 4" stroke-width="1.5"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Worth of one bond'),
    t(150, 92, 'Market price'), t(262, 156, 'As a plain bond'), t(140, 218, 'As shares'),
    t(150, 270, 'Price of the share'),
    '</g></svg>',
  ].join('');
}

/** V21 drawings: prices on their way to face value, and the four shapes of the yield curve. Drawn in the colour of the text. */
import { bondPrice } from '@/engine/investment/bonds';
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${more}/>`;
const curve = (points: readonly (readonly [number, number])[], more = '') =>
  `<polyline fill="none" stroke="currentColor" stroke-width="2"${more} points="${points.map(([x, y]) => `${x},${toDecimals(y, 1)}`).join(' ')}"/>`;
const MIDDLE = ' text-anchor="middle"';

/** Three bonds of ten years at a yield that stays at 10%: coupon rates of 12%, 10% and 8%. */
export function pathPicture(): string {
  const x = (year: number) => 60 + year * 32;
  const y = (price: number) => 142 - (price - 1000) * 0.72;
  const path = (coupon: number, more = '') => curve(Array.from({ length: 11 }, (_, i) => [x(i), y(i === 10 ? 1000 : bondPrice(coupon, 1000, 10, 10 - i))] as const), more);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 288">',
    line(60, 22, 60, 252, ' stroke-width="1.5"') + line(60, 252, 400, 252, ' stroke-width="1.5"'),
    path(120) + path(100, ' stroke-dasharray="7 4"') + path(80),
    `<circle cx="${x(10)}" cy="${y(1000)}" r="4" fill="currentColor"/>`,
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Price just after each coupon, in rupees'),
    t(52, 58, '1,123', ' text-anchor="end"') + t(52, 146, '1,000', ' text-anchor="end"') + t(52, 235, '877', ' text-anchor="end"'),
    t(196, 66, 'Coupon rate 12%') + t(82, 132, 'Coupon rate 10%') + t(196, 226, 'Coupon rate 8%'),
    t(x(0), 268, '0', MIDDLE) + t(x(5), 268, '5', MIDDLE) + t(x(10), 268, '10', MIDDLE),
    t(110, 284, 'Years since the issue, at a yield of 10%'),
    '</g></svg>',
  ].join('');
}

/** Yield against years to run, in four shapes from the same one-year rate. */
export function shapesPicture(): string {
  const at = (f: (z: number) => number) => Array.from({ length: 21 }, (_, i) => [50 + i * 13, 128 - f(i / 20)] as const);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 250">',
    line(50, 22, 50, 214, ' stroke-width="1.5"') + line(50, 214, 400, 214, ' stroke-width="1.5"'),
    curve(at((z) => 82 * (1 - Math.exp(-2.6 * z)) / (1 - Math.exp(-2.6)))),
    curve(at(() => 0), ' stroke-dasharray="7 4"'),
    curve(at((z) => -66 * (1 - Math.exp(-2.2 * z)) / (1 - Math.exp(-2.2)))),
    curve(at((z) => 40 * Math.sin(Math.PI * z) - 32 * z * z), ' stroke-dasharray="2 4"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Yield a year'),
    t(320, 50, 'Rising') + t(320, 132, 'Flat') + t(320, 166, 'Humped') + t(320, 198, 'Falling'),
    t(130, 236, 'Years to run, short to long'),
    '</g></svg>',
  ].join('');
}

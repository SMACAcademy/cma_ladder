/** V25 drawings: what is left for the holders, and two years with very different sums at work. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${toDecimals(y, 1)}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;
const box = (x: number, y: number, w: number, h: number, fill = 0) => `<rect x="${x}" y="${toDecimals(y, 1)}" width="${w}" height="${toDecimals(h, 1)}" fill="currentColor" fill-opacity="${fill}" stroke="currentColor" stroke-width="1.5"/>`;
const MIDDLE = ' text-anchor="middle"';

/** Assets on the left, debts and net assets on the right. The scale is broken for the small parts, and the words say so. */
export function navPicture(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 262">',
    box(20, 34, 170, 118, 0.12) + box(20, 152, 170, 34) + box(20, 186, 170, 24, 0.12) + box(20, 210, 170, 28),
    box(240, 34, 170, 28) + box(240, 62, 170, 176, 0.12),
    '<g fill="currentColor" font-size="12">',
    t(105, 22, 'What the scheme owns', MIDDLE) + t(325, 22, 'Whose it is', MIDDLE),
    t(105, 96, 'Shares, market price', MIDDLE) + t(105, 173, 'Bonds, market price', MIDDLE) + t(105, 202, 'Interest earned', MIDDLE) + t(105, 228, 'Cash', MIDDLE),
    t(325, 52, 'Debts and fees due', MIDDLE) + t(325, 140, 'Net assets', MIDDLE) + t(325, 160, '÷ number of units', MIDDLE) + t(325, 180, '= NAV', MIDDLE),
    t(105, 255, 'Heights are not to scale', MIDDLE),
    '</g></svg>',
  ].join('');
}

/** Worth of the holding at the start and end of both years, in thousands of rupees. */
export function flowsPicture(worths: readonly [number, number, number, number]): string {
  const base = 226;
  const h = (v: number) => v * 0.42;
  const xs = [70, 126, 256, 312] as const;
  const bars = worths.map((v, i) => box(xs[i] as number, base - h(v), 48, h(v), i % 2 === 0 ? 0 : 0.18)).join('');
  const words = worths.map((v, i) => t((xs[i] as number) + 24, base - h(v) - 6, `${v}`, MIDDLE)).join('');
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 282">',
    bars + line(40, base, 400, base, ' stroke-width="1.5"'),
    '<g fill="currentColor" font-size="12">',
    t(10, 16, 'Worth of the holding, ₹ thousand'),
    words,
    t(94, 243, 'start', MIDDLE) + t(150, 243, 'end', MIDDLE) + t(280, 243, 'start', MIDDLE) + t(336, 243, 'end', MIDDLE),
    t(122, 264, 'Year 1: +20%', MIDDLE) + t(308, 264, 'Year 2: −10%', MIDDLE),
    '</g></svg>',
  ].join('');
}

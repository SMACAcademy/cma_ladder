/** V35 drawings: funds against the line of the market, and the extra return of a fund in three parts. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${toDecimals(x, 1)}" y="${toDecimals(y, 1)}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;
const MIDDLE = ' text-anchor="middle"';
const END = ' text-anchor="end"';

export interface Dot { name: string; r: number; sd: number; dx: number; dy: number }

/** Return and total risk: the line from the risk-free rate through the market, and two funds. */
export function marketLine(free: number, market: { r: number; sd: number }, funds: readonly Dot[]): string {
  const x = (sd: number) => 50 + sd * 12;
  const y = (r: number) => 236 - (r - 4) * 15;
  const slope = (market.r - free) / market.sd;
  const dot = (sd: number, r: number) => `<circle cx="${toDecimals(x(sd), 1)}" cy="${toDecimals(y(r), 1)}" r="4" fill="currentColor"/>`;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 282">',
    line(50, 26, 50, 236, ' stroke-width="1.5"') + line(50, 236, 400, 236, ' stroke-width="1.5"'),
    line(x(0), y(free), x(28), y(free + 28 * slope), ' stroke-width="2"'),
    dot(market.sd, market.r) + funds.map((f) => dot(f.sd, f.r)).join(''),
    ...funds.map((f) => line(x(f.sd), y(f.r), x(f.sd), y(free + f.sd * slope), ' stroke-dasharray="4 3"')),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Return in per cent'),
    ...[6, 10, 14, 18].map((v) => t(42, y(v) + 4, String(v), END)),
    ...[10, 20].map((v) => t(x(v), 252, String(v), MIDDLE)),
    t(225, 274, 'Standard deviation in per cent', MIDDLE),
    t(x(market.sd) - 8, y(market.r) - 8, 'Market', END),
    ...funds.map((f) => t(x(f.sd) + f.dx, y(f.r) + f.dy, f.name)),
    '</g></svg>',
  ].join('');
}

/** What a fund earned above bills, beside what it had to earn. */
export function splitPicture(parts: { market: number; spread: number; net: number }): string {
  const x = (v: number) => 20 + v * 32;
  const earned = parts.market + parts.spread + parts.net;
  const box = (from: number, to: number, y: number, fill: number) => `<rect x="${toDecimals(x(from), 1)}" y="${y}" width="${toDecimals(x(to) - x(from), 1)}" height="30" fill="currentColor" fill-opacity="${fill}" stroke="currentColor"/>`;
  const need = parts.market + parts.spread;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 204">',
    box(0, earned, 32, 0.12),
    box(0, parts.market, 98, 0.35) + box(parts.market, need, 98, 0.2),
    line(x(earned), 62, x(earned), 160, ' stroke-dasharray="4 3"') + line(x(need), 128, x(need), 160, ' stroke-dasharray="4 3"'),
    '<g fill="currentColor" font-size="12">',
    t(20, 24, 'Earned above bills'),
    t(28, 52, `${toDecimals(earned, 2)} points`),
    t(20, 90, 'To be earned for all risk'),
    t(28, 118, `Market risk ${toDecimals(parts.market, 2)}`),
    t(x(parts.market) + 8, 118, `Not spread ${toDecimals(parts.spread, 2)}`),
    t(x(need), 180, `Missing: ${toDecimals(Math.abs(parts.net), 2)}`, END),
    '</g></svg>',
  ].join('');
}

/** V30 drawing: the curve of risky mixtures and the line from the risk-free rate that touches it. Drawn in the colour of the text. */
import { toDecimals } from '@/engine/math/round';

export interface Spot { risk: number; ret: number }

/** `curve` runs from Share P to Share Q; `safe` is the rate without risk; `best` the point of touch; `least` the calmest mixture. */
export function touchingLine(curve: readonly Spot[], safe: number, best: Spot, least: Spot): string {
  const [left, base] = [56, 226];
  const x = (r: number) => left + r * 11;
  const y = (e: number) => base - (e - 4) * 16;
  const f = (n: number) => toDecimals(n, 1);
  const t = (a: number, b: number, s: string, more = '') => `<text x="${Math.round(a)}" y="${Math.round(b)}"${more}>${s}</text>`;
  const line = (a: number, b: number, c: number, d: number, more = '') => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="currentColor"${more}/>`;
  const dot = (p: Spot) => `<circle cx="${f(x(p.risk))}" cy="${f(y(p.ret))}" r="4"/>`;
  const [end, middle, bold] = [' text-anchor="end"', ' text-anchor="middle"', ' font-weight="700"'];
  const [p, q] = [curve[0] as Spot, curve[curve.length - 1] as Spot];
  const slope = (best.ret - safe) / best.risk;
  const far = 30;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 278"><g fill="currentColor" font-size="12">',
    line(left, 14, left, base),
    line(left, base, 408, base),
    `<polyline points="${curve.map((c) => `${f(x(c.risk))},${f(y(c.ret))}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    line(left, y(safe), x(far), y(safe + slope * far), ' stroke-width="1.5" stroke-dasharray="7 4"'),
    ...[p, q, best, least].map(dot),
    ...[6, 10, 14].map((e) => t(left - 8, y(e) + 4, `${e}%`, end)),
    ...[0, 10, 20, 30].map((r) => t(x(r), base + 17, `${r}%`, middle)),
    t((left + 408) / 2, base + 38, 'Standard deviation', middle),
    t(left + 8, 18, 'Expected return'),
    t(x(p.risk) + 9, y(p.ret) + 9, 'P', bold),
    t(x(q.risk) + 10, y(q.ret) + 5, 'Q', bold),
    t(x(best.risk) - 8, y(best.ret) - 9, 'M', end + bold),
    t(x(least.risk) - 8, y(least.ret) + 16, 'L', end + bold),
    t(x(4), y(safe + slope * 4) - 24, 'Lending', middle),
    t(x(21), y(safe + slope * 21) - 12, 'Borrowing', end),
    t(x(19), y(8.4), 'M: best risky mixture'),
    t(x(19), y(8.4) + 18, 'L: least risk'),
    t(x(19), y(8.4) + 36, 'P, Q: the two shares'),
    '</g></svg>',
  ].join('');
}

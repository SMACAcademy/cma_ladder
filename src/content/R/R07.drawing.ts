/** R07 drawing: the value of a call today above its pay-off on the last day, with the slope at one share price. */
import { greeks, type Market } from '@/engine/markets/optionModels';
import { toDecimals } from '@/engine/math/round';

const n1 = (x: number) => toDecimals(x, 1);

export function valueCurve(m: Market, from: number, to: number): string {
  const [x0, x1, base, top] = [24, 414, 232, 30];
  const most = to - m.strike + 6;
  const x = (s: number) => x0 + ((s - from) * (x1 - x0)) / (to - from);
  const y = (v: number) => base - (v * (base - top)) / most;
  const line = (a: readonly [number, number], b: readonly [number, number], more = '') => `<line x1="${n1(x(a[0]))}" y1="${n1(y(a[1]))}" x2="${n1(x(b[0]))}" y2="${n1(y(b[1]))}" stroke="currentColor"${more}/>`;
  const value = (s: number) => greeks('call', { ...m, spot: s });
  const here = value(m.spot);
  const at = (s: number) => here.value + here.delta * (s - m.spot);
  const points = Array.from({ length: 25 }, (_, i) => from + ((to - from - 14) * i) / 24);
  const word = (px: number, py: number, text: string, more = '') => `<text x="${n1(px)}" y="${n1(py)}"${more}>${text}</text>`;
  const lines = [
    line([from, 0], [to, 0]),
    `<line x1="${x0}" y1="${base}" x2="${x0}" y2="${top}" stroke="currentColor"/>`,
    line([m.strike, 0], [to, to - m.strike], ' stroke-width="1.5" stroke-dasharray="6 4"'),
    `<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${points.map((s) => `${n1(x(s))},${n1(y(value(s).value))}`).join(' ')}"/>`,
    line([m.spot - 62, at(m.spot - 62)], [m.spot + 38, at(m.spot + 38)]),
    `<circle cx="${n1(x(m.spot))}" cy="${n1(y(here.value))}" r="4" fill="currentColor"/>`,
    line([m.spot, 0], [m.spot, m.spot - m.strike - 3], ' stroke-dasharray="2 3"'),
  ];
  const mid = ' text-anchor="middle"';
  const words = [
    word(x0, 16, 'Value of the call (₹)', ' font-weight="bold"'),
    word(x(m.strike), base + 18, `X = ${m.strike}`, mid),
    word(x(m.spot) + 8, base + 18, `${m.spot}`, mid),
    word(x1, base + 36, 'Share price (₹)', ' text-anchor="end"'),
    word(x(m.spot) - 10, y(here.value) - 10, `${toDecimals(here.value, 2)}`, ' text-anchor="end"'),
    word(x0 + 20, y(100), 'Value today (thick)'),
    word(x0 + 20, y(100) + 18, 'Thin line: slope = delta'),
    word(x(m.spot) + 58, y(16), 'Pay-off on', ''),
    word(x(m.spot) + 58, y(16) + 15, 'the last day', ''),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 426 276">${lines.join('')}<g fill="currentColor" font-size="12">${words.join('')}</g></svg>`;
}

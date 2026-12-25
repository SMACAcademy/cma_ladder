/** V28 drawing: two bars of equal length, the money and the risk of three holdings. Drawn in the colour of the text. */
import { toDecimals } from '@/engine/math/round';

export interface Slice {
  name: string;
  /** Part of the money, in percent. */
  money: number;
  /** Part of the variance, in percent. */
  risk: number;
}

export function moneyAndRisk(slices: readonly Slice[]): string {
  const [left, width] = [64, 330];
  const fills = [0.08, 0.25, 0.5];
  const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
  const bar = (y: number, of: (s: Slice) => number) => {
    let x = left;
    return slices.map((s, i) => {
      const w = (width * of(s)) / 100;
      const cell = `<rect x="${toDecimals(x, 1)}" y="${y}" width="${toDecimals(w, 1)}" height="34" fill="currentColor" fill-opacity="${fills[i]}" stroke="currentColor"/>${t(Math.round(x + w / 2), y - 7, `${Math.round(of(s))}%`, ' text-anchor="middle"')}`;
      x += w;
      return cell;
    }).join('');
  };
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 206"><g fill="currentColor" font-size="12">',
    t(8, 51, 'Money', ' font-weight="700"'),
    bar(30, (s) => s.money),
    t(8, 121, 'Risk', ' font-weight="700"'),
    bar(100, (s) => s.risk),
    ...slices.map((s, i) => `<rect x="${left + i * 114}" y="164" width="12" height="12" fill="currentColor" fill-opacity="${fills[i]}" stroke="currentColor"/>${t(left + 18 + i * 114, 174, s.name)}`),
    t(left, 198, 'Risk: part of the variance, rounded'),
    '</g></svg>',
  ].join('');
}

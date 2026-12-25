/** The picture of N07: a pay-off table with its saddle point, the lows of the rows at the side and the highs of the columns below. In the colour of the text. */
import { columnHighs, maximin, minimax, rowLows, saddles, type PayOffs } from '@/engine/operations/games';

const sg = (n: number) => (n < 0 ? `−${-n}` : String(n));

export function saddlePicture(m: PayOffs, rows: readonly string[], cols: readonly string[]): string {
  const [left, top, w, h] = [92, 34, 62, 40];
  const [lows, highs, s] = [rowLows(m), columnHighs(m), saddles(m)[0]];
  const right = left + w * cols.length;
  const bottom = top + h * rows.length;
  const text = (x: number, y: number, t: string, more = '') => `<text x="${x}" y="${y}" text-anchor="middle"${more}>${t}</text>`;
  const body: string[] = [];
  const two = (x: number, t: string) => { const [a = '', b = ''] = t.split(' '); return text(x, top - 18, a, ' font-size="11"') + text(x, top - 6, b, ' font-size="11"'); };
  cols.forEach((c, j) => body.push(two(left + w * (j + 0.5), c)));
  body.push(two(right + 32, 'Row low'));
  rows.forEach((r, i) => body.push(`<text x="${left - 8}" y="${top + h * (i + 0.5) + 4}" text-anchor="end" font-size="11">${r}</text>`));
  m.forEach((row, i) => row.forEach((v, j) => {
    const here = s?.row === i && s.col === j;
    const lit = s?.row === i || s?.col === j;
    body.push(`<rect x="${left + w * j}" y="${top + h * i}" width="${w}" height="${h}" fill="currentColor" fill-opacity="${here ? 0.3 : lit ? 0.1 : 0}" stroke="currentColor" stroke-width="${here ? 3 : 1}"/>`);
    body.push(text(left + w * (j + 0.5), top + h * (i + 0.5) + 5, sg(v), ` font-size="15"${here ? ' font-weight="700"' : ''}`));
  }));
  lows.forEach((v, i) => body.push(text(right + 32, top + h * (i + 0.5) + 5, sg(v), v === maximin(m) ? ' font-weight="700" font-size="15"' : '')));
  body.push(`<text x="${left - 8}" y="${bottom + 20}" text-anchor="end" font-size="11">Column high</text>`);
  highs.forEach((v, j) => body.push(text(left + w * (j + 0.5), bottom + 21, sg(v), v === minimax(m) ? ' font-weight="700" font-size="15"' : '')));
  body.push(text(185, bottom + 46, `Highest row low = lowest column high = ${sg(maximin(m))}`));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 54}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

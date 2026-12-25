/** The graph of N08: one line for each choice of the rival over the share of the first row, the lower edge drawn thick and its highest point marked. In the colour of the text. */
import type { PayOffs } from '@/engine/operations/games';
import { toDecimals } from '@/engine/math/round';

export function edgePicture(m: PayOffs, best: { share: number; value: number }, names: { row: string; lines: readonly string[] }): string {
  const [left, right, top, bottom] = [40, 252, 16, 206];
  const high = Math.ceil(Math.max(...m.flat()) / 2) * 2;
  const x = (share: number) => left + (right - left) * share;
  const y = (v: number) => bottom - ((bottom - top) * v) / high;
  const [first = [], second = []] = m;
  const line = (j: number, share: number) => (first[j] ?? 0) * share + (second[j] ?? 0) * (1 - share);
  const n = first.length;
  const body: string[] = [];
  for (let v = 0; v <= high; v += 2) body.push(`<line x1="${left}" x2="${right}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity="${v === 0 ? 1 : 0.18}"/><text x="${left - 7}" y="${y(v) + 4}" text-anchor="end">${v}</text>`);
  for (const share of [0, 1]) body.push(`<line x1="${x(share)}" x2="${x(share)}" y1="${top}" y2="${bottom}" stroke="currentColor"/>`);
  for (let j = 0; j < n; j++) {
    body.push(`<line x1="${x(0)}" y1="${y(line(j, 0))}" x2="${x(1)}" y2="${y(line(j, 1))}" stroke="currentColor" stroke-width="1.4"${j === n - 1 ? ' stroke-dasharray="6 4"' : ''}/>`);
    body.push(`<text x="${right + 7}" y="${y(line(j, 1)) + 4}">${names.lines[j] ?? ''}</text>`);
  }
  // The lower edge: at each share the lowest line, traced in steps of one per cent.
  const edge = Array.from({ length: 101 }, (_, k) => `${toDecimals(x(k / 100), 1)},${toDecimals(y(Math.min(...first.map((_v, j) => line(j, k / 100)))), 1)}`);
  body.push(`<polyline points="${edge.join(' ')}" fill="none" stroke="currentColor" stroke-width="4" stroke-opacity="0.45"/>`);
  body.push(`<line x1="${x(best.share)}" x2="${x(best.share)}" y1="${y(best.value)}" y2="${bottom}" stroke="currentColor" stroke-dasharray="3 3"/>`);
  body.push(`<circle cx="${x(best.share)}" cy="${y(best.value)}" r="5"/>`);
  for (const share of [0, best.share, 1]) body.push(`<text x="${x(share)}" y="${bottom + 17}" text-anchor="middle">${Math.round(share * 100)}%</text>`);
  body.push(`<text x="${(left + right) / 2}" y="${bottom + 36}" text-anchor="middle">Share of ${names.row}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 46}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

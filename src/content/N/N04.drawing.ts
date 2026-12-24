/** The picture of N04: a plan as a table, with the rate of each route in a corner, the loads in the middle and the loop of one improvement drawn over them. In the colour of the text. */
import type { Cell, Freight, Loads } from '@/engine/operations/transport';

export function loopPicture(p: Freight, x: Loads, path: readonly Cell[]): string {
  const [left, top, w, h] = [58, 30, 84, 58];
  const mid = ([r, c]: Cell) => [left + w * (c + 0.5), top + h * (r + 0.5)] as const;
  const text = (a: number, b: number, t: string, more = '') => `<text x="${a}" y="${b}" text-anchor="middle"${more}>${t}</text>`;
  const body: string[] = [];
  ['P', 'Q', 'R'].forEach((t, j) => body.push(text(left + w * (j + 0.5), top - 10, t, ' font-weight="700"')));
  ['A', 'B', 'C'].forEach((t, i) => body.push(text(left - 22, top + h * (i + 0.5) + 5, t, ' font-weight="700"')));
  p.cost.forEach((row, i) => row.forEach((k, j) => {
    const [a, b] = [left + w * j, top + h * i];
    const step = path.findIndex((c) => c[0] === i && c[1] === j);
    const load = x[i]?.[j] ?? null;
    body.push(`<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="currentColor" fill-opacity="${load === null ? 0 : 0.1}" stroke="currentColor"/>`);
    body.push(text(a + w - 17, b + 16, `₹${k}`, ' font-size="11"'));
    if (load !== null) body.push(text(a + 20, b + h - 9, String(load), ' font-size="15" font-weight="700"'));
    if (step >= 0) body.push(text(a + 13, b + 18, step % 2 === 0 ? '+' : '−', ' font-size="18" font-weight="700"'));
  }));
  const points = [...path, path[0] as Cell].map((c) => mid(c).join(',')).join(' ');
  body.push(`<polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 4"/>`);
  path.forEach((c, i) => { const [a, b] = mid(c); body.push(`<circle cx="${a}" cy="${b}" r="${i === 0 ? 6 : 4}" fill="currentColor"/>`); });
  const bottom = top + h * p.supply.length;
  body.push(text(185, bottom + 22, 'Go round the loop: +, −, +, −'));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 32}"><g fill="currentColor" font-size="13">${body.join('')}</g></svg>`;
}

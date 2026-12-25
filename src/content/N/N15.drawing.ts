/** The picture of N15: rings of equal profit around the best plan, and the limit that touches one of them. In the colour of the text. */
import { quadAt, type Point, type Quad } from '@/engine/operations/optimum';

/** The rings of a quadratic function around its top, each given by the profit that it stands for. */
export function ringsPicture(f: Quad, top: Point, rings: readonly number[], limit: number, touch: Point): string {
  const [left, bottom, scale, right, high] = [44, 262, 6, 50, 40];
  const X = (x: number) => left + scale * x;
  const Y = (y: number) => bottom - scale * y;
  const r = (n: number) => Math.round(n * 10) / 10;
  const best = quadAt(f, top);
  const body = [
    `<line x1="${left}" x2="${X(right)}" y1="${bottom}" y2="${bottom}" stroke="currentColor"/>`,
    `<line x1="${left}" x2="${left}" y1="${Y(high)}" y2="${bottom}" stroke="currentColor"/>`,
  ];
  for (const n of [0, 10, 20, 30, 40, 50]) body.push(`<text x="${X(n)}" y="${bottom + 17}" text-anchor="middle">${n}</text>`);
  for (const n of [10, 20, 30]) body.push(`<text x="${left - 7}" y="${Y(n) + 4}" text-anchor="end">${n}</text>`);
  body.push(`<text x="${left - 34}" y="${Y(high) - 10}">Beds</text>`, `<text x="${X(right / 2)}" y="${bottom + 34}" text-anchor="middle">Sofas</text>`);
  for (const value of rings) {
    // From the top, walk in each direction until profit has fallen to the value of the ring.
    const points = Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36).map((t) => {
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const fall = -(f.xx * c * c + f.xy * c * s + f.yy * s * s);
      const d = Math.sqrt((best - value) / fall);
      return `${r(X(top.x + d * c))} ${r(Y(top.y + d * s))}`;
    });
    body.push(`<path d="M${points.join('L')}Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>`);
  }
  body.push(`<line x1="${X(limit - high + 3)}" y1="${Y(high - 3)}" x2="${X(limit)}" y2="${Y(0)}" stroke="currentColor" stroke-width="2.5"/>`);
  for (const [name, p, dx, dy] of [['A', top, 8, 16], ['B', touch, -16, 14]] as const) {
    body.push(`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="currentColor"/>`, `<text x="${X(p.x) + dx}" y="${Y(p.y) + dy}" font-weight="bold">${name}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 42}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

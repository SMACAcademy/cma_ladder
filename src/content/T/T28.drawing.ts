/** The picture of T28: the yearly share of the price falls, the running costs rise, and their sum has a lowest point. Drawn in the colour of the text. */
import { cheapest, yearlyAverages, type Wear } from '@/engine/operations/replacement';

const r = (n: number) => Math.round(n * 10) / 10;

export function averagePicture(m: Wear): string {
  const rows = yearlyAverages(m);
  const best = cheapest(rows);
  const [left, top, right, bottom] = [40, 14, 300, 200];
  const most = 40_000 * Math.ceil(Math.max(...rows.map((x) => x.average)) / 40_000);
  const x = (year: number) => r(left + ((right - left) * (year - 1)) / (rows.length - 1));
  const y = (v: number) => r(bottom - ((bottom - top) * v) / most);
  const line = (f: (i: number) => number, extra: string) => `<polyline points="${rows.map((row, i) => `${x(row.year)},${y(f(i))}`).join(' ')}" fill="none" stroke="currentColor" ${extra}/>`;
  const share = (i: number) => (rows[i] as (typeof rows)[number]).fall / (i + 1);
  const running = (i: number) => (rows[i] as (typeof rows)[number]).runningTotal / (i + 1);
  const all = (i: number) => (rows[i] as (typeof rows)[number]).average;
  const last = rows.length - 1;
  const body: string[] = [];
  for (let v = 0; v <= most; v += 40_000) {
    body.push(`<line x1="${left}" y1="${y(v)}" x2="${right}" y2="${y(v)}" stroke="currentColor" stroke-width="0.6" stroke-opacity="${v === 0 ? 1 : 0.3}"/>`);
    body.push(`<text x="${left - 6}" y="${y(v) + 4}" text-anchor="end">${v / 1000}</text>`);
  }
  for (const row of rows) body.push(`<text x="${x(row.year)}" y="${bottom + 16}" text-anchor="middle">${row.year}</text>`);
  body.push(line(share, 'stroke-width="1.4" stroke-dasharray="6 4"'), line(running, 'stroke-width="1.4" stroke-dasharray="2 3"'), line(all, 'stroke-width="2.4"'));
  body.push(`<circle cx="${x(best.year)}" cy="${y(best.average)}" r="4.5"/>`);
  body.push(`<text x="${x(best.year)}" y="${y(best.average) + 20}" text-anchor="middle" font-weight="700">lowest</text>`);
  body.push(`<text x="${right + 6}" y="${y(all(last)) + 4}" font-weight="700">Average</text>`);
  body.push(`<text x="${right + 6}" y="${y(running(last)) + 1}">Running</text>`);
  body.push(`<text x="${right + 6}" y="${y(share(last)) + 9}">Price lost</text>`);
  body.push(`<text x="${(left + right) / 2}" y="${bottom + 32}" text-anchor="middle">Years for which the van is kept</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 38}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

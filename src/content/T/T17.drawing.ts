/** The picture of T17: how the average number in the system climbs as the server gets busier. Drawn in the colour of the text. */
import { singleServer } from '@/engine/operations/queue';

const r = (n: number) => Math.round(n * 10) / 10;

export function climbPicture(marks: readonly number[]): string {
  const [left, top, right, bottom, most] = [44, 12, 356, 200, 20];
  const x = (use: number) => r(left + ((right - left) * use) / 100);
  const y = (n: number) => r(bottom - ((bottom - top) * n) / most);
  const inSystem = (use: number) => singleServer(use, 100).inSystem;
  const curve = Array.from({ length: 95 }, (_, i) => `${x(i + 1)},${y(inSystem(i + 1))}`).join(' ');
  const body: string[] = [];
  for (let n = 0; n <= most; n += 5) {
    body.push(`<line x1="${left}" y1="${y(n)}" x2="${right}" y2="${y(n)}" stroke="currentColor" stroke-width="0.6" stroke-opacity="${n === 0 ? 1 : 0.35}"/>`);
    body.push(`<text x="${left - 6}" y="${y(n) + 4}" text-anchor="end">${n}</text>`);
  }
  for (let u = 0; u <= 100; u += 20) body.push(`<text x="${x(u)}" y="${bottom + 16}" text-anchor="middle">${u}%</text>`);
  body.push(`<line x1="${x(100)}" y1="${top}" x2="${x(100)}" y2="${bottom}" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/>`);
  body.push(`<polyline points="${left},${bottom} ${curve}" fill="none" stroke="currentColor" stroke-width="2.2"/>`);
  for (const u of marks) {
    body.push(`<circle cx="${x(u)}" cy="${y(inSystem(u))}" r="4"/>`);
    body.push(`<text x="${x(u) - 9}" y="${r(y(inSystem(u)) + (u < 70 ? -6 : 2))}" text-anchor="end" font-weight="700">${u}%: ${r(inSystem(u))}</text>`);
  }
  body.push(`<text x="${(left + right) / 2}" y="${bottom + 32}" text-anchor="middle">Share of time in which the server is busy</text>`);
  body.push(`<text x="${left + 6}" y="${top + 12}">Average number in the system</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 ${bottom + 38}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

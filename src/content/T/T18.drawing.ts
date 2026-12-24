/** The picture of T18: the numbers 00 to 99 as one bar, shared out among the values, with the first draws above it. In the colour of the text. */
import { rangesOf } from '@/engine/operations/simulation';

const r = (n: number) => Math.round(n * 10) / 10;
const two = (n: number) => String(n).padStart(2, '0');

export function sharePicture(values: readonly number[], chances: readonly number[], draws: readonly number[]): string {
  const [left, right, top, high] = [8, 362, 54, 44];
  const x = (n: number) => r(left + ((right - left) * n) / 100);
  const body: string[] = [];
  rangesOf(chances).forEach((range, i) => {
    const mid = r((x(range.from) + x(range.to + 1)) / 2);
    body.push(`<rect x="${x(range.from)}" y="${top}" width="${r(x(range.to + 1) - x(range.from))}" height="${high}" fill="currentColor" fill-opacity="${i % 2 === 0 ? 0.08 : 0.22}" stroke="currentColor" stroke-width="1.4"/>`);
    body.push(`<text x="${mid}" y="${top + 19}" text-anchor="middle" font-weight="700" font-size="14">${values[i]}</text>`);
    body.push(`<text x="${mid}" y="${top + 35}" text-anchor="middle">${chances[i]}%</text>`);
    body.push(`<text x="${mid}" y="${top + high + 15}" text-anchor="middle">${two(range.from)}–${two(range.to)}</text>`);
  });
  draws.forEach((n, i) => {
    const at = x(n + 0.5);
    body.push(`<text x="${at}" y="${top - 27}" text-anchor="middle" font-weight="700">${two(n)}</text>`);
    body.push(`<text x="${at}" y="${top - 41}" text-anchor="middle" font-size="11">day ${i + 1}</text>`);
    body.push(`<path d="M${at} ${top - 22} V${top - 5} M${r(at - 4)} ${top - 10} L${at} ${top - 3} L${r(at + 4)} ${top - 10}" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
  });
  body.push(`<text x="${(left + right) / 2}" y="${top + high + 32}" text-anchor="middle">Random numbers for each demand</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${top + high + 38}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

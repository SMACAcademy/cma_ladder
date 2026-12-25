/** V14 drawing: four rent plans that are worth the same, as bars by years. Drawn in the colour of the text. */
import { toDecimals } from '@/engine/math/round';

/** Rents in rupees; the labels are in lakhs. */
export function plansPicture(plans: readonly (readonly [name: string, rents: readonly number[]])[]): string {
  const top = Math.max(...plans.flatMap(([, r]) => [...r]));
  const parts = plans.map(([name, rents], p) => {
    const [x0, base] = [12 + (p % 2) * 210, 142 + Math.floor(p / 2) * 160];
    const bars = rents.map((r, i) => {
      const [x, h] = [x0 + 4 + i * 46, Math.round((r / top) * 92)];
      const label = `<text x="${x + 17}" y="${base - h - 6}" text-anchor="middle">${r === 0 ? '0' : toDecimals(r / 1_00_000, 2)}</text>`;
      return (h === 0 ? '' : `<rect x="${x}" y="${base - h}" width="34" height="${h}" fill="currentColor" fill-opacity="0.25" stroke="currentColor"/>`) + label;
    });
    const years = rents.map((_, i) => `<text x="${x0 + 21 + i * 46}" y="${base + 14}" text-anchor="middle">${i + 1}</text>`);
    return `<line x1="${x0}" y1="${base}" x2="${x0 + 188}" y2="${base}" stroke="currentColor" stroke-width="1.5"/><text x="${x0}" y="${base - 118}" font-weight="700">${name}</text>${bars.join('')}${years.join('')}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 326" font-size="12"><g fill="currentColor">${parts.join('')}</g></svg>`;
}

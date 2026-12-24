/** The picture of N09: the weekly profits that two events of chance can bring, as bars, with the average marked. In the colour of the text. */

export interface Bar {
  profit: number;
  /** In per cent. */
  chance: number;
}
const rupee = (n: number) => `${n < 0 ? '−' : ''}₹ ${Math.abs(n).toLocaleString('en-IN')}`;

export function profitPicture(bars: readonly Bar[], average: number): string {
  const [left, right, top, bottom] = [30, 350, 24, 170];
  const [low, high] = [Math.min(...bars.map((b) => b.profit)), Math.max(...bars.map((b) => b.profit))];
  const x = (p: number) => left + 25 + ((right - left - 50) * (p - low)) / (high - low);
  const most = Math.max(...bars.map((b) => b.chance));
  const y = (c: number) => bottom - ((bottom - top) * c) / most;
  const body = [`<line x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}" stroke="currentColor"/>`];
  for (const [i, b] of bars.entries()) {
    const mid = x(b.profit);
    // A week with a loss is drawn as an open bar, so the picture can be read without colours.
    body.push(`<rect x="${mid - 13}" y="${y(b.chance)}" width="26" height="${bottom - y(b.chance)}" fill="currentColor" fill-opacity="${b.profit < 0 ? 0 : 0.3}" stroke="currentColor"${b.profit < 0 ? ' stroke-dasharray="4 3"' : ''}/>`);
    body.push(`<text x="${mid}" y="${y(b.chance) - 5}" text-anchor="middle">${b.chance}%</text>`);
    body.push(`<text x="${mid}" y="${bottom + (i % 2 === 0 ? 16 : 32)}" text-anchor="middle" font-size="11">${rupee(b.profit)}</text>`);
  }
  body.push(`<line x1="${x(average)}" x2="${x(average)}" y1="${top + 8}" y2="${bottom + 40}" stroke="currentColor" stroke-width="2"/>`);
  body.push(`<text x="${x(average)}" y="${bottom + 54}" text-anchor="middle">Average ${rupee(average)}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 64}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

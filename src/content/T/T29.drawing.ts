/** The picture of T29: how likely each need in the lead time is, with the average, the stock and the buffer between them. Drawn in the colour of the text. */
const r = (n: number) => Math.round(n * 10) / 10;

export function needPicture(upTo: readonly number[], mean: number, stock: number): string {
  const [left, bottom, wide, high] = [24, 176, 32, 620];
  const exactly = upTo.map((p, i) => p - (upTo[i - 1] ?? 0));
  const x = (n: number) => r(left + n * wide);
  const bars = exactly.map((p, n) => {
    const h = r(p * high);
    const look = n <= stock ? 'fill-opacity="0.35"' : 'fill="none" stroke-dasharray="3 2"';
    return `<rect x="${x(n) + 4}" y="${r(bottom - h)}" width="${wide - 8}" height="${h}" stroke="currentColor" ${look}/><text x="${x(n) + wide / 2}" y="${bottom + 16}" text-anchor="middle">${n}</text>`;
  });
  const end = x(exactly.length);
  const line = (n: number, top: number) => `<line x1="${x(n + 1)}" y1="${top}" x2="${x(n + 1)}" y2="${bottom}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 3"/>`;
  const label = (from: number, to: number, y: number, text: string) =>
    `<line x1="${x(from) + 2}" y1="${y}" x2="${x(to) - 2}" y2="${y}" stroke="currentColor"/><text x="${(x(from) + x(to)) / 2}" y="${y - 5}" text-anchor="middle" font-weight="700">${text}</text>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${end + 20} 216"><g fill="currentColor" font-size="12">`,
    `<line x1="${left}" y1="${bottom}" x2="${end}" y2="${bottom}" stroke="currentColor"/>`,
    ...bars,
    line(mean - 1, 26),
    line(stock - 1, 26),
    label(0, mean, 34, `Average need: ${mean}`),
    label(mean, stock, 34, `Buffer: ${stock - mean}`),
    `<text x="${(left + end) / 2}" y="${bottom + 35}" text-anchor="middle">Seals needed until the next delivery</text>`,
    '</g></svg>',
  ].join('');
}

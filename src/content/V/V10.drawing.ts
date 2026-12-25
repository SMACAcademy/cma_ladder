/** V10 drawing: a tree over two years. Each box shows what the plant is worth and, in bold, what the right over it is worth. */
export interface Knot {
  worth: number;
  right: number;
}
const [W, H] = [84, 38];
const COLUMNS = [6, 136, 266] as const;
const r = (n: number) => Math.round(n * 10) / 10;

/** `years[k]` lists the points of year k, the best one first. */
export function rightTree(years: readonly (readonly Knot[])[]): string {
  const top = (year: number, i: number) => 98 + (2 * i - year) * 35;
  const text = (x: number, y: number, s: string, bold = false) => `<text x="${r(x)}" y="${r(y)}" text-anchor="middle"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const x = (year: number) => COLUMNS[year as 0];
  const parts = years.flatMap((points, year) => [
    text(x(year) + W / 2, 14, year === 0 ? 'Today' : `Year ${year}`),
    ...points.flatMap((p, i) => [
      `<rect x="${x(year)}" y="${top(year, i)}" width="${W}" height="${H}" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
      text(x(year) + W / 2, top(year, i) + 16, `worth ${p.worth}`),
      text(x(year) + W / 2, top(year, i) + 32, `right ${p.right}`, true),
      ...(year + 1 < years.length ? [0, 1].map((down) => `<line x1="${x(year) + W}" y1="${top(year, i) + H / 2}" x2="${x(year + 1)}" y2="${top(year + 1, i + down) + H / 2}" stroke="currentColor" stroke-width="1.5"/>`) : []),
    ]),
  ]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 356 214"><g fill="currentColor" font-size="12">${parts.join('')}</g></svg>`;
}

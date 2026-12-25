/** V15 drawing: a sale and lease back in two steps. The title and the price move once, the rents and the use for years. */
const ends = `<defs><marker id="v15a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="currentColor"/></marker></defs>`;
const text = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}" text-anchor="middle"${more}>${s}</text>`;
const box = (x: number, lines: readonly string[]) =>
  `<rect x="${x}" y="60" width="112" height="150" rx="6" fill="currentColor" fill-opacity="0.08" stroke="currentColor"/>${lines.map((l, i) => text(x + 56, 128 + i * 18, l, i === 0 ? ' font-weight="700"' : '')).join('')}`;
const arrow = (y: number, right: boolean, label: string) =>
  `<line x1="${right ? 130 : 300}" y1="${y}" x2="${right ? 300 : 130}" y2="${y}" stroke="currentColor" stroke-width="1.5" marker-end="url(#v15a)"/>${text(215, y - 7, label)}`;

export function leaseBackPicture(price: string, rent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 270" font-size="12">${ends}<g fill="currentColor">${[
    box(12, ['Seller', 'later the', 'lessee']),
    box(306, ['Buyer', 'later the', 'lessor']),
    text(215, 34, 'Today', ' font-weight="700"'),
    arrow(72, true, 'Title'),
    arrow(108, false, `Price: ${price}`),
    text(215, 142, 'For years', ' font-weight="700"'),
    arrow(172, true, `Rents: ${rent}`),
    arrow(204, false, 'Right of use'),
    text(215, 246, 'The asset itself does not move.'),
  ].join('')}</g></svg>`;
}

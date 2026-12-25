/** V13 drawing: who pays whom under a lease, and under a purchase on loan. Drawn in the colour of the text. */
const box = (x: number, y: number, w: number, s: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" fill="currentColor">${s}</text>`;
/** Vertical arrow from y1 to y2 with its word to the right. */
const arrow = (x: number, y1: number, y2: number, s: string, ty = (y1 + y2) / 2 + 4) => {
  const d = y2 > y1 ? -7 : 7;
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="currentColor" stroke-width="1.5"/><path d="M${x - 4} ${y2 + d}L${x} ${y2}L${x + 4} ${y2 + d}" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x + 8}" y="${ty}" fill="currentColor">${s}</text>`;
};
const word = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}" fill="currentColor"${more}>${s}</text>`;

export function twoWays(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 290" font-size="12">',
    word(10, 16, 'Lease', ' font-weight="700"'),
    box(10, 28, 180, 'Supplier'),
    arrow(50, 100, 58, 'Price'),
    box(10, 102, 180, 'Lessor, the owner'),
    arrow(50, 176, 132, 'Rents'),
    arrow(120, 132, 176, 'Use'),
    box(10, 178, 180, 'Lessee'),
    word(10, 228, 'Saves tax on: the rents'),
    word(10, 268, 'At the end: gives it back'),
    '<line x1="212" y1="8" x2="212" y2="280" stroke="currentColor" stroke-dasharray="3 5"/>',
    word(235, 16, 'Buy on loan', ' font-weight="700"'),
    box(235, 28, 185, 'Supplier'),
    arrow(246, 176, 58, 'Price', 84),
    box(262, 102, 158, 'Bank'),
    arrow(274, 132, 176, 'Loan'),
    arrow(330, 176, 132, 'Instalments'),
    box(235, 178, 185, 'Owner and user'),
    word(235, 228, 'Saves tax on: interest'),
    word(235, 246, 'and depreciation'),
    word(235, 268, 'At the end: may sell it'),
    '</svg>',
  ].join('');
}

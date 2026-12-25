/** V20 drawings: from the value of the business to that of the shares, and what a rights issue does to one holder. Drawn in the colour of the text. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${more}/>`;
const open = (w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`;
const box = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`;
const mid = ' text-anchor="middle"';

/** Values in crore of rupees: the business, loans taken off, cash added, the equity. */
export function bridgePicture(v: { firm: number; debt: number; cash: number }): string {
  const y = (x: number) => 200 - x * 0.1;
  const equity = v.firm - v.debt + v.cash;
  const tall = (x: number) => x * 0.1;
  const num = (x: number) => x.toLocaleString('en-IN');
  return [
    open(460, 250),
    line(20, 200, 440, 200, ' stroke-width="1.5"'),
    box(40, y(v.firm), 70, tall(v.firm)),
    box(145, y(v.firm), 70, tall(v.debt)),
    box(250, y(equity), 70, tall(v.cash)),
    box(355, y(equity), 70, tall(equity)),
    line(110, y(v.firm), 145, y(v.firm), ' stroke-dasharray="3 3"'),
    line(215, y(v.firm - v.debt), 250, y(v.firm - v.debt), ' stroke-dasharray="3 3"'),
    line(320, y(equity), 355, y(equity), ' stroke-dasharray="3 3"'),
    '<g fill="currentColor" font-size="12">',
    t(75, y(v.firm) - 8, num(v.firm), mid), t(180, y(v.firm) - 8, `− ${num(v.debt)}`, mid), t(285, y(equity) - 8, `+ ${num(v.cash)}`, mid), t(390, y(equity) - 8, num(equity), mid),
    t(75, 218, 'Business', mid), t(180, 218, 'Loans', mid), t(285, 218, 'Spare cash', mid), t(390, 218, 'Equity', mid),
    t(20, 242, 'Figures in ₹ crore'),
    '</g></svg>',
  ].join('');
}

/** Four old shares at ₹ 250 and one new at ₹ 200 give five shares at ₹ 240. */
export function rightsPicture(): string {
  const row = (x: number, n: number, y: number, h: number) => Array.from({ length: n }, (_, i) => box(x + i * 28, y, 24, h)).join('');
  return [
    open(460, 190),
    row(20, 4, 50, 100), row(170, 1, 70, 80), row(260, 5, 54, 96),
    '<g fill="currentColor" font-size="12">',
    t(74, 40, '4 × ₹ 250', mid), t(182, 40, '₹ 200', mid), t(328, 40, '5 × ₹ 240', mid),
    t(148, 105, '+', mid), t(232, 105, '=', mid),
    t(74, 170, 'Old shares', mid), t(182, 170, 'Paid in', mid), t(328, 170, 'After the issue: ₹ 1,200', mid),
    '</g></svg>',
  ].join('');
}

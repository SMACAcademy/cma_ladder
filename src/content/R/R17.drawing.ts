/** R17: the yearly payments of a currency swap through a bank, with the two lenders at the side. */
const text = (x: number, y: number, words: string, extra = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${words}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
const box = (x: number, y: number, w: number) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="6" stroke-width="1.5"/>`;
const bold = ' font-weight="700"';
const down = (x: number, y: number) => `${line(x, y, x, y + 44)}${line(x, y + 44, x - 5, y + 36)}${line(x, y + 44, x + 5, y + 36)}`;
const up = (x: number, y: number) => `${line(x, y, x, y + 44)}${line(x, y, x - 5, y + 8)}${line(x, y, x + 5, y + 8)}`;
const right = (y: number) => `${line(196, y, 256, y)}${line(256, y, 248, y - 5)}${line(256, y, 248, y + 5)}`;

export const swapRound =
  '<svg viewBox="0 0 360 252" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g stroke="currentColor" fill="none">${box(70, 16, 120)}${box(70, 108, 120)}${box(70, 200, 120)}${box(262, 16, 90)}${box(262, 200, 90)}` +
  `${down(100, 58)}${up(160, 58)}${down(100, 150)}${up(160, 150)}${right(34)}${right(218)}</g>` +
  `<g fill="currentColor" font-size="12">${text(130, 38, 'Kaveri Silks', bold)}${text(130, 130, 'Bank', bold)}${text(130, 222, 'Lakewood Tools', bold)}${text(307, 38, 'Its lender')}${text(307, 222, 'Its lender')}` +
  `${text(90, 84, 'US $ 5.5%', '', 'end')}${text(170, 84, '₹ 9%', '', 'start')}${text(90, 176, 'US $ 6%', '', 'end')}${text(170, 176, '₹ 10%', '', 'start')}` +
  `${text(226, 22, '₹ 9%')}${text(226, 206, 'US $ 6%')}</g></svg>`;

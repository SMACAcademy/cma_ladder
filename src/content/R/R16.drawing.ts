/** R16: the four relationships as a square, with one set of figures that fits everywhere. */
const text = (x: number, y: number, words: string, extra = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${words}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
const box = (x: number, y: number) => `<rect x="${x}" y="${y}" width="126" height="54" rx="6" stroke-width="1.5"/>`;
const bold = ' font-weight="700"';

export const square =
  '<svg viewBox="0 0 360 268" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g stroke="currentColor" fill="none">${box(6, 30)}${box(228, 30)}${box(6, 176)}${box(228, 176)}` +
  `${line(132, 57, 228, 57)}${line(132, 203, 228, 203)}${line(69, 84, 69, 114)}${line(69, 146, 69, 176)}${line(291, 84, 291, 114)}${line(291, 146, 291, 176)}` +
  `${line(228, 84, 206, 104)}${line(154, 152, 132, 176)}</g>` +
  `<g fill="currentColor" font-size="12">${text(69, 52, 'Inflation', bold)}${text(69, 70, '7% and 3%')}${text(291, 52, 'Interest', bold)}${text(291, 70, '9.14% and 5.06%')}` +
  `${text(69, 198, 'Expected rate', bold)}${text(69, 216, '₹ 90 to 93.50')}${text(291, 198, 'Forward rate', bold)}${text(291, 216, '₹ 90 to 93.50')}` +
  `${text(180, 48, 'Fisher effect')}${text(69, 126, 'Purchasing', '')}${text(69, 141, 'power parity')}${text(291, 126, 'Interest')}${text(291, 141, 'rate parity')}` +
  `${text(180, 122, 'International')}${text(180, 138, 'Fisher effect')}${text(180, 194, 'Fair forecast')}${text(180, 254, 'India first, then the United States; real rate 2%')}</g></svg>`;

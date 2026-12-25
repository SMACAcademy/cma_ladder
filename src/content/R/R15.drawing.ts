/** R15: covered interest arbitrage as a way round a box, from rupees today to rupees in one year. */
const text = (x: number, y: number, words: string, extra = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${words}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
const box = (x: number, y: number) => `<rect x="${x}" y="${y}" width="132" height="48" rx="6" stroke-width="1.5"/>`;
const bold = ' font-weight="700"';

export const wayRound =
  '<svg viewBox="0 0 360 244" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g stroke="currentColor" fill="none">${box(8, 34)}${box(220, 34)}${box(8, 146)}${box(220, 146)}` +
  `${line(144, 58, 214, 58)}${line(214, 58, 206, 53)}${line(214, 58, 206, 63)}${line(286, 86, 286, 140)}${line(286, 140, 281, 132)}${line(286, 140, 291, 132)}` +
  `${line(214, 170, 146, 170)}${line(146, 170, 154, 165)}${line(146, 170, 154, 175)}${line(74, 86, 74, 140)}${line(74, 140, 69, 132)}${line(74, 140, 79, 132)}</g>` +
  `<g fill="currentColor" font-size="12">${text(74, 20, 'Rupees', bold)}${text(286, 20, 'US dollars', bold)}${text(74, 54, 'Borrow today')}${text(74, 72, '₹ 92,00,000', bold)}${text(286, 54, 'Lend today')}${text(286, 72, 'US $ 1,00,000', bold)}` +
  `${text(180, 48, '÷ 92.00')}${text(294, 117, '+ 4%', '', 'start')}${text(66, 117, '+ 8%', '', 'end')}${text(180, 190, '× 96.20')}${text(180, 206, '(forward)')}` +
  `${text(74, 166, 'Get 1,00,04,800')}${text(74, 184, 'Owe 99,36,000')}${text(286, 166, 'In one year')}${text(286, 184, 'US $ 1,04,000', bold)}${text(74, 226, 'Left: ₹ 68,800', bold)}</g></svg>`;

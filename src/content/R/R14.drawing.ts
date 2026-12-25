/** R14: a round through three currencies, drawn as a triangle. */
const text = (x: number, y: number, words: string, extra = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${words}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
const bold = ' font-weight="700"';

export const triangle =
  '<svg viewBox="0 0 360 236" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g stroke="currentColor" fill="none">${line(70, 176, 160, 42, 2)}${line(160, 42, 159, 52, 2)}${line(160, 42, 151, 47, 2)}${line(200, 42, 290, 176, 2)}${line(290, 176, 281, 171, 2)}${line(290, 176, 289, 166, 2)}${line(272, 194, 88, 194, 2)}${line(88, 194, 97, 189, 2)}${line(88, 194, 97, 199, 2)}</g>` +
  `<g fill="currentColor" font-size="12">${text(180, 30, 'US dollars', bold)}${text(50, 198, 'Rupees', bold)}${text(305, 198, 'Pounds', bold)}` +
  `${text(98, 92, '1. ÷ 92.1000', '', 'end')}${text(98, 108, '(ask)', '', 'end')}${text(262, 92, '2. ÷ 1.3215', '', 'start')}${text(262, 108, '(ask)', '', 'start')}${text(180, 218, '3. × 122.0000 (bid)')}${text(180, 136, '₹ 50,00,000')}${text(180, 152, 'come back as')}${text(180, 168, '₹ 50,11,907', bold)}</g></svg>`;

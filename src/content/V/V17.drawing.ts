/** V17 drawing: sales and margin of an industry over the five stages of its life. Drawn in the colour of the text. */
const STAGES: readonly (readonly [string, string])[] = [['Pioneers', ''], ['Rapid', 'growth'], ['Mature', 'growth'], ['Stable', 'maturity'], ['Decline', '']];

export function lifeCyclePicture(): string {
  const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
  const left = 20;
  const wide = 80;
  const mid = (i: number) => left + wide * i + wide / 2;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 300">',
    '<line x1="20" y1="24" x2="20" y2="240" stroke="currentColor" stroke-width="1.5"/><line x1="20" y1="240" x2="424" y2="240" stroke="currentColor" stroke-width="1.5"/>',
    ...[1, 2, 3, 4].map((i) => `<line x1="${left + wide * i}" y1="60" x2="${left + wide * i}" y2="240" stroke="currentColor" stroke-opacity="0.3" stroke-dasharray="3 4"/>`),
    '<path fill="none" stroke="currentColor" stroke-width="2.5" d="M20 236 C60 234 90 230 110 206 C140 168 160 134 186 118 C220 98 260 90 300 86 C340 82 370 88 420 122"/>',
    '<path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="7 4" d="M20 239 C60 238 84 236 104 214 C124 188 140 172 156 172 C190 172 210 190 250 198 C300 206 350 208 420 226"/>',
    '<g fill="currentColor" font-size="12">',
    t(26, 34, 'Sales and margin of the industry'),
    t(300, 76, 'Sales', ' text-anchor="middle"'),
    t(300, 190, 'Profit margin', ' text-anchor="middle"'),
    ...STAGES.flatMap(([a, b], i) => [t(mid(i), 258, a, ' text-anchor="middle"'), ...(b === '' ? [] : [t(mid(i), 273, b, ' text-anchor="middle"')])]),
    t(424, 292, 'Time', ' text-anchor="end"'),
    '</g></svg>',
  ].join('');
}

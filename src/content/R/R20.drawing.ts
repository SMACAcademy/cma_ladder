/** R20 drawing: three kinds of exposure side by side, on a line from the past to the years to come. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}" text-anchor="middle"${more}>${s}</text>`;
const BOLD = ' font-weight="700"';

export function kindsPicture(): string {
  const boxes: readonly (readonly [number, string, readonly string[]])[] = [
    [72, 'Translation', ['books of a', 'company abroad', 'no cash moves', 'cover: seldom']],
    [215, 'Transaction', ['agreed sums,', 'not yet settled', 'cash within months', 'cover: contracts']],
    [358, 'Operating', ['sales and costs', 'not yet agreed', 'cash of many years', 'cover: the business']],
  ];
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 178">',
    '<g stroke="currentColor" fill="none" stroke-width="1.5">',
    '<path d="M6 154H418M412 149l7 5l-7 5"/>',
    ...boxes.map(([x]) => `<rect x="${x - 68}" y="8" width="136" height="128" rx="6"/>`),
    '</g><g fill="currentColor" font-size="12">',
    ...boxes.map(([x, name, lines]) => t(x, 30, name, BOLD) + lines.map((s, i) => t(x, 54 + i * 22, s)).join('')),
    t(72, 172, 'the past'), t(215, 172, 'deals of today'), t(358, 172, 'years to come'),
    '</g></svg>',
  ].join('');
}

/** N18: the way of the data from the daily systems to the screen, with the raw store on a way of its own. In the colour of the text. */
const box = (x: number, y: number, w: number, h: number, lines: readonly string[], dashed = false): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"${dashed ? ' stroke-dasharray="5 4"' : ''}/>${lines
    .map((t, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 15}" text-anchor="middle"${i === 0 ? ' font-weight="600"' : ''}>${t}</text>`)
    .join('')}`;
const down = (x: number, y1: number, y2: number): string =>
  `<path d="M${x} ${y1} V${y2 - 5}" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M${x - 4} ${y2 - 7} L${x} ${y2} L${x + 4} ${y2 - 7} Z" fill="currentColor"/>`;
const note = (x: number, y: number, t: string, anchor = 'start'): string => `<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;

export function wayOfTheData(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 350" width="370" height="350" font-size="12" fill="currentColor" role="img">${[
    box(5, 5, 215, 42, ['Daily systems', 'tills, orders, wages, bank']),
    box(250, 5, 115, 42, ['Other sources', 'photos, calls, clicks']),
    down(112, 47, 80),
    note(122, 68, 'extract'),
    box(5, 80, 215, 42, ['Staging area', 'a short stop for copies'], true),
    down(112, 122, 155),
    note(122, 143, 'transform and load'),
    box(5, 155, 215, 42, ['Data warehouse', 'clean, one form, whole firm']),
    down(307, 47, 155),
    note(300, 105, 'as it is', 'end'),
    box(250, 155, 115, 42, ['Data lake', 'raw, all kinds']),
    down(55, 197, 230),
    down(170, 197, 230),
    box(5, 230, 100, 42, ['Data mart', 'sales']),
    box(120, 230, 100, 42, ['Data mart', 'finance']),
    down(55, 272, 305),
    down(170, 272, 305),
    down(307, 197, 305),
    box(5, 305, 215, 40, ['Reports and dashboards']),
    box(250, 305, 115, 40, ['Special studies']),
  ].join('')}</svg>`;
}

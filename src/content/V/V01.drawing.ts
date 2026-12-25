/** V01 drawing: which flows fall on the first day, in each year and on the last day. Drawn in the colour of the text. */
const COLUMNS: readonly (readonly [string, readonly string[]])[] = [
  ['Today', ['Asset in place', 'First stock', 'Old asset sold', 'Use given up']],
  ['Each year', ['Sales less costs', 'Tax, when paid', 'More or less stock', 'Old sales lost']],
  ['Last day', ['Asset sold, taxed', 'Stock turned to cash', 'Old asset’s sale lost', 'Tax still to come']],
];

export function flowPicture(): string {
  const [wide, gap, top, tall] = [150, 12, 40, 118];
  const width = COLUMNS.length * wide + (COLUMNS.length - 1) * gap + 8;
  const body = COLUMNS.flatMap(([head, lines], i) => {
    const x = 4 + i * (wide + gap);
    return [
      `<rect x="${x}" y="${top}" width="${wide}" height="${tall}" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
      `<circle cx="${x + wide / 2}" cy="24" r="4"/>`,
      `<text x="${x + wide / 2}" y="${top + 20}" text-anchor="middle" font-weight="700">${head}</text>`,
      ...lines.map((t, k) => `<text x="${x + wide / 2}" y="${top + 42 + k * 20}" text-anchor="middle">${t}</text>`),
    ];
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${top + tall + 6}"><line x1="10" y1="24" x2="${width - 10}" y2="24" stroke="currentColor" stroke-width="2"/><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

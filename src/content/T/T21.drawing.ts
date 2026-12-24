/** The picture of T21: three productivity indices of one bakery beside the base of 100. Drawn in the colour of the text. */
const r = (n: number) => Math.round(n * 10) / 10;

export function indexPicture(rows: readonly { name: string; value: number }[]): string {
  const [left, top, step, high] = [112, 34, 44, 22];
  const x = (v: number) => r(left + (v - 80) * 6);
  const bottom = top + rows.length * step;
  const bars = rows.map((row, i) => {
    const y = top + i * step + 10;
    const [a, b] = [Math.min(x(row.value), x(100)), Math.max(x(row.value), x(100))];
    const up = row.value >= 100;
    return [
      `<text x="${left - 8}" y="${y + 15}" text-anchor="end"${i === rows.length - 1 ? ' font-weight="700"' : ''}>${row.name}</text>`,
      `<rect x="${a}" y="${y}" width="${r(b - a)}" height="${high}" stroke="currentColor" ${up ? 'fill-opacity="0.35"' : 'fill="none" stroke-dasharray="4 2"'}/>`,
      `<text x="${up ? b + 6 : a - 6}" y="${y + 15}" text-anchor="${up ? 'start' : 'end'}" font-weight="700">${r(row.value)}</text>`,
    ].join('');
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 34}"><g fill="currentColor" font-size="12">`,
    `<line x1="${x(100)}" y1="${top}" x2="${x(100)}" y2="${bottom + 6}" stroke="currentColor" stroke-width="1.6"/>`,
    `<text x="${x(100)}" y="${top - 8}" text-anchor="middle">Base year = 100</text>`,
    ...bars,
    `<text x="${x(100) - 12}" y="${bottom + 24}" text-anchor="end">worse</text><text x="${x(100) + 12}" y="${bottom + 24}">better</text>`,
    '</g></svg>',
  ].join('');
}

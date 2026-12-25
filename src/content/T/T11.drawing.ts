/** The picture of T11: from observed to normal to standard time, as three bars on one scale. In the colour of the text. */

const r = (n: number) => Math.round(n * 10) / 10;

export function timeBars(observed: number, normal: number, standard: number): string {
  const [left, scale, high] = [96, 262 / standard, 26];
  const bar = (y: number, name: string, solid: number, extra: number, note: string) => [
    `<text x="4" y="${y + 17}">${name}</text>`,
    `<rect x="${left}" y="${y}" width="${r(solid * scale)}" height="${high}" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/>`,
    ...(extra > 0 ? [`<rect x="${r(left + solid * scale)}" y="${y}" width="${r(extra * scale)}" height="${high}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 3"/>`] : []),
    `<text x="${left + 8}" y="${y + 17}" font-weight="700">${solid + extra} s</text>`,
    `<text x="${left}" y="${y + high + 14}" font-size="11">${note}</text>`,
  ];
  const body = [
    ...bar(6, 'Observed', observed, 0, 'what the watch says'),
    ...bar(58, 'Normal', observed, normal - observed, `× rating ${r((100 * normal) / observed)}%: a quick worker`),
    ...bar(110, 'Standard', normal, standard - normal, `+ ${r((100 * (standard - normal)) / normal)}% allowance: time for rest`),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 156"><g fill="currentColor" font-size="13">${body.join('')}</g></svg>`;
}

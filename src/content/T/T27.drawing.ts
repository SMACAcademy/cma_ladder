/** The picture of T27: with more prevention its own cost rises, that of breakdowns falls, and the total has a lowest point. Drawn in the colour of the text. */
const r = (n: number) => Math.round(n * 10) / 10;

export function balancePicture(): string {
  const [left, top, right, bottom] = [40, 14, 280, 196];
  const xs = Array.from({ length: 41 }, (_, i) => 1 + i / 5);
  const prevent = (x: number) => 14 * x;
  const broken = (x: number) => 150 / x + 6;
  const x = (v: number) => r(left + 8 + ((right - left - 8) * (v - 1)) / 8);
  const y = (v: number) => r(bottom - ((bottom - top) * v) / 175);
  const line = (f: (v: number) => number, extra: string) => `<polyline points="${xs.map((v) => `${x(v)},${y(f(v))}`).join(' ')}" fill="none" stroke="currentColor" ${extra}/>`;
  const total = (v: number) => prevent(v) + broken(v);
  const best = xs.reduce((a, b) => (total(b) < total(a) ? b : a));
  const end = xs[xs.length - 1] as number;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 236"><g fill="currentColor" font-size="12">`,
    `<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="currentColor"/><line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="currentColor"/>`,
    line(prevent, 'stroke-width="1.4" stroke-dasharray="6 4"'),
    line(broken, 'stroke-width="1.4" stroke-dasharray="2 3"'),
    line(total, 'stroke-width="2.4"'),
    `<line x1="${x(best)}" y1="${y(total(best))}" x2="${x(best)}" y2="${bottom}" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.6"/>`,
    `<circle cx="${x(best)}" cy="${y(total(best))}" r="4.5"/>`,
    `<text x="${x(best)}" y="${y(total(best)) - 10}" text-anchor="middle" font-weight="700">lowest</text>`,
    `<text x="${right + 6}" y="${y(total(end)) + 2}" font-weight="700">Total</text>`,
    `<text x="${right + 6}" y="${y(prevent(end)) + 8}">Prevention</text>`,
    `<text x="${right + 6}" y="${y(broken(end)) + 4}">Breakdowns</text>`,
    `<text x="${left - 8}" y="${(top + bottom) / 2}" text-anchor="middle" transform="rotate(-90 ${left - 14} ${(top + bottom) / 2})">Cost of a year</text>`,
    `<text x="${(left + right) / 2}" y="${bottom + 20}" text-anchor="middle">Amount of preventive maintenance</text>`,
    '</g></svg>',
  ].join('');
}

/** V08 drawing: the normal curve of an NPV with nil, the mean and the shaded tail below nil. */
const r = (n: number) => Math.round(n * 10) / 10;

/** `z` = distance of nil below the mean, in standard deviations (between 0.6 and 2). */
export function tailBelowNil(z: number, mean: string): string {
  const [x0, wide, base, tall] = [180, 48, 158, 100];
  const X = (t: number) => r(x0 + t * wide);
  const Y = (t: number) => r(base - tall * Math.exp((-t * t) / 2));
  const line = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40).map((t) => `${X(t)},${Y(t)}`).join(' L');
  const text = (x: number, y: number, s: string, bold = false, anchor = 'middle') => `<text x="${r(x)}" y="${y}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const rule = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5"/>`;
  const nil = X(-z);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 226"><g fill="currentColor" font-size="12">${[
    `<path d="M${X(-3.4)},${base} L${line(-3.4, -z)} L${nil},${base} Z" fill="currentColor" fill-opacity="0.35"/>`,
    `<path d="M${line(-3.4, 3.4)}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    rule(12, base, 348, base),
    rule(nil, Y(-z), nil, base + 6),
    rule(x0, Y(0), x0, base + 6),
    text(nil, base + 20, 'Nil', true),
    text(x0, base + 20, 'Mean', true),
    text(x0 + 16, base + 36, mean),
    text(12, base + 58, 'Shaded: chance of a negative NPV', false, 'start'),
    text(12, 20, 'NPVs far from the mean are rare.', false, 'start'),
  ].join('')}</g></svg>`;
}

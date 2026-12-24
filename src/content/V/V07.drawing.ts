/** V07 drawing: what a fixed premium for risk leaves of one rupee, year by year, as columns. */
const r = (n: number) => Math.round(n * 10) / 10;

export function fallingColumns(shares: readonly number[], show: (x: number) => string): string {
  const [left, base, tall, step] = [14, 172, 120, 42];
  const width = left + shares.length * step + 8;
  const text = (x: number, y: number, s: string, anchor = 'middle', bold = false) => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const body = [
    text(left, 18, 'Matching coefficient', 'start', true),
    ...shares.flatMap((s, i) => {
      const [x, h] = [left + i * step + 7, s * tall];
      return [
        `<rect x="${r(x)}" y="${r(base - h)}" width="${step - 14}" height="${r(h)}" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/>`,
        text(x + (step - 14) / 2, base - h - 7, show(s), 'middle', true),
        text(x + (step - 14) / 2, base + 18, String(i + 1)),
      ];
    }),
    `<line x1="${left}" y1="${base}" x2="${width - 8}" y2="${base}" stroke="currentColor" stroke-width="1.5"/>`,
    text(left, base + 38, 'Year of the flow', 'start'),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${base + 48}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

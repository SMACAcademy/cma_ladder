/** V03 drawing: yearly cost of a van for cycles of one to four years, split in two parts. Drawn in the colour of the text. */
export interface CycleBar {
  years: number;
  /** Price less sale, spread over the years, in thousands of rupees. */
  value: number;
  /** Running costs, spread over the years, in thousands of rupees. */
  running: number;
}

export function cyclePicture(bars: readonly CycleBar[]): string {
  const base = 252;
  const scale = 0.6;
  const x = (i: number) => 24 + i * 72;
  const t = (tx: number, ty: number, s: string, more = '') => `<text x="${tx}" y="${ty}"${more}>${s}</text>`;
  const mid = ' text-anchor="middle"';
  const low = Math.min(...bars.map((b) => b.value + b.running));
  const parts = bars.map((b, i) => {
    const [r, v] = [Math.round(b.running * scale), Math.round(b.value * scale)];
    const all = b.value + b.running;
    return [
      `<rect x="${x(i)}" y="${base - r}" width="48" height="${r}" fill="currentColor" fill-opacity="0.35" stroke="currentColor"/>`,
      `<rect x="${x(i)}" y="${base - r - v}" width="48" height="${v}" fill="none" stroke="currentColor"/>`,
      t(x(i) + 24, base - r - v - 8, String(Math.round(all)), `${mid}${all === low ? ' font-weight="700"' : ''}`),
      t(x(i) + 24, base + 18, `${b.years} ${b.years === 1 ? 'year' : 'years'}`, mid),
    ].join('');
  });
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 296">',
    '<g fill="currentColor" font-size="12">',
    t(8, 16, 'Yearly cost in thousands of rupees'),
    ...parts,
    `<line x1="14" y1="${base}" x2="296" y2="${base}" stroke="currentColor" stroke-width="1.5"/>`,
    '<rect x="304" y="110" width="12" height="12" fill="none" stroke="currentColor"/>',
    t(322, 120, 'Price less sale'),
    '<rect x="304" y="190" width="12" height="12" fill="currentColor" fill-opacity="0.35" stroke="currentColor"/>',
    t(322, 200, 'Running costs'),
    t(24, 290, 'A new van after …'),
    '</g></svg>',
  ].join('');
}

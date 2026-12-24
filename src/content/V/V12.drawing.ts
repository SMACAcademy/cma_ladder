/** V12 drawing: the results of a project as bars, those with a loss filled, those with a gain open. */
export interface Result {
  npv: number;
  /** In per cent. */
  chance: number;
}
const [FIRST, STEP, WIDE, FOOT, TALL] = [43, 54, 34, 170, 3.4] as const;

/** Give the results from the lowest to the highest. */
export function resultBars(results: readonly Result[], average: number): string {
  const text = (x: number, y: number, s: string, bold = false) => `<text x="${x}" y="${y}" text-anchor="middle"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const line = (x1: number, y1: number, x2: number, y2: number, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${extra}/>`;
  const x = (i: number) => FIRST + i * STEP;
  const lost = results.filter((r) => r.npv < 0);
  const share = lost.reduce((s, r) => s + r.chance, 0);
  const border = x(lost.length) - STEP / 2;
  const bars = results.flatMap(({ npv, chance }, i) => {
    const high = Math.round(chance * TALL);
    return [
      `<rect x="${x(i) - WIDE / 2}" y="${FOOT - high}" width="${WIDE}" height="${high}" stroke="currentColor" stroke-width="1.5" fill="${npv < 0 ? 'currentColor' : 'none'}"/>`,
      text(x(i), FOOT - high - 7, `${chance}%`),
      text(x(i), FOOT + 17, `${npv < 0 ? '−' : ''}${Math.abs(npv)}`, true),
    ];
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 356 216"><g fill="currentColor" font-size="12">${[
    text((16 + border) / 2, 16, `loss: ${share}%`, true),
    text((border + 340) / 2, 16, `gain: ${100 - share}%`, true),
    line(border, 6, border, FOOT, ' stroke-dasharray="4 4"'),
    line(16, FOOT, 340, FOOT),
    ...bars,
    text(178, 208, `NPV in ₹ lakh, average ${average}`),
  ].join('')}</g></svg>`;
}

/** N12 drawing: what each further day costs, as columns, against what it brings, as a line in steps. */
export interface DayBar {
  /** Length that this day leads to. */
  to: number;
  /** In thousands of rupees. */
  cost: number;
  worth: number;
}
const r = (n: number) => Math.round(n * 10) / 10;

export function dayBars(bars: readonly DayBar[]): string {
  const [left, base, tall, step] = [92, 150, 118, 38];
  const top = Math.max(...bars.flatMap((b) => [b.cost, b.worth])) * 1.08;
  const y = (v: number) => base - (v / top) * tall;
  const x = (i: number) => left + i * step;
  const width = x(bars.length) + 8;
  const text = (px: number, py: number, s: string, anchor = 'middle', bold = false) => `<text x="${r(px)}" y="${r(py)}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const stairs = bars.flatMap((b, i) => [`${r(x(i))},${r(y(b.worth))}`, `${r(x(i + 1))},${r(y(b.worth))}`]);
  const body = [
    ...bars.map((b, i) => `<rect x="${r(x(i) + 6)}" y="${r(y(b.cost))}" width="${step - 12}" height="${r(base - y(b.cost))}" ${b.cost < b.worth ? 'fill="currentColor"' : 'fill="none"'} stroke="currentColor" stroke-width="1.5"/>`),
    `<polyline points="${stairs.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 3"/>`,
    text(4, y((bars[0] as DayBar).worth) + 4, 'It brings', 'start', true),
    `<line x1="${left - 4}" y1="${base}" x2="${width - 6}" y2="${base}" stroke="currentColor" stroke-width="1.5"/>`,
    text(4, base + 18, 'Down to day', 'start'),
    text(4, base + 38, 'It costs', 'start', true),
    text(4, base + 58, 'It brings', 'start', true),
    ...bars.flatMap((b, i) => [text(x(i) + step / 2, base + 18, String(b.to)), text(x(i) + step / 2, base + 38, String(b.cost), 'middle', true), text(x(i) + step / 2, base + 58, String(b.worth), 'middle', true)]),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${base + 66}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

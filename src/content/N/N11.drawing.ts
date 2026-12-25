/** N11 drawing: the curves of two paths over the same weeks, one narrow and one wide, with the date of the client. */
export interface Bell {
  name: string;
  mean: number;
  sd: number;
  /** Where the name stands: a week on the axis. */
  label: number;
}
const r = (n: number) => Math.round(n * 10) / 10;

export function twoBells(bells: readonly Bell[], from: number, to: number, every: number, date: number, unit: string): string {
  const [width, base, tall, left] = [370, 165, 120, 18];
  const x = (t: number) => left + ((t - from) / (to - from)) * (width - 2 * left);
  const least = Math.min(...bells.map((b) => b.sd));
  const y = (b: Bell, t: number) => base - (tall * least * Math.exp(-(((t - b.mean) / b.sd) ** 2) / 2)) / b.sd;
  const steps = Array.from({ length: (to - from) * 4 + 1 }, (_, i) => from + i / 4);
  const text = (px: number, py: number, s: string, bold = false) => `<text x="${r(px)}" y="${r(py)}" text-anchor="middle"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  /** The highest point of the curve under the name, which is about 70 wide. */
  const top = (b: Bell) => Math.min(...steps.filter((t) => Math.abs(x(t) - x(b.label)) < 38).map((t) => y(b, t)));
  const body = [
    ...bells.map((b, i) => `<polyline points="${steps.map((t) => `${r(x(t))},${r(y(b, t))}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="${i === 0 ? 3 : 1.8}"/>`),
    ...bells.map((b) => text(x(b.label), top(b) - 8, b.name, true)),
    `<line x1="${r(x(date))}" y1="24" x2="${r(x(date))}" y2="${base}" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3"/>`,
    text(x(date) + 22, 16, `Date: ${date}`, true),
    `<line x1="${left}" y1="${base}" x2="${width - left}" y2="${base}" stroke="currentColor" stroke-width="1.5"/>`,
    ...Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every).flatMap((t) => [`<line x1="${r(x(t))}" y1="${base}" x2="${r(x(t))}" y2="${base + 5}" stroke="currentColor" stroke-width="1.5"/>`, text(x(t), base + 19, String(t))]),
    text(width / 2, base + 38, unit),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${base + 46}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

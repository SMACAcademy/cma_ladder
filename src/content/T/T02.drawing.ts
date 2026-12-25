/** A small line chart for the lessons of T02, T03, T05 and T07: axes, lines or steps with their names, and marks. All in the colour of the text. */

const r = (n: number) => Math.round(n * 10) / 10;

export interface Curve {
  points: readonly (readonly [number, number])[];
  dashed?: boolean;
  thick?: boolean;
  /** Name, written beside the point it is tied to. */
  name?: { text: string; at: readonly [number, number]; anchor?: 'start' | 'middle' | 'end' };
}
export interface Chart {
  x: { from: number; to: number; ticks: readonly (readonly [number, string])[]; title: string };
  y: { from: number; to: number; ticks: readonly (readonly [number, string])[]; title: string };
  curves: readonly Curve[];
  dots?: readonly (readonly [number, number])[];
}

export function lineChart({ x, y, curves, dots = [] }: Chart): string {
  const [left, top, width, height] = [44, 24, 370, 236];
  const [right, bottom] = [width - 12, height - 40];
  const px = (v: number) => r(left + ((v - x.from) / (x.to - x.from)) * (right - left));
  const py = (v: number) => r(bottom - ((v - y.from) / (y.to - y.from)) * (bottom - top));
  const body: string[] = [
    `<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="currentColor" stroke-width="1.2"/>`,
    `<line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="currentColor" stroke-width="1.2"/>`,
    `<text x="2" y="13">${y.title}</text>`,
    `<text x="${r((left + right) / 2)}" y="${height - 5}" text-anchor="middle">${x.title}</text>`,
  ];
  for (const [v, text] of x.ticks) body.push(`<line x1="${px(v)}" y1="${bottom}" x2="${px(v)}" y2="${bottom + 4}" stroke="currentColor"/><text x="${px(v)}" y="${bottom + 17}" text-anchor="middle">${text}</text>`);
  for (const [v, text] of y.ticks) body.push(`<line x1="${left}" y1="${py(v)}" x2="${right}" y2="${py(v)}" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.3"/><text x="${left - 5}" y="${py(v) + 4}" text-anchor="end">${text}</text>`);
  for (const c of curves) {
    body.push(`<polyline points="${c.points.map(([a, b]) => `${px(a)},${py(b)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="${c.thick ? 2.6 : 1.5}"${c.dashed ? ' stroke-dasharray="6 4"' : ''}/>`);
    if (c.name) body.push(`<text x="${px(c.name.at[0])}" y="${py(c.name.at[1])}" text-anchor="${c.name.anchor ?? 'start'}" font-weight="700">${c.name.text}</text>`);
  }
  for (const [a, b] of dots) body.push(`<circle cx="${px(a)}" cy="${py(b)}" r="3.6" fill="currentColor"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

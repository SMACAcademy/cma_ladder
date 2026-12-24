/** The picture of N14: a profit curve with its low point, its rise, its top and its fall, each with the line that just touches it. In the colour of the text. */

export interface Touch {
  x: number;
  text: string;
  /** Where the words begin, in the units of the drawing. */
  at: [number, number];
}

export function profitCurve(profit: (x: number) => number, slope: (x: number) => number, last: number, touches: readonly Touch[], marks: readonly number[]): string {
  const [left, right, top, bottom] = [34, 360, 44, 236];
  const values = Array.from({ length: 101 }, (_, i) => profit((last * i) / 100));
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const X = (x: number) => left + ((right - left) * x) / last;
  const Y = (v: number) => bottom - ((bottom - top) * (v - low)) / (high - low);
  const r = (n: number) => Math.round(n * 10) / 10;
  const zero = Y(0);
  const body = [
    `<line x1="${left}" x2="${left}" y1="${top - 24}" y2="${bottom + 10}" stroke="currentColor"/>`,
    `<line x1="${left}" x2="${right}" y1="${r(zero)}" y2="${r(zero)}" stroke="currentColor" stroke-opacity="0.4"/>`,
    `<text x="${left + 6}" y="${top - 14}">Profit</text>`,
    `<text x="${left - 8}" y="${r(zero) + 4}" text-anchor="end">0</text>`,
    `<path d="${values.map((v, i) => `${i === 0 ? 'M' : 'L'}${r(X((last * i) / 100))} ${r(Y(v))}`).join('')}" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
  ];
  for (const t of touches) {
    const k = -(slope(t.x) * (Y(0) - Y(1))) / (X(1) - X(0));
    // A steep line hides in the curve unless it is longer than a level one.
    const half = (Math.abs(k) < 0.01 ? 34 : 62) / Math.sqrt(1 + k * k);
    const [cx, cy] = [X(t.x), Y(profit(t.x))];
    body.push(`<line x1="${r(cx - half)}" y1="${r(cy - half * k)}" x2="${r(cx + half)}" y2="${r(cy + half * k)}" stroke="currentColor" stroke-dasharray="5 3"/>`);
    body.push(`<circle cx="${r(cx)}" cy="${r(cy)}" r="4" fill="currentColor"/>`);
    body.push(`<text x="${t.at[0]}" y="${t.at[1]}">${t.text}</text>`);
  }
  for (const m of marks) {
    body.push(`<line x1="${r(X(m))}" x2="${r(X(m))}" y1="${bottom + 10}" y2="${bottom + 16}" stroke="currentColor"/>`);
    body.push(`<text x="${r(X(m))}" y="${bottom + 30}" text-anchor="middle">${m}</text>`);
  }
  body.push(`<line x1="${left}" x2="${right}" y1="${bottom + 10}" y2="${bottom + 10}" stroke="currentColor"/>`);
  body.push(`<text x="${(left + right) / 2}" y="${bottom + 48}" text-anchor="middle">Tonnes a day</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${bottom + 56}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

/** The picture of T22: a Pareto chart of returned kettles, bars in falling order with the running total. Drawn in the colour of the text. */
export interface Reason {
  name: string;
  cases: number;
}

const r = (n: number) => Math.round(n * 10) / 10;

export function paretoPicture(reasons: readonly Reason[]): string {
  const [left, top, right, bottom] = [40, 18, 316, 178];
  const total = reasons.reduce((a, x) => a + x.cases, 0);
  const step = (right - left) / reasons.length;
  const y = (share: number) => r(bottom - (bottom - top) * share);
  let sum = 0;
  const dots = reasons.map((x, i) => {
    sum += x.cases;
    return { x: r(left + step * (i + 0.5)), y: y(sum / total), text: `${Math.round((100 * sum) / total)}%` };
  });
  const mid = (top + bottom) / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 226"><g fill="currentColor" font-size="12">`,
    `<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="currentColor"/><line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="currentColor"/>`,
    ...reasons.map((x, i) => {
      const [bx, by, mx] = [r(left + step * i + 5), y(x.cases / total), r(left + step * (i + 0.5))];
      return (
        `<rect x="${bx}" y="${by}" width="${r(step - 10)}" height="${r(bottom - by)}" fill-opacity="${i < 2 ? 0.45 : 0.16}" stroke="currentColor"/>` +
        `<text x="${mx}" y="${bottom - by < 18 ? r(by - 4) : bottom - 5}" text-anchor="middle" font-size="11">${x.cases}</text><text x="${mx}" y="${bottom + 16}" text-anchor="middle" font-size="11">${x.name}</text>`
      );
    }),
    `<polyline points="${dots.map((p) => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    // The first share stands left of its dot, clear of the line that climbs from there.
    ...dots.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="3"/><text x="${i === 0 ? p.x + 3 : p.x}" y="${r(p.y - 7)}" text-anchor="${i === 0 ? 'end' : 'middle'}" font-size="11" font-weight="700">${p.text}</text>`),
    `<text x="${left - 14}" y="${mid}" text-anchor="middle" transform="rotate(-90 ${left - 14} ${mid})">Share of all returns</text>`,
    `<text x="${(left + right) / 2}" y="${bottom + 38}" text-anchor="middle">Reason for the return</text>`,
    '</g></svg>',
  ].join('');
}

/** The drawing of K04: the way of an order today, step after step, and redrawn, with three steps side by side. Numbers stand in the boxes, and the words below. */
export interface Span {
  no: number;
  from: number;
  hours: number;
}

const box = (s: Span, y: number, scale: number) => {
  const [x, w] = [16 + s.from * scale, s.hours * scale];
  return `<rect x="${x}" y="${y}" width="${w}" height="22" fill="currentColor" fill-opacity="0.12" stroke="currentColor"/>`
    + `<text x="${x + w / 2}" y="${y + 16}" text-anchor="middle">${s.no}</text>`;
};

export function twoWays(today: readonly Span[], redrawn: readonly (readonly Span[])[], hours: readonly [number, number], names: readonly [string, string]): string {
  const scale = 328 / hours[0];
  const top = 92;
  const end = top + redrawn.length * 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${end + 52}"><g fill="currentColor" font-size="12">`
    + `<text x="16" y="18" font-weight="600">Today: ${hours[0]} hours</text>${today.map((s) => box(s, 28, scale)).join('')}`
    + `<text x="16" y="${top - 12}" font-weight="600">Redrawn: ${hours[1]} hours</text>`
    + redrawn.map((row, i) => row.map((s) => box(s, top + i * 28, scale)).join('')).join('')
    + `<text x="16" y="${end + 22}">${names[0]}</text><text x="16" y="${end + 40}">${names[1]}</text></g></svg>`;
}

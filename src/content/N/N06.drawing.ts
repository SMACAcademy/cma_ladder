/** The picture of N06: the same five towns twice, first as small rounds and then as one round trip. In the colour of the text. */
const AT: Record<string, readonly [number, number]> = { A: [90, 62], D: [90, 142], C: [200, 162], E: [290, 102], B: [200, 44] };
const R = 13;

/** An arrow from the edge of one circle to the edge of the next, bent to the side by `bend`. */
function arrow(from: string, to: string, bend: number): string {
  const [[x1, y1], [x2, y2]] = [AT[from] as readonly [number, number], AT[to] as readonly [number, number]];
  const d = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
  const [mx, my] = [(x1 + x2) / 2 - uy * bend, (y1 + y2) / 2 + ux * bend];
  const edge = (x: number, y: number, gap: number) => { const l = Math.hypot(mx - x, my - y); return [x + ((mx - x) / l) * gap, y + ((my - y) / l) * gap] as const; };
  const [a, tip] = [edge(x1, y1, R + 3), edge(x2, y2, R + 3)];
  const l = Math.hypot(tip[0] - mx, tip[1] - my);
  const [vx, vy] = [(tip[0] - mx) / l, (tip[1] - my) / l];
  const p = (x: number, y: number) => `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
  const back = [tip[0] - vx * 9, tip[1] - vy * 9] as const;
  return `<path d="M${p(...a)} Q${p(mx, my)} ${p(...back)}" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="${p(...tip)} ${p(back[0] - vy * 5, back[1] + vx * 5)} ${p(back[0] + vy * 5, back[1] - vx * 5)}" fill="currentColor"/>`;
}
const panel = (top: number, title: string, legs: string) =>
  `<g transform="translate(0 ${top})"><text x="185" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${title}</text>${legs}${Object.entries(AT)
    .map(([t, [x, y]]) => `<circle cx="${x}" cy="${y}" r="${R}" fill="currentColor" fill-opacity="0.1" stroke="currentColor"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${t}</text>`)
    .join('')}</g>`;

export const roundsPicture: string = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 376">${panel(0, 'Lowest assignment: 84 km, two rounds', arrow('A', 'D', 16) + arrow('D', 'A', 16) + arrow('B', 'C', 0) + arrow('C', 'E', 0) + arrow('E', 'B', 0))}${panel(192, 'Shortest round trip: 85 km', arrow('A', 'D', 0) + arrow('D', 'C', 0) + arrow('C', 'E', 0) + arrow('E', 'B', 0) + arrow('B', 'A', 0))}</svg>`;

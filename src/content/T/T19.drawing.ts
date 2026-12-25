/** The precedence network of T19: tasks as circles with their time, and arrows for what must come first. */

const r = (n: number) => Math.round(n * 10) / 10;

export interface Node {
  id: string;
  time: number;
  x: number;
  y: number;
  after: readonly string[];
}

const R = 21;
export function networkPicture(nodes: readonly Node[]): string {
  const body: string[] = [];
  for (const to of nodes) {
    for (const id of to.after) {
      const from = nodes.find((n) => n.id === id) as Node;
      const [dx, dy] = [to.x - from.x, to.y - from.y];
      const len = Math.hypot(dx, dy);
      const [ux, uy] = [dx / len, dy / len];
      const tip = { x: to.x - ux * (R + 2), y: to.y - uy * (R + 2) };
      const base = { x: tip.x - ux * 8, y: tip.y - uy * 8 };
      body.push(`<line x1="${r(from.x + ux * R)}" y1="${r(from.y + uy * R)}" x2="${r(base.x)}" y2="${r(base.y)}" stroke="currentColor" stroke-width="1.5"/>`);
      body.push(`<path d="M${r(tip.x)} ${r(tip.y)}L${r(base.x - uy * 4)} ${r(base.y + ux * 4)}L${r(base.x + uy * 4)} ${r(base.y - ux * 4)}Z"/>`);
    }
    body.push(`<circle cx="${to.x}" cy="${to.y}" r="${R}" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`);
    body.push(`<text x="${to.x}" y="${to.y - 2}" text-anchor="middle" font-weight="700">${to.id}</text>`);
    body.push(`<text x="${to.x}" y="${to.y + 12}" text-anchor="middle">${to.time}</text>`);
  }
  const height = Math.max(...nodes.map((n) => n.y)) + R + 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${height}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

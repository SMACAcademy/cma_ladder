/** A strategy map for S04: four rows, one for each perspective, with arrows from the bottom to the top. */
export interface MapRow {
  /** The perspective, on one or two short lines parted by a stroke; it stands left of the boxes, clear of the arrows. */
  view: string;
  boxes: readonly string[];
}

/** From the top to the bottom. Every box has at most two short lines, parted by a stroke. */
export const LAUNDRY: readonly MapRow[] = [
  { view: 'Financial', boxes: ['More profit per|kilogram washed'] },
  { view: 'Customer', boxes: ['Hospitals stay|for years', 'New hospitals|join'] },
  { view: 'Internal|process', boxes: ['Linen always|on time', 'No stains,|no mix-ups'] },
  { view: 'Learning|and growth', boxes: ['Staff know the|new machines', 'Each bag can|be traced'] },
];

const [W, ROW, BOX, TALL] = [360, 78, 128, 42];

export function mapPicture(rows: readonly MapRow[]): string {
  const centre = (n: number, i: number) => (n === 1 ? 216 : 146 + i * 140);
  const boxes = rows.map((r, y) => {
    const top = y * ROW + 8;
    const view = r.view.split('|');
    const label = view.map((l, k) => `<text x="4" y="${top + (view.length === 1 ? 25 : 17 + k * 16)}" font-weight="700">${l}</text>`).join('');
    return label + r.boxes.map((b, i) => {
      const x = centre(r.boxes.length, i);
      const lines = b.split('|');
      return `<rect x="${x - BOX / 2}" y="${top}" width="${BOX}" height="${TALL}" rx="8" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.3"/>`
        + lines.map((l, k) => `<text x="${x}" y="${top + 17 + k * 16}" text-anchor="middle">${l}</text>`).join('');
    }).join('');
  }).join('');
  const arrows = rows.slice(1).map((r, y) => {
    const above = rows[y] as MapRow;
    const [from, to] = [(y + 1) * ROW + 8, y * ROW + 8 + TALL];
    return r.boxes.map((_, i) => {
      const [x1, x2] = [centre(r.boxes.length, i), centre(above.boxes.length, Math.min(i, above.boxes.length - 1))];
      return `<path d="M${x1 + (x1 === x2 ? 0 : (x2 - x1) * 0.35)} ${from}L${x2 - (x1 === x2 ? 0 : (x2 - x1) * 0.35)} ${to + 3}" stroke="currentColor" stroke-width="1.5" marker-end="url(#s04-tip)"/>`;
    }).join('');
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${rows.length * ROW - 20}"><defs><marker id="s04-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs><g fill="none">${arrows}</g><g fill="currentColor" font-size="12.5">${boxes}</g></svg>`;
}

export const MAP_ALT = 'A strategy map in four rows. Bottom: staff know the new machines; each bag can be traced. Arrows lead up to: linen always on time; no stains, no mix-ups. From there to: hospitals stay for years; new hospitals join. Top: more profit per kilogram washed.';

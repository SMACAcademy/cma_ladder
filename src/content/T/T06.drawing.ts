/** A product tree for the lesson of T06: boxes in levels, joined by lines, in the colour of the text. */

export interface Box {
  /** Middle of the box, and its level counted from the top. */
  x: number;
  level: number;
  name: string;
  /** Second line, such as '× 2'. */
  note?: string;
  /** Index of the box above. */
  under?: number;
}

export function productTree(boxes: readonly Box[], width = 370): string {
  const [w, h, step, left] = [92, 38, 74, 0];
  const top = (b: Box) => 6 + b.level * step;
  const body: string[] = [];
  for (const b of boxes) {
    const p = b.under === undefined ? undefined : boxes[b.under];
    if (p) {
      const mid = top(p) + h + (step - h) / 2;
      body.push(`<path d="M${p.x} ${top(p) + h}V${mid}H${b.x}V${top(b)}" fill="none" stroke="currentColor" stroke-width="1.2"/>`);
    }
  }
  for (const b of boxes) {
    body.push(`<rect x="${b.x - w / 2 + left}" y="${top(b)}" width="${w}" height="${h}" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
    body.push(`<text x="${b.x}" y="${top(b) + (b.note ? 16 : 23)}" text-anchor="middle" font-weight="700">${b.name}</text>`);
    if (b.note) body.push(`<text x="${b.x}" y="${top(b) + 31}" text-anchor="middle">${b.note}</text>`);
  }
  const height = 12 + Math.max(...boxes.map((b) => top(b))) + h;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

/** Three charts for S12, one below the other: functional, multidivisional and matrix, in the colour of the text. */
const box = (x: number, y: number, w: number, text: string, bold = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="26" rx="4" fill="currentColor" fill-opacity="${bold ? 0.14 : 0.06}" stroke="currentColor"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle"${bold ? ' font-weight="700"' : ''}>${text}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" fill="none"/>`;
const title = (y: number, text: string) => `<text x="4" y="${y}" font-weight="700" font-size="14">${text}</text>`;

export const FUNCTIONS = ['Buying', 'Works', 'Sales', 'Accounts'] as const;
export const DIVISIONS = ['Tea', 'Spices', 'Dairy'] as const;

export function structurePicture(): string {
  const out: string[] = [title(16, 'Functional: by kind of work'), box(130, 28, 100, 'Director', true), line(180, 54, 180, 66), line(46, 66, 314, 66)];
  FUNCTIONS.forEach((f, i) => out.push(line(46 + i * 89.3, 66, 46 + i * 89.3, 78), box(6 + i * 89.3, 78, 80, f)));

  out.push(title(142, 'Multidivisional: by product or region'), box(130, 154, 100, 'Head office', true), line(180, 180, 180, 192), line(60, 192, 300, 192));
  DIVISIONS.forEach((d, i) => {
    const x = 8 + i * 120;
    out.push(line(x + 52, 192, x + 52, 204), box(x, 204, 104, d, true), `<text x="${x + 52}" y="246" text-anchor="middle">works, sales,</text><text x="${x + 52}" y="262" text-anchor="middle">accounts</text>`);
  });

  out.push(title(298, 'Matrix: two lines cross'));
  const cols = [120, 210, 300];
  ['Buying', 'Works', 'Sales'].forEach((f, i) => out.push(box((cols[i] as number) - 38, 310, 76, f, true), line(cols[i] as number, 336, cols[i] as number, 430)));
  ['Tea', 'Spices'].forEach((d, r) => {
    const y = 370 + r * 46;
    out.push(box(4, y - 13, 66, d, true), line(70, y, 340, y), ...cols.map((x) => `<circle cx="${x}" cy="${y}" r="7" fill="currentColor"/>`));
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 364 436"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const STRUCTURE_ALT = 'Three charts. Functional: under a director stand the departments buying, works, sales and accounts. Multidivisional: under the head office stand the divisions tea, spices and dairy, each with works, sales and accounts of its own. Matrix: the lines of the functions run down and the lines of the products run across; at each crossing stand people who report to both.';

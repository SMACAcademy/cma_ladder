/** V16 drawing: lender, trust, borrowers and three classes, with the order in which the classes are paid. */
const text = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}" text-anchor="middle"${more}>${s}</text>`;
const box = (x: number, y: number, h: number, lines: readonly string[]) =>
  `<rect x="${x}" y="${y}" width="104" height="${h}" rx="6" fill="currentColor" fill-opacity="0.08" stroke="currentColor"/>${lines.map((l, i) => text(x + 52, y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 17, l, i === 0 ? ' font-weight="700"' : '')).join('')}`;
const arrow = (x1: number, x2: number, y: number, label: string) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="currentColor" stroke-width="1.5" marker-end="url(#v16a)"/>${text((x1 + x2) / 2, y - 6, label)}`;

/** `sizes`: the three classes in crores, senior first. */
export function dealPicture(sizes: readonly [string, string, string]): string {
  const [a, b, c] = sizes;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 270" font-size="12"><defs><marker id="v16a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="currentColor"/></marker></defs><g fill="currentColor">${[
    box(6, 20, 74, ['Lender', 'sells the pool']),
    box(6, 134, 60, ['Borrowers', 'owe the loans']),
    box(190, 20, 174, ['Trust', 'holds the pool']),
    box(350, 20, 50, ['Class A', a]),
    box(350, 82, 50, ['Class B', b]),
    box(350, 144, 50, ['Class C', c]),
    arrow(110, 188, 44, 'Loans'),
    arrow(190, 112, 82, 'Price'),
    arrow(110, 188, 168, 'Instalments'),
    arrow(294, 348, 48, 'first'),
    arrow(294, 348, 110, 'then'),
    arrow(294, 348, 172, 'last'),
    text(230, 226, 'Payments go to class A first.'),
    text(230, 246, 'Losses hit class C first.'),
  ].join('')}</g></svg>`;
}

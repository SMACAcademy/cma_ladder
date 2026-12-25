/** The drawing of K03: what each function of a lamp costs, and what it is worth to buyers. Names in a column of their own, two bars beside each. */
export interface FunctionBar {
  name: string;
  cost: number;
  worth: number;
}

export function functionPicture(rows: readonly FunctionBar[]): string {
  const x0 = 128;
  const scale = 1.35;
  const bar = (y: number, v: number, opacity: number) =>
    `<rect x="${x0}" y="${y}" width="${v * scale}" height="15" fill="currentColor" fill-opacity="${opacity}" stroke="currentColor"/>`
    + `<text x="${x0 + v * scale + 7}" y="${y + 12}">${v}</text>`;
  const h = 46 + rows.length * 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${h}"><g fill="currentColor" font-size="12">`
    + '<rect x="4" y="6" width="13" height="13" fill="currentColor" fill-opacity="0.45" stroke="currentColor"/><text x="24" y="17">Cost (₹)</text>'
    + '<rect x="104" y="6" width="13" height="13" fill="currentColor" fill-opacity="0.08" stroke="currentColor"/><text x="124" y="17">Worth to buyers (₹)</text>'
    + rows.map((r, i) => {
      const y = 38 + i * 48;
      return `<text x="4" y="${y + 20}">${r.name}</text>${bar(y, r.cost, 0.45)}${bar(y + 17, r.worth, 0.08)}`;
    }).join('')
    + '</g></svg>';
}

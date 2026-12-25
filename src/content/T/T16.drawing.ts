/** The picture of a shop at work for T16 (and of a counter for T17 and a line for T19): bars over time, one line for each machine, in the colour of the text. */

const r = (n: number) => Math.round(n * 10) / 10;

export interface Block {
  start: number;
  end: number;
  label: string;
}
export interface Lane {
  name: string;
  blocks: readonly Block[];
}

/** Work as outlined blocks with their job inside; idle time stays empty, with a dashed line below it. */
export function lanePicture(lanes: readonly Lane[], end: number, every: number, unit: string): string {
  const [left, top, row, width] = [66, 8, 40, 370];
  const scale = (width - left - 10) / end;
  const x = (t: number) => r(left + t * scale);
  const bottom = top + lanes.length * row + 2;
  const body: string[] = [];
  for (let t = 0; t <= end; t += every) {
    body.push(`<line x1="${x(t)}" y1="${top}" x2="${x(t)}" y2="${bottom}" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.4"/>`);
    body.push(`<text x="${x(t)}" y="${bottom + 14}" text-anchor="middle">${t}</text>`);
  }
  lanes.forEach((lane, i) => {
    const y = top + i * row + 6;
    body.push(`<text x="2" y="${y + 18}">${lane.name}</text>`);
    body.push(`<line x1="${x(0)}" y1="${y + 26}" x2="${x(end)}" y2="${y + 26}" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>`);
    for (const b of lane.blocks) {
      body.push(`<rect x="${x(b.start)}" y="${y}" width="${r((b.end - b.start) * scale)}" height="26" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>`);
      body.push(`<text x="${r(left + ((b.start + b.end) / 2) * scale)}" y="${y + 17}" text-anchor="middle" font-weight="700">${b.label}</text>`);
    }
  });
  body.push(`<text x="${r((left + width) / 2)}" y="${bottom + 29}" text-anchor="middle">${unit}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${bottom + 34}"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
}

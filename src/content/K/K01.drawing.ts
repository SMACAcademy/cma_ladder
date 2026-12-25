/** The drawing of K01: what makes one kettle dearer than that of the rival, cause by cause. Names in a column of their own, bars beside it. */
export interface Cause {
  name: string;
  /** Rupees a unit above the rival; below nil the firm is cheaper. */
  gap: number;
}

export function causesPicture(causes: readonly Cause[], total: number): string {
  const zero = 200;
  const scale = 1.4;
  const rowOf = (c: Cause, i: number, strong = false) => {
    const y = 26 + i * 28;
    const w = Math.abs(c.gap) * scale;
    const x = c.gap < 0 ? zero - w : zero;
    const label = `${c.gap < 0 ? '−' : '+'}${Math.abs(c.gap)}`;
    const bold = strong ? ' font-weight="700"' : '';
    return `<text x="4" y="${y + 13}"${bold}>${c.name}</text>`
      + `<rect x="${x}" y="${y}" width="${w}" height="18" fill="currentColor" fill-opacity="${strong ? 0.45 : 0.2}" stroke="currentColor"/>`
      + `<text x="${(c.gap < 0 ? zero : zero + w) + 8}" y="${y + 13}"${bold}>${label}</text>`;
  };
  const last = causes.length;
  const h = 26 + (last + 1) * 28 + 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${h}"><g fill="currentColor" font-size="12">`
    + '<text x="4" y="13">Rupees a kettle above the rival</text>'
    + `<path d="M${zero} 22V${h - 4}" stroke="currentColor" stroke-opacity="0.45"/>`
    + causes.map((c, i) => rowOf(c, i)).join('')
    + rowOf({ name: 'Whole gap', gap: total }, last, true)
    + '</g></svg>';
}

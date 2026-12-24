/** The drawing of K02: control holds the unit cost near its standard, and reduction moves the standard down. Labels stand clear of the lines. */
const wave = (from: number, y: number, ups: readonly number[]): string => ups.map((d, i) => `${i === 0 ? 'M' : 'L'}${from + i * 18} ${y + d}`).join('');

export const CONTROL_PICTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 204"><g fill="currentColor" font-size="12.5">'
  + '<text x="4" y="14">Unit cost</text>'
  + '<text x="316" y="198">Time</text>'
  + '<g fill="none" stroke="currentColor">'
  + '<path d="M28 24V180H352" stroke-width="1.2"/>'
  + '<path d="M28 74H190M190 130H350" stroke-dasharray="5 4"/>'
  + `<path d="${wave(30, 74, [-4, 8, -10, 5, -7, 9, -5, 6, 0])}" stroke-width="2"/>`
  + `<path d="${wave(194, 130, [0, -6, 8, -9, 5, -7, 8, -4, 3])}" stroke-width="2"/>`
  + '<path d="M190 78V122" stroke-width="2"/>'
  + '</g>'
  + '<path d="M185 118L190 128L195 118Z"/>'
  + '<text x="40" y="48">Control holds the old standard</text>'
  + '<text x="204" y="104" font-weight="700">Reduction lowers it</text>'
  + '<text x="168" y="164">Control holds the new one</text>'
  + '</g></svg>';

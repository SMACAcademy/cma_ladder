/** V19 drawings: three paths of growth, and the value of a share as growth comes near the required return. Drawn in the colour of the text. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${more}/>`;
const open = (w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`;

/** Growth of the dividend over the years: steady, in two stages, and fading in a straight line. */
export function pathsPicture(): string {
  const panel = (x: number, path: string, head: string) => [
    line(x, 60, x, 180, ' stroke-width="1.5"'),
    line(x, 180, x + 120, 180, ' stroke-width="1.5"'),
    `<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${path}"/>`,
    `<g fill="currentColor" font-size="12">${t(x + 60, 30, head, ' text-anchor="middle"')}${t(x + 60, 198, 'Years', ' text-anchor="middle"')}</g>`,
  ].join('');
  return [
    open(470, 210),
    panel(30, '30,150 150,150', 'Steady growth'),
    panel(185, '185,80 235,80 235,150 305,150', 'Two stages'),
    panel(340, '340,80 410,150 460,150', 'H-model'),
    '<g fill="currentColor" font-size="12">',
    t(90, 142, '6%', ' text-anchor="middle"'),
    t(210, 72, '20%', ' text-anchor="middle"'), t(270, 142, '6%', ' text-anchor="middle"'),
    t(348, 72, '20%'), t(440, 142, '6%', ' text-anchor="middle"'),
    '</g></svg>',
  ].join('');
}

/** Values for a next dividend of ₹ 6 and a required return of 14%. */
export const CURVE: readonly [number, number][] = [[0, 42.86], [4, 60], [8, 100], [10, 150], [12, 300]];
export function curvePicture(): string {
  const x = (g: number) => 60 + g * 25;
  const y = (v: number) => 220 - v * 0.6;
  const points = Array.from({ length: 25 }, (_, i) => i / 2).map((g) => `${x(g)},${Math.round(y(600 / (14 - g)) * 10) / 10}`).join(' ');
  return [
    open(450, 280),
    line(60, 30, 60, 220, ' stroke-width="1.5"'),
    line(60, 220, 430, 220, ' stroke-width="1.5"'),
    line(x(14), 30, x(14), 220, ' stroke-width="1" stroke-dasharray="4 4"'),
    `<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${points}"/>`,
    CURVE.map(([g, v]) => `<circle cx="${x(g)}" cy="${y(v)}" r="4" fill="currentColor"/>`).join(''),
    '<g fill="currentColor" font-size="12">',
    t(68, 180, '₹ 43'), t(x(4), y(60) - 12, '₹ 60', ' text-anchor="middle"'), t(x(8) - 8, y(100) - 10, '₹ 100', ' text-anchor="end"'), t(x(10) - 10, y(150) - 6, '₹ 150', ' text-anchor="end"'), t(x(12) - 10, y(300) + 6, '₹ 300', ' text-anchor="end"'),
    [0, 4, 8, 12, 14].map((g) => t(x(g), 238, `${g}%`, ' text-anchor="middle"')).join(''),
    t(60, 20, 'Value of a share'), t(245, 264, 'Lasting growth (14% required, next dividend ₹ 6)', ' text-anchor="middle"'),
    '</g></svg>',
  ].join('');
}

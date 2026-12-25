/** V18 drawings: the parts of a candle, and a head-and-shoulders top with its neckline and target. Drawn in the colour of the text. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${more}/>`;
const open = (w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`;

/** Two days: one that closes higher than it opened, one that closes lower. */
export function candlePicture(): string {
  const candle = (x: number, light: boolean) => [
    line(x, 40, x, 80, ' stroke-width="2"'),
    line(x, 160, x, 200, ' stroke-width="2"'),
    `<rect x="${x - 18}" y="80" width="36" height="80" stroke="currentColor" stroke-width="2" fill="${light ? 'none' : 'currentColor'}"/>`,
  ].join('');
  return [
    open(420, 240),
    candle(110, true),
    candle(310, false),
    '<g fill="currentColor" font-size="12">',
    t(120, 44, 'Highest price'), t(134, 84, 'Close'), t(134, 164, 'Open'), t(120, 204, 'Lowest price'),
    t(320, 44, 'Highest price'), t(334, 84, 'Open'), t(334, 164, 'Close'), t(320, 204, 'Lowest price'),
    t(110, 232, 'A day with a gain', ' text-anchor="middle"'), t(310, 232, 'A day with a loss', ' text-anchor="middle"'),
    '</g></svg>',
  ].join('');
}

/** Head at 660, shoulders near 610, neckline at 570, target at 480. */
export function headPicture(): string {
  return [
    open(440, 290),
    '<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="20,190 80,100 125,140 190,50 255,140 305,102 340,140 366,170"/>',
    '<polyline fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5" points="366,170 410,230"/>',
    line(60, 140, 425, 140, ' stroke-width="1.5" stroke-dasharray="7 4"'),
    line(330, 230, 425, 230, ' stroke-width="1.5"'),
    line(190, 62, 190, 136, ' stroke-width="1" stroke-dasharray="2 3"'),
    '<g fill="currentColor" font-size="12">',
    t(80, 90, 'Left shoulder 612', ' text-anchor="middle"'),
    t(190, 40, 'Head 660', ' text-anchor="middle"'),
    t(320, 92, 'Right shoulder 610', ' text-anchor="middle"'),
    t(200, 118, '90'),
    t(100, 160, 'Neckline 570'),
    t(322, 234, 'Target 570 − 90 = 480', ' text-anchor="end"'),
    t(20, 282, 'Prices in ₹. The break is a close below the neckline.'),
    '</g></svg>',
  ].join('');
}

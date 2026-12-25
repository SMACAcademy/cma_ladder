/** V33: the variance of two shares, of the best mix of them, and of the index, each split into a market part and an own part. */
const [BASE, SCALE, WIDE] = [196, 1 / 7, 44];
export const BARS = [
  { name: ['Malabar', 'Tea'], market: 100, own: 100, x: 52 },
  { name: ['Girnar', 'Cement'], market: 900, own: 150, x: 128 },
  { name: ['Best mix,', '60 : 40'], market: 324, own: 60, x: 204 },
  { name: ['The', 'index'], market: 400, own: 0, x: 280 },
] as const;
const px = (n: number) => Math.round(n * 10) / 10;
const text = (x: number, y: number, words: string, extra = ' text-anchor="middle"') => `<text x="${x}" y="${y}"${extra}>${words}</text>`;
const box = (x: number, top: number, bottom: number) => `M${x} ${px(top)}H${x + WIDE}V${px(bottom)}H${x}Z`;
const sizes = BARS.map((b) => ({ ...b, split: BASE - b.market * SCALE, top: BASE - (b.market + b.own) * SCALE }));

export const splitBars =
  '<svg viewBox="0 0 360 236" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="currentColor" fill-opacity="0.55">${sizes.map((b) => `<rect x="${b.x}" y="${px(b.split)}" width="${WIDE}" height="${px(BASE - b.split)}"/>`).join('')}<rect x="190" y="26" width="12" height="12"/></g>` +
  `<g fill="none" stroke="currentColor"><path d="M30 ${BASE}H346" stroke-width="1.5"/><path d="${sizes.map((b) => box(b.x, b.top, BASE) + (b.own > 0 ? `M${b.x} ${px(b.split)}H${b.x + WIDE}` : '')).join('')}" stroke-width="1.5"/><path d="M190 46H202V58H190Z" stroke-width="1.5"/></g>` +
  `<g fill="currentColor" font-size="12">${sizes.map((b) => text(b.x + WIDE / 2, Math.round(b.top) - 7, (b.market + b.own).toLocaleString('en-IN'), ' text-anchor="middle" font-weight="700"') + text(b.x + WIDE / 2, 213, b.name[0]) + text(b.x + WIDE / 2, 229, b.name[1])).join('')}${text(209, 36, 'market part', '')}${text(209, 56, 'own part', '')}${text(8, 18, 'Variance', '')}</g></svg>`;

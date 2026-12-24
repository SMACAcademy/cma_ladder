/** V06: from the yearly surplus of the firm to that of society, drawn from the figures of the lesson (₹ lakh). */
export const STEPS = [
  ['Firm', 80],
  ['Taxes', 30],
  ['Labour', 24],
  ['Ash', 9],
  ['Dust', -15],
] as const;
export const TOTAL = STEPS.reduce((s, [, v]) => s + v, 0);

const [BASE, WIDE, GAP, LEFT] = [186, 38, 57, 14];
const px = (v: number) => v;
const text = (x: number, y: number, words: string, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle"${extra}>${words}</text>`;
const sign = (v: number) => (v < 0 ? `−${-v}` : `+${v}`);

let level = 0;
const bars = [...STEPS.map(([name, v], i) => {
  const [low, high] = i === 0 ? [0, v] : [Math.min(level, level + v), Math.max(level, level + v)];
  level += v;
  return { name, low, high, tag: i === 0 ? String(v) : sign(v), full: i === 0, level };
}), { name: 'Society', low: 0, high: TOTAL, tag: String(TOTAL), full: true, level: TOTAL }];

const x = (i: number) => LEFT + i * GAP;
export const bridge =
  '<svg viewBox="0 0 350 212" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="currentColor">${bars.map((b, i) => `<rect x="${x(i)}" y="${BASE - px(b.high)}" width="${WIDE}" height="${px(b.high - b.low)}" fill-opacity="${b.full ? 0.55 : 0.22}"/>`).join('')}</g>` +
  `<g fill="none" stroke="currentColor"><path d="M8 ${BASE}H342" stroke-width="1.5"/><path d="${bars.slice(0, -1).map((b, i) => `M${x(i) + WIDE} ${BASE - px(b.level)}H${x(i + 1)}`).join('')}" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.45"/></g>` +
  `<g fill="currentColor" font-size="12">${bars.map((b, i) => text(x(i) + WIDE / 2, BASE - px(b.high) - 7, b.tag, ' font-weight="700"') + text(x(i) + WIDE / 2, BASE + 17, b.name)).join('')}</g></svg>`;

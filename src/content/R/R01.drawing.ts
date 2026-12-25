/** R01: the normal curve of the results of a day, with the 5% of days beyond the value at risk. */
const [LEFT, RIGHT, MID, BASE, UNIT, TOP] = [16, 344, 190, 150, 48, 112];
/** z value of the border drawn, and the figures of the lesson under it. */
export const BORDER = { z: 1.65, amount: 'Loss of ₹ 4.95 lakh' } as const;
export const xOf = (z: number): number => MID + z * UNIT;
export const yOf = (z: number): number => BASE - TOP * Math.exp((-z * z) / 2);
/** Points along the curve: enough for a round top. */
const STEPS = 72;
const path = (from: number, to: number): string => {
  const points: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const z = from + ((to - from) * i) / STEPS;
    points.push(`${Math.round(xOf(z) * 10) / 10} ${Math.round(yOf(z) * 10) / 10}`);
  }
  return points.join('L');
};
const [low, high] = [(LEFT - MID) / UNIT, (RIGHT - MID) / UNIT];
const x = Math.round(xOf(-BORDER.z) * 10) / 10;
/** Middle of the words under the border: a little to its left, so that they keep clear of the 0. */
const LABEL = 94;
const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const [middle, bold] = [' text-anchor="middle"', ' font-weight="700"'];

export const curveOfADay =
  '<svg viewBox="0 0 360 212" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<path d="M${path(low, -BORDER.z)}V${BASE}H${LEFT}Z" fill="currentColor" fill-opacity="0.35" stroke="none"/>` +
  `<g fill="none" stroke="currentColor"><path d="M${path(low, high)}" stroke-width="2"/><path d="M${LEFT} ${BASE}H${RIGHT}" stroke-width="1.5"/><path d="M${x} 60V${BASE + 8}" stroke-width="2" stroke-dasharray="5 3"/><path d="M${MID} ${BASE}V${BASE + 6}" stroke-width="1.5"/></g>` +
  `<g fill="currentColor" font-size="12">${text(8, 48, '5% of the days')}${text(MID, 112, '95% of the days', middle + bold)}${text(LABEL, BASE + 24, BORDER.amount, middle + bold)}${text(MID, BASE + 24, '0', middle)}${text(LABEL, BASE + 42, 'Value at risk', middle)}${text(216, BASE + 42, 'Results of one day')}</g></svg>`;

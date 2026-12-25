/** R04 drawing: the result at expiry of the four basic positions, in four small fields. */
import { bought, resultAt, written, type Leg } from '@/engine/markets/optionPayoff';
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number | string, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${more}/>`;

const field = (ox: number, oy: number, title: string, leg: Leg, strike: number) => {
  const p = leg.premium;
  const x = (s: number) => ox + 10 + (s - (strike - 60)) * 1.5;
  const y = (r: number) => oy + 75 - r * 1.2;
  const [buys, call] = [leg.qty > 0, leg.kind === 'call'];
  const even = call ? strike + p : strike - p;
  const points = [strike - 60, strike, strike + 60].map((s) => `${toDecimals(x(s), 1)},${toDecimals(y(resultAt([leg], s)), 1)}`).join(' ');
  return {
    lines: `${line(ox + 10, oy + 22, ox + 10, oy + 130)}${line(ox + 10, oy + 75, ox + 192, oy + 75)}<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${points}"/>`,
    words: [
      t(ox + 10, oy + 13, title, ' font-weight="bold"'),
      t(x(strike), oy + (buys ? 69 : 91), String(strike), ' text-anchor="middle"'),
      t(x(even) + (call ? 10 : -10), oy + (buys ? 91 : 69), String(even), call ? '' : ' text-anchor="end"'),
      t(ox + (call ? 16 : 122), toDecimals(y(buys ? -p : p) + (buys ? 15 : -7), 1), `${buys ? 'Loss' : 'Gain'} ${p}`),
    ].join(''),
  };
};

export function fourPositions(strike: number, callPremium: number, putPremium: number): string {
  const fields = [
    field(4, 2, 'Call bought', bought('call', strike, callPremium), strike),
    field(218, 2, 'Call written', written('call', strike, callPremium), strike),
    field(4, 152, 'Put bought', bought('put', strike, putPremium), strike),
    field(218, 152, 'Put written', written('put', strike, putPremium), strike),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 290">${fields.map((f) => f.lines).join('')}<g fill="currentColor" font-size="12">${fields.map((f) => f.words).join('')}</g></svg>`;
}

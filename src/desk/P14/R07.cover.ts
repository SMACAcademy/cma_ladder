/** R07.d3: a bank covers written calls over three days: shares, money needed, results of each day, and the trades in between. */
import type { Rng } from '@/generators/rng';
import { greeks } from '@/engine/markets/optionModels';
import { r2 } from '@/generators/R/R07.shared';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, money, patient, pickPerson, pickShare, plainNumber, rowsIn, way } from './R04.kit';

const DAYS = 'Closing figures';
const whole = (x: number) => Math.round(x * 100) / 100;

function build(rng: Rng): DeskSheet | null {
  const spot = rng.step(300, 900, 10);
  const strike = spot + rng.pick([-20, -10, 0, 10, 20]);
  const [vol, months] = [rng.pick([25, 30, 35]), rng.pick([3, 6])];
  const n = rng.pick([10000, 20000]);
  const first = rng.pick([-1, 1]);
  const step1 = first * Math.round(spot * rng.pick([0.03, 0.04]));
  const step2 = -first * Math.round(spot * rng.pick([0.02, 0.03, 0.04]));
  const prices = [spot, spot + step1, spot + step1 + step2] as const;
  const at = prices.map((p, i) => greeks('call', { spot: p, strike, years: months / 12 - i / 365, ratePct: 8, volatilityPct: vol }));
  const calls = at.map((g) => r2(g.value)) as [number, number, number];
  const deltas = at.map((g) => r2(g.delta)) as [number, number, number];
  const held = deltas.map((d) => whole(d * n)) as [number, number, number];
  const day = (i: 0 | 1) => {
    const [a, b] = [i, (i + 1) as 1 | 2];
    const [sh, op] = [whole(held[a] * (prices[b] - prices[a])), whole(-n * (calls[b] - calls[a]))];
    return { sh, op, sum: whole(sh + op) };
  };
  const [one, two] = [day(0), day(1)];
  const trade = whole(held[1] - held[0]);
  const back = whole(held[2] - held[1]);
  const need = whole(held[0] * spot - calls[0] * n);
  if (Math.abs(trade) < 300 || Math.abs(back) < 200 || one.sum >= -400 || two.sum >= -400 || ![need, one.sh, one.op, two.sh, two.op].every(Number.isInteger)) return null;
  const total = one.sum + two.sum;
  const bare = whole(-n * (calls[1] - calls[0]));
  const [firm, who] = [pickShare(rng), pickPerson(rng)];
  const act = (x: number) => (x > 0 ? 'Buy' : 'Sell');
  return {
    prompt: {
      text: `On Monday a bank writes ${num(n)} European calls on the share of ${firm} with an exercise price of ${inr(strike)}, each for one share, at the closing price of the call. It covers them with shares by delta at once, and adjusts the number of shares at each close. The table shows the closing figures.\n\n(a) How many shares does the bank buy on Monday, and how much money does it need beyond the premiums?\n(b) What is the result of the whole position from Monday to Tuesday?\n(c) Which trade in shares follows on Tuesday? What is the result from Tuesday to Wednesday?\n(d) ${who}, new on the desk, is surprised: “We were covered on each day and still lost on both.” Explain this, say what would have made up for it, and name one way to make the cover better.`,
      tables: [{ caption: `${DAYS} (₹)`, head: ['Day', 'Share', 'Call', 'Delta of the call'], rows: ['Monday', 'Tuesday', 'Wednesday'].map((d, i) => [d, num(prices[i] as number), toDecimals(calls[i] as number, 2), toDecimals(deltas[i] as number, 2)]) }],
    },
    conventions: ['No dividend is due. Ignore interest and dealing costs. All trades are done at closing prices.', 'Use the deltas as given.'],
    checkpoints: [
      amount('need', 'Money needed on Monday beyond the premiums', need, 'Cost of the shares less the premiums for all calls.', undefined, 0.001),
      amount('first', 'Loss from Monday to Tuesday', -one.sum, 'Shares held times their move, less calls written times the move of the call.'),
      amount('trade', 'Shares traded on Tuesday, taken as a plain number', Math.abs(trade), 'Change in delta times the number of calls.'),
      amount('second', 'Loss from Tuesday to Wednesday', -two.sum, 'Use the new number of shares.', (own) => -((held[0] + Math.sign(trade) * (own.trade ?? 0)) * step2) - two.op, 0.004),
      amount('both', 'Loss over both days', -total, 'Add the two results.', (own) => (own.first ?? 0) + (own.second ?? 0)),
    ],
    answer: [
      { text: `**(a) Monday**\nShares: ${toDecimals(deltas[0], 2)} × ${num(n)} = **${num(held[0])}**.\nCost ${num(held[0])} × ${prices[0]} = ${inr(held[0] * spot)}, less premiums ${toDecimals(calls[0], 2)} × ${num(n)} = ${inr(calls[0] * n)}. Needed: **${inr(need)}**.` },
      { text: `**(b) Monday to Tuesday**\nShares: ${num(held[0])} × ${step1 < 0 ? `(−${-step1})` : step1} = ${money(one.sh)}.\nCalls: the price goes from ${toDecimals(calls[0], 2)} to ${toDecimals(calls[1], 2)}. For the writer: ${money(one.op)}.\nTogether **${way(one.sum)}**. Without the shares the result would have been ${way(bare)}.` },
      {
        text: `**(c) Tuesday, and on to Wednesday**\nNeeded: ${toDecimals(deltas[1], 2)} × ${num(n)} = ${num(held[1])} shares. **${act(trade)} ${num(Math.abs(trade))} shares** at ${inr(prices[1])}.`,
        tables: [{ caption: 'Results (₹)', head: ['', 'Monday to Tuesday', 'Tuesday to Wednesday', 'Both'], rows: [['Shares', cell(one.sh), cell(two.sh), cell(one.sh + two.sh)], ['Written calls', cell(one.op), cell(two.op), cell(one.op + two.op)], ['Together', cell(one.sum), cell(two.sum), cell(total)]] }],
      },
      { text: `From Tuesday to Wednesday: **${way(two.sum)}**. Both days: a loss of **${inr(-total)}**. On Wednesday the bank would then ${act(back).toLowerCase()} ${num(Math.abs(back))} shares.` },
      { text: `**(d) Why a covered bank lost**\nDelta fits a small move. Here the share moved by ${toDecimals((100 * Math.abs(step1)) / spot, 1)}% and ${toDecimals((100 * Math.abs(step2)) / prices[1], 1)}% in a day. When it rises, the calls speed up and the bank holds too few shares. When it falls, the calls slow down and the bank holds too many. **Written options have a gamma below nil, so large moves hurt in both directions.** The bank also ${trade > 0 ? 'bought at the higher price and sells at the lower one' : 'sold at the lower price and buys at the higher one'}.\nWhat makes up for it is time value: on calm days the calls lose value, and the writer earns this. The premium pays for swings of the size that the market expected. The bank loses if the real swings are larger.\n**A better cover:** adjust more often within the day, which costs more in dealing, or buy other options on the share. Only options bring gamma. Shares have none.` },
    ],
    guide: [
      step(1, `${num(held[0])} shares, and ${inr(need)} needed`),
      step(1, 'Shares and calls from Monday to Tuesday, each with its sign'),
      step(0.5, `Loss of ${inr(-one.sum)}`),
      step(1, `${act(trade)} ${num(Math.abs(trade))} shares on Tuesday`),
      step(1, `Loss of ${inr(-two.sum)} on the second day`),
      step(1, 'Gamma of written options explained, for a rise and for a fall'),
      step(0.5, 'The trades in shares always come at the worse price'),
      step(1, 'Time value as the other side, and a sensible way to improve the cover'),
    ],
    watch: [
      'The writer gains when the call gets cheaper. Watch the sign.',
      'From Tuesday on the new number of shares counts.',
      'Do not explain the loss with a wrong delta. The delta was right, but only for a small move.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = grab(s, /writes ([\d,]+) European/);
  const r = rowsIn(s, DAYS).map((x) => x.slice(1).map(plainNumber)) as [number, number, number][];
  const [a, b, c] = r as [[number, number, number], [number, number, number], [number, number, number]];
  const pnl = (x: [number, number, number], y: [number, number, number]) => n * (x[2] * (y[0] - x[0]) - (y[1] - x[1]));
  return pnl(a, b) < 0 && pnl(b, c) < 0 && agrees(s, { need: Math.round(n * (a[2] * a[0] - a[1])), first: Math.round(-pnl(a, b)), trade: Math.round(n * Math.abs(b[2] - a[2])), second: Math.round(-pnl(b, c)), both: Math.round(-pnl(a, b) - pnl(b, c)) });
}

export const coverUnit = unitsFor('R07')(3, 'Three days of a delta hedge', 'Written calls covered with shares: money needed, results of two days, the trade in between, and why the bank still lost', { build: patient(build, 1500), verify });

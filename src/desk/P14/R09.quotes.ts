/** R09.d2: two banks quote the same agreement. The band without riskless profit for different borrowing and lending rates, the deal outside it, and fees. */
import { forwardSimple } from '@/engine/markets/rateContracts';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, bps, crores, firm } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const HOUSES = ['Himavat Finance', 'Sahyadri Finance', 'Nilgiri Finance', 'Vindhya Finance', 'Aravali Finance'] as const;
const IN_POINTS = ', in basis points (1.25% is 125)';

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(HOUSES);
  const [one, two] = rng.shuffle([...BANKS]) as [string, string];
  const [a, b] = rng.pick([[3, 9], [3, 6], [6, 12], [6, 9], [2, 8], [4, 10]] as const);
  const len = b - a;
  const sum = rng.int(3, 16) * 10 * CRORE;
  const [lendS, spreadS] = [rng.int(125, 150) * 5, rng.int(1, 3) * 5];
  const lendL = lendS + rng.int(2, 11) * 5 * rng.pick([1, 1, -1]);
  const spreadL = rng.int(1, 3) * 5;
  const [borS, borL] = [lendS + spreadS, lendL + spreadL];
  const fwd = (s: number, l: number) => forwardSimple(s / 100, a / 12, l / 100, b / 12) * 100;
  const [low, high] = [fwd(borS, lendL), fwd(lendS, borL)];
  const sell = rng.bool();
  const out = sell ? Math.ceil(high / 5) * 5 + rng.int(2, 8) * 5 : Math.floor(low / 5) * 5 - rng.int(2, 8) * 5;
  const inside = Math.round((low + (high - low) * (rng.int(25, 75) / 100)) / 5) * 5;
  if (inside - low < 3 || high - inside < 3) return null;
  const [near1, far1] = sell ? [lendS, borL] : [borS, lendL];
  const g = (bp: number, m: number) => 1 + (bp * m) / 120_000;
  const mid = sum * g(near1, a);
  const [short, long] = [near(mid * g(out, len)), near(sum * g(far1, b))];
  const profit = Math.abs(short - long);
  const fee = roundTo(profit * rng.pick([0.35, 0.5, 0.65, 1.25, 1.4]), -4);
  const left = profit - fee;
  if (![low, high].every(firm) || ![mid, mid * g(out, len), sum * g(far1, b)].every(firm) || Math.abs(left) < 10_000 || fee < 20_000) return null;
  const go = left > 0;
  const firstQuoted = rng.bool();
  const [qa, qb] = firstQuoted ? [out, inside] : [inside, out];
  const good = firstQuoted ? one : two;
  const other = firstQuoted ? two : one;
  const checkpoints: Checkpoint[] = [
    plainCheck('low', `Lowest rate at which nobody gains by buying the agreement${IN_POINTS}`, near(low), 'Whoever buys borrows for the short time and lends for the long time. Which rates apply?', undefined, 1),
    plainCheck('high', `Highest rate at which nobody gains by selling the agreement${IN_POINTS}`, near(high), 'Whoever sells borrows for the long time and lends for the short time.', undefined, 1),
    amount('mid', `Sum in month ${a}, for which the agreement has to be made`, near(mid), 'The first deal ends with its interest.', undefined, 0.00001),
    amount('profit', `Profit in month ${b}, before the fees`, profit, 'What comes in at the end, and what has to be paid back?', (own) => Math.abs((own.mid ?? 0) * g(out, len) - sum * g(far1, b)), 0.002),
    amount('left', go ? 'Profit after the fees' : 'Loss after the fees', Math.abs(left), 'Take the fees off.', (own) => Math.abs((own.profit ?? 0) - fee), 0.002),
  ];
  const rows = [[`${a} months`, bps(borS), bps(lendS)], [`${b} months`, bps(borL), bps(lendL)]];
  return {
    prompt: {
      text: `${who} deals in money. It can borrow and lend today at the rates of the table. ${one} deals in ${a} × ${b} forward rate agreements at ${bps(qa)}, and ${two} deals in them at ${bps(qb)}. Both banks buy and sell at their rate.\n\n(a) Between which two rates can a ${a} × ${b} agreement lie without leaving a riskless profit to ${who}? Show both limits.\n(b) Which of the two quotes can be used? Plan the deal for ${crores(sum)} without own money. State each step, the sum of the agreement and the profit at the end of month ${b}.\n(c) Fees for the three contracts are ${inr(fee)} in all, reckoned for the end of month ${b}. Should ${who} go ahead?\n(d) ${good} will soon change its quote. Say in which direction and why. Name two reasons why the profit is “riskless” only on paper.`,
      tables: [{ caption: `Yearly rates of today for ${who}`, head: ['Time', 'Borrows at', 'Lends at'], rows }],
    },
    conventions: ['Interest is simple, and a month counts as one twelfth of a year.', 'The settlement of the agreement is placed or borrowed at the reference rate, as are the sums of the second step.', 'Round limits to two decimal places of a per cent, and sums to the nearest rupee.'],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) The two limits**',
          `Buying pays if the agreement is cheap: borrow for ${a} months at ${bps(borS)}, lend for ${b} months at ${bps(lendL)}.`,
          `Lower limit: ((1 + ${bps(lendL)} × ${b} ÷ 12) ÷ (1 + ${bps(borS)} × ${a} ÷ 12) − 1) × 12 ÷ ${len} = ${bps(near(low))}, or **${num(near(low))}** basis points.`,
          `Selling pays if the agreement is dear: borrow for ${b} months at ${bps(borL)}, lend for ${a} months at ${bps(lendS)}.`,
          `Upper limit: ((1 + ${bps(borL)} × ${b} ÷ 12) ÷ (1 + ${bps(lendS)} × ${a} ÷ 12) − 1) × 12 ÷ ${len} = ${bps(near(high))}, or **${num(near(high))}** basis points.`,
          'Between the limits, the gap between borrowing and lending rates eats up every profit.',
        ].join('\n'),
      },
      {
        text: [
          '**(b) The deal**',
          `${bps(inside)} of ${other} lies between the limits and is of no use. ${bps(out)} of ${good} is ${sell ? 'above the upper limit, so the agreement is **sold**' : 'below the lower limit, so the agreement is **bought**'}.`,
        ].join('\n'),
        tables: [{
          caption: 'Steps and sums (₹)',
          head: ['Day', 'Step', 'Received', 'Paid'],
          rows: sell
            ? [
                ['Today', `Borrow for ${b} months, lend for ${a} months`, num(sum), num(sum)],
                [`Month ${a}`, `Loan comes back with ${bps(lendS)}, and is lent again`, num(near(mid)), num(near(mid))],
                [`Month ${b}`, `Second loan comes back; with the agreement it brings ${bps(out)}`, num(short), '—'],
                [`Month ${b}`, `Repay the debt with ${bps(borL)}`, '—', num(long)],
              ]
            : [
                ['Today', `Borrow for ${a} months, lend for ${b} months`, num(sum), num(sum)],
                [`Month ${a}`, `Repay the debt with ${bps(borS)}, out of a new loan`, num(near(mid)), num(near(mid))],
                [`Month ${b}`, `Long loan comes back with ${bps(lendL)}`, num(long), '—'],
                [`Month ${b}`, `Repay the new loan; with the agreement it costs ${bps(out)}`, '—', num(short)],
              ],
        }],
      },
      { text: `The agreement is made for **${inr(near(mid))}**, the sum with its interest, and not for ${inr(sum)}.\nProfit: ${inr(Math.max(short, long))} − ${inr(Math.min(short, long))} = **${inr(profit)}**.` },
      {
        text: `**(c) After the fees**\n${inr(Math.max(profit, fee))} − ${inr(Math.min(profit, fee))} = ${inr(Math.abs(left))}, a ${go ? 'profit' : 'loss'} of **${inr(Math.abs(left))}**. **${who} should ${go ? 'go ahead' : 'stay out'}.** ${go ? 'The deal needs no own money, and the fees are covered.' : `The quote is outside the band, but not far enough. The fees make the band wider than the two limits of (a).`}`,
      },
      {
        text: `**(d) What happens next**\nEverybody who sees the quote will ${sell ? 'sell to' : 'buy from'} ${good}. So it will **${sell ? 'lower' : 'raise'}** its rate until it is back inside the band.\n- **${good} may fail** before the settlement. Then the rate of the second step is open, while the long deal goes on.\n- **The second step may cost more margin than planned,** or be refused, if lenders have become careful by month ${a}.\n- Rates can also move while the three contracts are being made one after the other.`,
      },
    ],
    guide: [
      step(1, `Lower limit of ${bps(near(low))}, with the right pair of borrowing and lending rates`),
      step(1, `Upper limit of ${bps(near(high))}, with the other pair`),
      step(1, `Quote of ${good} chosen, agreement ${sell ? 'sold' : 'bought'}, and all steps in order`),
      step(0.5, `Agreement made for ${inr(near(mid))}`),
      step(1, `Profit of ${inr(profit)}`),
      step(1, `${go ? 'Profit' : 'Loss'} of ${inr(Math.abs(left))} after the fees, and a clear decision`),
      step(0.5, `Quote will ${sell ? 'fall' : 'rise'}, as everybody uses it`),
      step(1, 'Two risks, such as failure of the bank and the renewal of the loan'),
    ],
    watch: [
      'You borrow at the higher rate and lend at the lower one. Mixing them up makes the band too narrow or turns it round.',
      'Make the agreement for the sum with its interest. Otherwise a part of the second step stays open.',
      'A quote outside the band is a chance and not yet a profit. Fees come first.',
    ],
  };
}

function verify(x: DeskSheet): boolean {
  const r = (x.prompt.tables?.[0]?.rows ?? []).map((row) => row.map((c) => Number(/^[\d.]+/.exec(c)?.[0])));
  const [a, bS, lS] = r[0] as [number, number, number];
  const [b, bL, lL] = r[1] as [number, number, number];
  const N = grab(x, /deal for ₹ (\d+) crore/) * CRORE;
  const quotes = [grab(x, /agreements at ([\d.]+)%/), grab(x, /in them at ([\d.]+)%/)];
  const fee = grab(x, /contracts are ₹ ([\d,]+\d) in/);
  const w = (rate: number, m: number) => 1200 + rate * m;
  const limit = (s: number, l: number) => ((w(l, b) / w(s, a) - 1) * 1200) / (b - a);
  const [low, high] = [limit(bS, lL), limit(lS, bL)];
  const use = quotes.filter((q) => q < low || q > high);
  if (use.length !== 1) return false;
  const q = use[0] as number;
  const sells = q > high;
  const mid = (N * w(sells ? lS : bS, a)) / 1200;
  const profit = Math.abs(near((mid * w(q, b - a)) / 1200) - near((N * w(sells ? bL : lL, b)) / 1200));
  return (x.answer[1]?.text ?? '').includes(sells ? '**sold**' : '**bought**') && (x.answer[3]?.text ?? '').includes(profit > fee ? 'should go ahead' : 'should stay out')
    && agrees(x, { low: near(low * 100), high: near(high * 100), mid: near(mid), profit, left: Math.abs(profit - fee) });
}

export const quotesUnit = unitsFor('R09')(2, 'Two banks, one agreement', 'The band of rates without riskless profit, a deal outside it step by step, and a decision after fees', { build: patient(build, 400), verify });

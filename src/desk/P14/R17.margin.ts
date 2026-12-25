/** R17.d2: a hedge with futures as it runs. Side and number, the margin account over the days, the call for cash, the total in the end, and an answer to a worried board. */
import { contractsFor, futuresGain } from '@/engine/markets/currencyHedge';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, SGD, USD, agrees, amount, cellNumber, fc, grab, inr, near, patient, pickTrader, plain, plainCheck, signed, step, unitsFor, whole } from './R13.kit';

const two = (x: number) => toDecimals(x, 2);
const DAYS = ['End of week 2', 'End of week 5', 'End of week 8', 'Day of payment'] as const;

function build(rng: Rng): DeskSheet | null {
  const [t, c, pay] = [pickTrader(rng), rng.pick([USD, EUR, GBP, SGD]), rng.bool()];
  const size = 1000;
  const n = rng.int(80, 400) * 1000 + rng.pick([200, 300, 400, 600, 700, 800]);
  const lots = contractsFor(n, size);
  const units = lots * size;
  const s0 = rng.int(c.mid[0] * 10, c.mid[1] * 10) / 10;
  const f0 = Math.round((s0 * (1 + rng.int(6, 12) / 1000)) * 20) / 20;
  const z = pay ? 1 : -1;
  // The rate moves in favour of the firm's bill, so the futures lose on the way.
  const path: number[] = [];
  for (const [lo, hi] of [[-9, -2], [-14, -5], [-8, 6], [-9, 5]] as const) path.push(Math.round(((path.at(-1) ?? f0) + (z * s0 * rng.int(lo, hi)) / 1000) * 20) / 20);
  const last = path[3] as number;
  const spot = Math.round((last - rng.int(1, 6) * 0.05) * 20) / 20;
  const first = near((units * f0 * 0.03) / 10_000) * 10_000;
  const floor = near((first * 0.75) / 10_000) * 10_000;
  let [bal, called, prev, when] = [first, 0, f0, -1];
  const rows: string[][] = [];
  const moves: number[] = [];
  for (const [i, p] of path.entries()) {
    const move = near(futuresGain(pay, units, prev, p));
    moves.push(move);
    bal += move;
    const top = bal < floor ? first - bal : 0;
    rows.push([DAYS[i] as string, `₹ ${two(p)}`, signed(move), plain(bal), top > 0 ? plain(top) : '—']);
    if (top > 0) {
      if (called > 0 || i === 3) return null;
      [called, when] = [top, i];
      bal = first;
    }
    prev = p;
  }
  const total = near(futuresGain(pay, units, f0, last));
  const deal = n * spot;
  const all = deal - z * total;
  if (called === 0 || total > -50_000 || moves.some((m) => m === 0) || rows.some((r) => cellNumber(r[3]) <= 0) || ![deal, all, units * f0].every((x) => whole(x)) || bal <= 0 || bal === first || z * (spot - s0) >= -0.2) return null;
  const rate = all / n;
  const without = n * s0;
  const unsure = Math.abs(rate * 100 - Math.floor(rate * 100) - 0.5) < 0.02;
  if (unsure) return null;
  const gap = n - units;
  return {
    prompt: {
      text: `**${t.firm}** will ${pay ? 'pay' : 'receive'} **${fc(c, n)}** in eleven weeks. Spot is **₹ ${two(s0)}** today. The firm covers the sum as closely as it can with futures of ${fc(c, size)} each at **₹ ${two(f0)}**. It pays in a margin of **${inr(first)}**. Whenever the account stands below **${inr(floor)}** on one of the days shown, it must be filled up to the first sum at once.\n\nOn the day of payment, the firm closes the futures at the price in the table and ${pay ? 'buys' : 'sells'} the ${c.many} at the spot rate of **₹ ${two(spot)}**.\n\n(a) Does the firm buy or sell futures, and how many? How large is the part that does not fit?\n(b) Set out the margin account for the four days. When must money be paid in, and how much?\n(c) What have the futures brought in all? What does the firm ${pay ? 'pay' : 'get'} in the end for the ${c.many}, with the futures counted in, and what is this for one ${c.one}?\n(d) A member of the board says: “We have lost ${inr(-total)} on futures. This must not happen again.” Answer with figures.\n(e) What should the firm prepare before it hedges with futures the next time?`,
      tables: [{ caption: 'Futures price', head: ['Day', 'Price'], rows: rows.map((r) => [r[0] as string, r[1] as string]) }],
    },
    conventions: [`Rates and prices are in rupees for one ${c.one}. Only whole contracts can be dealt.`, 'Settle the account on the four days shown only. Charges and interest are left out. Round the rate for one unit to two decimal places.'],
    checkpoints: [
      plainCheck('lots', 'Number of contracts', lots, 'Closest whole number.'),
      amount('called', 'Money to be paid in on the way', called, 'First margin less what the account holds on this day.', undefined, 0.00001),
      amount('end', 'Account on the day of payment', bal, 'Gains and losses go on from the filled account.', (o) => first + (o.called ?? 0) + total, 0.00001),
      amount('loss', 'Loss on the futures in all', -total, 'First price against last price, for all contracts.', (o) => (o.lots ?? 0) * size * Math.abs(last - f0), 0.00001),
      amount('all', `Rupees ${pay ? 'paid' : 'received'} in the end, futures counted in`, near(all), 'Spot deal for the whole sum, with the loss.', (o) => deal + z * (o.loss ?? 0), 0.00001),
    ],
    answer: [
      { text: `**(a) Side and number**\nThe firm will ${pay ? `pay ${c.many} and fears a rise: it **buys**` : `receive ${c.many} and fears a fall: it **sells**`}. ${plain(n)} ÷ ${plain(size)} = ${toDecimals(n / size, 1)}, so **${lots} contracts** for ${fc(c, units)}. ${gap > 0 ? `${fc(c, gap)} stays without cover` : `The futures cover ${fc(c, -gap)} too much`}.` },
      { text: `**(b) Margin account**\nStart: ${inr(first)}. A move of ₹ 0.05 is worth ${inr(near(units * 0.05))}.`, tables: [{ head: ['Day', 'Price', 'Gain or loss (₹)', 'Account (₹)', 'Paid in (₹)'], rows }] },
      { text: `**${inr(called)}** must be paid in at the ${(DAYS[when] as string).toLowerCase()}. On the day of payment, the account holds **${inr(bal)}**, which goes back to the firm.` },
      { text: `**(c) The whole picture**\nFutures: ${plain(units)} × (${pay ? `${two(last)} − ${two(f0)}` : `${two(f0)} − ${two(last)}`}) = **−${inr(-total)}**\nCheck: ${plain(bal)} − ${plain(first)} − ${plain(called)} = −${plain(-total)}\nSpot deal: ${plain(n)} × ${two(spot)} = ${inr(near(deal))}\nIn the end: ${plain(near(deal))} ${pay ? '+' : '−'} ${plain(-total)} = **${inr(near(all))}**, or ₹ ${two(rate)} for one ${c.one}` },
      { text: `**(d) Answer to the board**\n**The loss is one half of a pair.** The futures price has ${pay ? 'fallen' : 'risen'}, but so has the spot rate. At ₹ ${two(spot)}, the ${c.many} ${pay ? 'cost' : 'bring'} ${inr(near(Math.abs(deal - without)))} ${pay ? 'less' : 'more'} than at the spot rate of the first day.\nThe firm wanted to fix a rate near the first futures price of ₹ ${two(f0)}, and it has reached ₹ ${two(rate)}. The difference of ₹ ${two(Math.abs(rate - f0))} comes from the last basis (₹ ${two(last - spot)}) and from the part that does not fit. Had the ${c.one} ${pay ? 'risen' : 'fallen'} by the same amount, the futures would have gained, and nobody would complain.\nTo stop hedging because of this loss would mean to bet on the rate from now on.` },
      { text: `**(e) Before the next hedge**\n- **Cash:** keep money or a credit line ready for calls. Here ${inr(called)} was needed on top of the first margin, weeks before the ${pay ? 'cheaper bill' : 'better receipt'} helped.\n- **Report** futures and ${pay ? 'payment' : 'receipt'} together, so that no half is judged alone.\n- **Rules:** who may deal, up to which size, and only against sums that are certain.\n- **Compare with a forward contract** at the bank. It fits the sum and the day and needs no daily cash.` },
    ],
    guide: [
      step(1, `${pay ? 'Buys' : 'Sells'} ${lots} contracts, with the part that does not fit`),
      step(1, 'Margin account: each settlement from the price before'),
      step(0.5, `Account on the day of payment: ${inr(bal)}`),
      step(0.5, `Paid in at the ${(DAYS[when] as string).toLowerCase()}: ${inr(called)}`),
      step(0.5, `Futures in all: loss of ${inr(-total)}`),
      step(1, `In the end ${inr(near(all))}, or ₹ ${two(rate)} for one unit`),
      step(1, 'Answer to the board: the loss is one half of a pair, shown with figures'),
      step(0.5, 'Rate reached against rate planned, and the last basis'),
      step(1, 'Two or more points for the next time, cash among them'),
    ],
    watch: [
      'Each settlement starts from the price of the last one, and not from the first price.',
      'Money that is paid in as margin is no loss. It stays the property of the firm until losses use it up.',
      'The whole sum is dealt at the spot rate, but the futures count for their own size.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const pay = s.prompt.text.includes('will pay **');
  const z = pay ? 1 : -1;
  const [n, f0, first, floor, spot] = [grab(s, /will (?:pay|receive) \*\*\D+([\d,]+\d)\*\*/), grab(s, /each at \*\*₹ ([\d.]+\d)/), grab(s, /margin of \*\*₹ ([\d,]+\d)/), grab(s, /stands below \*\*₹ ([\d,]+\d)/), grab(s, /spot rate of \*\*₹ ([\d.]+\d)/)];
  const prices = (s.prompt.tables?.[0]?.rows ?? []).map((r) => cellNumber(String(r[1])));
  const k = Math.round(n / 1000);
  let [acc, paid, before] = [first, 0, f0];
  for (const p of prices) {
    acc += z * k * 1000 * (p - before);
    if (acc < floor - 0.5) { paid += first - acc; acc = first; }
    before = p;
  }
  const loss = z * k * 1000 * (f0 - before);
  return prices.length === 4 && agrees(s, { lots: k, called: near(paid), end: near(acc), loss: near(loss), all: near(n * spot + z * loss) });
}

export const marginUnit = unitsFor('R17')(2, 'We have lost money on futures', 'Side and number of futures, the margin account and a call for cash, the total with the spot deal, and an answer to a worried board', { build: patient(build, 6000), verify });

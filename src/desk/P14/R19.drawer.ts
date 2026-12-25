/** R19.d3: three contracts forgotten in a drawer. What the bank charges when it closes them, what orders in time would have brought, and the cost of silence. */
import { cancelled, overdue } from '@/engine/markets/forwardContracts';
import { EUR, GBP, SGD, USD, base, drawQuote, fc, plain, pickHouse, r4, roundQ, s4, stepOf, type Ccy, type Quote } from '@/generators/R/R19.shared';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { plusMinus, printedRow } from './R18.kit';
import { amount, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CLERKS = ['The cashier has retired', 'The treasurer has been ill', 'The office has moved', 'The firm has a new computer system'] as const;

interface Line {
  c: Ccy;
  sells: boolean;
  n: number;
  k: number;
  due: Quote;
  then: Quote;
  swap: number;
}
function drawLine(rng: Rng, c: Ccy, sells: boolean): Line {
  const due = drawQuote(rng, c);
  const by = stepOf(due.bid, (rng.pick([-1, 1]) * rng.int(2, 9)) / 10);
  const from = sells ? due.ask : due.bid;
  return { c, sells, n: rng.int(5, 30) * 10_000, k: roundQ(from + stepOf(from, (rng.pick([1, 1, -1]) * rng.int(4, 25)) / 10)), due, then: { bid: roundTo(due.bid + by, 4), ask: roundTo(due.ask + by, 4) }, swap: rng.int(6, 24) * 0.0025 };
}

function build(rng: Rng): DeskSheet | null {
  const h = pickHouse(rng);
  const ccys = rng.shuffle([USD, EUR, GBP, SGD]).slice(0, 3);
  const sides = rng.shuffle([true, false, rng.bool()]);
  const lines = ccys.map((c, i) => drawLine(rng, c, sides[i] as boolean));
  const inTime = lines.map((x) => near(x.n * cancelled(x.sells, x.k, x.due)));
  const atEnd = lines.map((x) => near(x.n * cancelled(x.sells, x.k, x.then)));
  const swaps = lines.map((x) => near(x.n * x.swap));
  const charges = lines.map((x) => near(x.n * overdue({ sells: x.sells, contract: x.k, spot: x.then, swap: x.swap })));
  const all = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const [total, could] = [all(charges), all(inTime)];
  const kept = all(atEnd.map((v) => Math.max(v, 0)));
  const losses = atEnd.filter((v) => v < 0).length;
  if (losses === 0 || losses === 3 || could < 20_000 || atEnd.some((v) => Math.abs(v) < 3000) || inTime.some((v) => Math.abs(v) < 3000)) return null;
  const cost = could + total;
  const shift = could - all(atEnd);
  const letter = (i: number) => 'PQR'.charAt(i);
  return {
    prompt: {
      text: `${rng.pick(CLERKS)}, and at ${h.firm} three forward contracts were forgotten. All of them fell due on 17 December, and the deals behind them had been called off long before. Nobody told the bank. On 22 December, three working days later, the bank closes them on its own.\n\n(a) What does the bank charge for each contract, and in all?\n(b) What would the firm have got or paid if it had cancelled all three on 17 December?\n(c) What has the silence cost? How much of it is gain that the bank keeps back at the rates of 22 December?\n(d) Suggest two steps by which the firm can prevent this.`,
      tables: [
        { caption: 'Contracts of the firm', head: ['Contract', 'The firm has', 'Sum', 'Rate (₹ per unit)', 'Cost of the bank’s swap (₹ per unit)'], rows: lines.map((x, i) => [letter(i), x.sells ? 'sold' : 'bought', fc(x.c, x.n), r4(x.k), r4(x.swap)]) },
        { caption: 'Spot rates of the bank', head: ['₹ per unit', '17 Dec: bid', '17 Dec: ask', '22 Dec: bid', '22 Dec: ask'], rows: lines.map((x) => [base(x.c), r4(x.due.bid), r4(x.due.ask), r4(x.then.bid), r4(x.then.ask)]) },
      ],
    },
    conventions: [
      'Each quotation gives the rupees for one unit of the foreign currency.',
      'If the bank closes a contract without an order, it charges a loss and the cost of its swap. It does not pass a gain on. With an order on the due date, the firm bears a loss, gets a gain, and no swap is needed.',
      'Leave interest and other charges out. Round each sum to the nearest rupee.',
    ],
    checkpoints: [
      ...charges.map((v, i) => amount(`c${i + 1}`, `Charge for contract ${letter(i)}`, v, 'Close it on the opposite side at the rate of 22 December. Is it a gain or a loss?')),
      amount('total', 'Charges in all', total, 'Add up the three charges.', (own) => (own.c1 ?? 0) + (own.c2 ?? 0) + (own.c3 ?? 0)),
      amount('could', 'Net gain with orders on 17 December', could, 'Gains and losses are set off here.'),
      amount('cost', 'Cost of the silence', cost, 'The firm has paid something and has missed something.', (own) => (own.total ?? 0) + (own.could ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Closed by the bank on 22 December**',
        tables: [{
          caption: 'Sums in ₹, + for the firm, − against it',
          head: ['Contract', 'Closed at', 'Per unit', 'Difference', 'Swap', 'Charge'],
          rows: [
            ...lines.map((x, i) => [letter(i), `${x.sells ? 'ask' : 'bid'} ${r4(x.sells ? x.then.ask : x.then.bid)}`, s4(cancelled(x.sells, x.k, x.then)), plusMinus(atEnd[i] as number), plain(swaps[i] as number), `**${plain(charges[i] as number)}**`]),
            ['**In all**', '', '', '', '', `**${plain(total)}**`],
          ],
        }],
      },
      { text: 'A minus is a loss. It is charged together with the swap. A plus is a gain: the bank keeps it back, and the firm still pays for the swap.' },
      {
        text: '**(b) With orders on 17 December**',
        tables: [{
          caption: 'Sums in ₹, + for the firm, − against it',
          head: ['Contract', 'Closed at', 'Per unit', 'Difference'],
          rows: [
            ...lines.map((x, i) => [letter(i), `${x.sells ? 'ask' : 'bid'} ${r4(x.sells ? x.due.ask : x.due.bid)}`, s4(cancelled(x.sells, x.k, x.due)), plusMinus(inTime[i] as number)]),
            ['**In all**', '', '', `**+${plain(could)}**`],
          ],
        }],
      },
      { text: `**(c) Cost of the silence**\nThe firm would have got ${inr(could)}, and it pays ${inr(total)}: together **${inr(cost)}**.\nAt the rates of 22 December, gains of ${inr(kept)} are kept back by the bank. The swaps cost ${inr(all(swaps))}. ${shift === 0 ? 'The rates have not changed the sum.' : `Between the two days, the rates have moved ${shift > 0 ? 'against' : 'in favour of'} the firm by ${inr(Math.abs(shift))} on the three contracts together.`} Check: ${plain(kept)} + ${plain(all(swaps))} ${shift < 0 ? '−' : '+'} ${plain(Math.abs(shift))} = ${plain(cost)}.` },
      {
        text: [
          '**(d) Two steps**',
          '- **One list of all contracts**, with due dates, kept by two people. The bank gets an order for each contract some days before: deliver, cancel or extend.',
          '- **A link to the sales and purchase books.** If a deal is called off, its forward contract is cancelled on the same day. A contract without a deal behind it is an open position.',
          '- Also useful: ask the bank for a reminder, and compare its list of open contracts with the own one each month.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Contract P: right side of the bank, charge of ${inr(charges[0] as number)}`),
      step(1, `Contract Q: charge of ${inr(charges[1] as number)}`),
      step(1, `Contract R: charge of ${inr(charges[2] as number)}`),
      step(1, `Gains kept back, swap charged in any case, ${inr(total)} in all`),
      step(1, `Orders in time: a net gain of ${inr(could)}`),
      step(1, `Cost of the silence: ${inr(cost)}, with ${inr(kept)} of gains kept back`),
      step(1, 'Two steps, such as a list of due dates and a link to the deals behind the contracts'),
    ],
    watch: [
      'Settle for each contract first whether the firm had sold or bought.',
      'The rate of the day on which the bank acts counts, not that of the due date.',
      'A gain is not set off against a loss of another contract when the bank acts on its own.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const book = s.prompt.tables?.[0]?.rows ?? [];
  let [total, could] = [0, 0];
  const charges = book.map((r) => {
    const [n, k, swap] = [r[2], r[3], r[4]].map((x) => Number((x ?? '').replace(/^\D+/, '').replace(/,/g, ''))) as [number, number, number];
    const unit = (r[2] ?? '').replace(/ [\d,]+$/, '');
    const [bid0, ask0, bid1, ask1] = printedRow(s, unit) as [number, number, number, number];
    const w = r[1] === 'sold' ? [k - ask0, k - ask1] : [bid0 - k, bid1 - k];
    could += near(n * (w[0] as number));
    const charge = near(n * (swap - Math.min(0, w[1] as number)));
    total += charge;
    return charge;
  });
  return charges.length === 3 && agrees(s, { c1: charges[0] as number, c2: charges[1] as number, c3: charges[2] as number, total, could, cost: total + could });
}

export const drawerUnit = unitsFor('R19')(3, 'Three contracts in a drawer', 'Overdue forward contracts closed by the bank: charges, orders in time for comparison, the cost of silence, and steps to prevent it', { build: patient(build, 800), verify });

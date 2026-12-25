/** K07.d3: stock is cut over two years. Reported profit, cash, and a proposal to make more than is sold in the third year. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, answerText, patient } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Ganga Fans', many: 'fans', one: 'fan', machine: 'winding machine' },
  { firm: 'Himadri Tents', many: 'tents', one: 'tent', machine: 'cutting table' },
  { firm: 'Ishani Pans', many: 'pans', one: 'pan', machine: 'press' },
  { firm: 'Jahnavi Helmets', many: 'helmets', one: 'helmet', machine: 'moulding machine' },
  { firm: 'Kaveri Lanterns', many: 'lanterns', one: 'lantern', machine: 'glass oven' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const sold = rng.step(8_000, 30_000, 1_000);
  const [vary, fix] = [rng.step(120, 400, 10), rng.step(50, 200, 10)];
  const margin = fix + rng.step(30, 120, 10);
  const price = vary + margin;
  const office = Math.round((sold * (margin - fix) * rng.pick([0.3, 0.4, 0.5])) / 10_000) * 10_000;
  const fixed = sold * fix;
  const usual = sold * (margin - fix) - office;
  const [d1, d2] = [rng.step(500, 2_500, 100), rng.step(300, 2_000, 100)];
  const hold = rng.pick([10, 12, 15, 20, 25]);
  const extra = rng.step(400, 2_000, 100);
  const stopped = rng.bool(0.45);
  const p1 = usual - d1 * fix;
  const p2 = usual - d2 * fix + d1 * hold;
  const p3 = usual + (d1 + d2) * hold;
  const cashOne = usual + d1 * vary;
  const cashTwo = usual + d2 * vary + d1 * hold;
  const cash = cashOne + cashTwo + p3;
  const prop = p3 + extra * fix;
  const propCash = p3 - extra * vary;
  if (d1 <= d2 || d1 + d2 > 0.25 * sold || extra > 0.12 * sold || !clean(usual, p1, p2, p3) || p1 < 0.25 * usual || propCash < 50_000 || usual < 2_00_000) return null;
  const plan = stopped
    ? `In the first weeks of year 4, the ${c.machine} will be rebuilt. No ${c.one} can be made then, but customers will want ${num(extra)}. For the rest of year 4, the machine is fully booked. Customers who find none buy elsewhere.`
    : `Sales in year 4 will be the same as before, and the factory can make each ${c.one} within days when it is ordered.`;
  return {
    prompt: {
      text: `${c.firm} makes ${c.many} and sells ${num(sold)} a year at ${inr(price)} each. The variable cost is ${inr(vary)} each. The factory has a fixed cost of ${inr(fixed)} a year, the office one of ${inr(office)}. The accounts value stock at full cost: variable cost plus fixed factory cost for a usual output of ${num(sold)} a year. Until now, output and sales were equal.\n\nThe firm now turns to lean work. Sales, prices and costs do not change, but stock is cut by ${num(d1)} ${c.many} in year 1 and by ${num(d2)} in year 2. In year 3 it stays at the new level. For each ${c.one} less in stock, the firm saves ${inr(hold)} a year for storing, from the year after the cut on. Storing has been part of the office cost.\n\nA director sees the plan for the accounts and says: “After two weak years, year 3 must look strong. Let us make ${num(extra)} ${c.many} more than we sell.” The stock that is left after the two cuts is needed for daily sales. ${plan}\n\n(a) What profit was usual before the change?\n(b) What profit will the accounts show in each of the three years, without the proposal?\n(c) How much cash will operations bring in the three years together?\n(d) What would the proposal do to profit and cash of year 3?\n(e) Advise the board on the proposal and on what it should tell the owners.`,
    },
    conventions: ['All sales and costs are paid at once. Ignore depreciation, interest and tax.', 'Fixed factory cost that is not covered by the output of a year is charged to this year, and what is covered too much is credited to it. The rate for a unit does not change.'],
    checkpoints: [
      amount('p1', 'Profit in the accounts, year 1', p1, 'Usual profit less the fixed cost that comes out of stock.'),
      amount('p2', 'Profit in the accounts, year 2', p2, 'A smaller cut than in year 1, and the first saving in storing.'),
      amount('p3', 'Profit in the accounts, year 3', p3, 'Stock does not change any more. The saving in storing holds for both cuts.'),
      amount('cash', 'Cash from operations, three years together', cash, 'Each unit from stock saves its variable cost in the year of the cut.', (own) => (own.p1 ?? 0) + (own.p2 ?? 0) + (own.p3 ?? 0) + (d1 + d2) * (vary + fix)),
      amount('prop', 'Proposal: profit in the accounts, year 3', prop, 'Fixed cost of the additional units goes into stock.', (own) => (own.p3 ?? 0) + extra * fix),
      amount('propCash', 'Proposal: cash of year 3', propCash, 'The additional units must be paid for, but nobody buys them in this year.', (own) => (own.p3 ?? 0) - extra * vary),
    ],
    answer: [
      { text: `**(a) Usual profit**\n${num(sold)} × (${inr(price)} − ${inr(vary)}) − ${inr(fixed)} − ${inr(office)} = **${inr(usual)}**. Fixed cost in each ${c.one} in stock: ${inr(fixed)} ÷ ${num(sold)} = ${inr(fix)}.` },
      { text: '**(b) and (c) Profit and cash of three years**', tables: [{ caption: 'Profit at full cost and cash (₹)', head: ['Item', 'Year 1', 'Year 2', 'Year 3'], rows: [['Usual profit', num(usual), num(usual), num(usual)], ['Less fixed cost out of stock', num(d1 * fix), num(d2 * fix), 'Nil'], ['Add saving in storing', 'Nil', num(d1 * hold), num((d1 + d2) * hold)], ['Profit in the accounts', num(p1), num(p2), num(p3)], ['Add fall in stock at full cost', num(d1 * (vary + fix)), num(d2 * (vary + fix)), 'Nil'], ['Cash from operations', num(cashOne), num(cashTwo), num(p3)]] }] },
      { text: `Cash of the three years: ${inr(cashOne)} + ${inr(cashTwo)} + ${inr(p3)} = **${inr(cash)}**.` },
      { text: `**(d) The proposal**\nProfit of year 3: ${inr(p3)} + ${num(extra)} × ${inr(fix)} = **${inr(prop)}**.\nCash of year 3: ${inr(p3)} − ${num(extra)} × ${inr(vary)} = **${inr(propCash)}**.` },
      {
        text: [
          '**(e) Advice**',
          stopped
            ? `**Make the ${num(extra)} ${c.many} ahead, but for the customers and not for the profit of year 3.** While the ${c.machine} is rebuilt, they can be sold. Each brings ${inr(price)} for a variable cost of ${inr(vary)}, so ${num(extra)} × ${inr(margin)} = ${inr(extra * margin)} would be lost without them. The cash that goes out in year 3 comes back in the first weeks of year 4. Even a whole year of storing would cost only ${inr(extra * hold)}. They should be made as late in year 3 as possible, and stock should then return to its low level.`
            : `**Reject the proposal.** It earns nothing. The accounts would show ${inr(extra * fix)} more, as fixed cost waits in the store, and the firm would have ${inr(extra * vary)} less cash. Sales are the same, and each ${c.one} can be made within days. From year 4 on, storing would cost ${inr(extra * hold)} a year again, as long as they lie there. The firm would undo a part of what it has reached.`,
          `**The low profit of years 1 and 2 is no bad work.** ${inr((d1 + d2) * fix)} of fixed cost from earlier years comes out of stock and is charged. In the same two years, ${inr((d1 + d2) * vary)} more cash comes in, as fewer ${c.many} are made.`,
          `**Year 3 shows the lasting gain:** ${inr(p3)}, which is ${inr(p3 - usual)} above the usual profit, for less storing.`,
          `**What to tell the owners:** the board should explain the plan before year 1 ends, with the effect of stock on a line of its own. A bonus of managers should not depend on this profit, or somebody will fill the store again.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Usual profit: ${inr(usual)}`),
      step(1, `Year 1: ${inr(p1)}, after ${inr(d1 * fix)} of fixed cost out of stock`),
      step(1, `Year 2: ${inr(p2)}, with the first saving in storing`),
      step(0.5, `Year 3: ${inr(p3)}`),
      step(1, `Cash of three years: ${inr(cash)}`),
      step(1, `Proposal: profit ${inr(prop)}, but cash ${inr(propCash)}`),
      step(1, stopped ? 'Goods made ahead, as sales would be lost during the rebuilding, and not for the figure' : 'Proposal rejected, as it moves cost and earns nothing'),
      step(1, 'Effect of stock explained to the owners in advance; no bonus on this profit'),
    ],
    watch: [
      'The variable cost of the units sold is the same in each year. Only the fixed cost in stock moves the profit.',
      'The fall in profit follows the cut of the year, not the sum of all cuts.',
      'The saving in storing starts one year after the cut, and it goes on.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [sold, price, vary, fixed, office] = [g(/sells ([\d,]+) a year/), g(/a year at ₹ ([\d,]+)/), g(/variable cost is ₹ ([\d,]+)/), g(/factory has a fixed cost of ₹ ([\d,]+)/), g(/office one of ₹ ([\d,]+)/)];
  const [d1, d2, hold, extra] = [g(/cut by ([\d,]+)/), g(/and by ([\d,]+) in year 2/), g(/saves ₹ ([\d,]+)/), g(/make ([\d,]+) [a-z]+ more/)];
  const full = vary + fixed / sold;
  // Accounts year by year: sales − costs paid + change in stock at full cost.
  const year = (made: number, saved: number) => {
    const cash = sold * price - made * vary - fixed - office + saved * hold;
    return { cash, profit: cash + (made - sold) * full };
  };
  const [y1, y2, y3, y3x] = [year(sold - d1, 0), year(sold - d2, d1), year(sold, d1 + d2), year(sold + extra, d1 + d2)];
  return answerText(s).includes(/will be rebuilt/.test(s.prompt.text) ? 'but for the customers' : '**Reject the proposal.**')
    && agrees(s, { p1: y1.profit, p2: y2.profit, p3: y3.profit, cash: y1.cash + y2.cash + y3.cash, prop: y3x.profit, propCash: y3x.cash });
}

export const stockUnit = unitsFor('K07')(3, 'Less stock, less profit?', 'Profit at full cost and cash while stock is cut over two years, and a proposal to make more than is sold', { build: patient(build, 1500), verify });

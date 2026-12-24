/** A77.d2: three ledger accounts as workings (plant at cost, accumulated depreciation, disposal), and the investing group that comes out of them. */
import { cameIn } from '@/engine/accounting/companyCashFlow';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement } from './company.kit';
import { account, agrees, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const [cost0, dep0] = [k(260, 380), k(90, 130)];
  const sold = { cost: k(20, 40), dep: 0, price: 0 };
  sold.dep = t * Math.round((sold.cost * rng.pick([0.4, 0.5, 0.6])) / t);
  const book = sold.cost - sold.dep;
  const result = t * rng.int(1, 4) * (rng.bool() ? 1 : -1);
  sold.price = book + result;
  const scrap = { cost: k(8, 16), dep: 0 };
  const lost = t * rng.int(1, 3);
  scrap.dep = scrap.cost - lost;
  const charge = k(25, 40);
  const bank = k(50, 90);
  const forShares = k(15, 35);
  const [owed0, owed1] = [k(4, 10), k(4, 14)];
  const bought = bank + owed1 - owed0;
  const cost1 = cost0 + bought + forShares - sold.cost - scrap.cost;
  const dep1 = dep0 + charge - sold.dep - scrap.dep;
  const [inv0, invCost, invGain] = [k(20, 40), k(6, 14), t * rng.int(1, 3)];
  const dividend = t * rng.int(1, 4);
  const net = bank - sold.price - (invCost + invGain) - dividend;
  if (owed0 === owed1 || sold.price < 30_000 || net < 60_000 || cost1 === cost0 || result === lost || sold.cost === scrap.cost) return null;
  if (cameIn({ open: cost0, close: cost1, out: [sold.cost, scrap.cost] }) !== bought + forShares) return null;
  const who = pickCompany(rng);
  const pl = 'Statement of Profit and Loss';
  const total = result - lost;
  return {
    prompt: {
      text: `${who} makes glass and follows AS 3. During 2026-27:\n1. A machine that had cost ${inr(sold.cost)}, with accumulated depreciation of ${inr(sold.dep)}, was sold for ${inr(sold.price)}.\n2. A press that had cost ${inr(scrap.cost)}, with accumulated depreciation of ${inr(scrap.dep)}, was scrapped. It brought in nothing.\n3. Plant worth ${inr(forShares)} was taken over, and equity shares were issued to the seller in payment. All other plant was bought from suppliers.\n4. Investments that had cost ${inr(invCost)} were sold at a profit of ${inr(invGain)}. A dividend of ${inr(dividend)} was received on investments.\n\nPrepare the Plant Account, the Accumulated Depreciation Account and the Plant Disposal Account. Find the cash paid for plant, and set out the investing group of the cash flow statement.`,
      tables: [
        {
          caption: 'Balances',
          head: ['Balance', '31 March 2026 (₹)', '31 March 2027 (₹)'],
          rows: ([['Plant, at cost', cost0, cost1], ['Accumulated depreciation', dep0, dep1], ['Payable to suppliers of plant', owed0, owed1], ['Long-term investments, at cost', inv0, inv0 - invCost]] as const).map(([l, a, b]) => [l, num(a), num(b)]),
        },
      ],
    },
    conventions: ['Both machines go through one Plant Disposal Account.', 'Journal entries and dates of the individual deals are not needed.'],
    checkpoints: [
      money('charge', 'Depreciation charged for the year', charge, 'The depreciation of both machines has left the account. Add it back to the closing balance.'),
      money('added', 'Plant that came in, in total', bought + forShares, 'Work at cost. Two machines have left the account.'),
      money('paid', 'Cash paid for plant', bank, 'Take out what was paid for in shares, and allow for what was owed at each end.', (o) => (o.added ?? 0) - forShares + owed0 - owed1),
      money('net', 'Net cash used in investing activities', net, 'Plant paid for, less three receipts.', (o) => (o.paid ?? 0) - sold.price - invCost - invGain - dividend),
    ],
    answer: [
      {
        text: '**1. Accounts**',
        tables: [
          account('Plant Account (at cost)', ['₹'],
            [['To Balance b/d', cost0], ['To Equity Share Capital A/c, taken over for shares', forShares], ['To Suppliers of Plant A/c, balancing figure', bought]],
            [['By Plant Disposal A/c, machine sold', sold.cost], ['By Plant Disposal A/c, press scrapped', scrap.cost], ['By Balance c/d', cost1]]),
          account('Accumulated Depreciation Account', ['₹'],
            [['To Plant Disposal A/c, machine sold', sold.dep], ['To Plant Disposal A/c, press scrapped', scrap.dep], ['To Balance c/d', dep1]],
            [['By Balance b/d', dep0], [`By ${pl}, balancing figure`, charge]]),
          account('Plant Disposal Account', ['₹'],
            [['To Plant A/c, machine sold', sold.cost], ['To Plant A/c, press scrapped', scrap.cost], ...(total > 0 ? [[`To ${pl}, net profit`, total] as const] : [])],
            [['By Accumulated Depreciation A/c, machine sold', sold.dep], ['By Accumulated Depreciation A/c, press scrapped', scrap.dep], ['By Bank A/c, price of the machine', sold.price], ...(total < 0 ? [[`By ${pl}, net loss`, -total] as const] : [])]),
        ],
      },
      {
        text: `**2. Cash paid for plant**\n- Plant that came in: ${num(bought)} + ${num(forShares)} = ${inr(bought + forShares)}\n- Paid: owed at the start ${num(owed0)} + bought from suppliers ${num(bought)} − owed at the end ${num(owed1)} = ${inr(bank)}\n- Result on disposal: machine ${num(sold.price)} − ${num(book)} = ${result > 0 ? 'profit' : 'loss'} ${num(Math.abs(result))}; press, loss ${num(lost)}. ${total === 0 ? 'The two cancel out.' : `Together a net ${total > 0 ? 'profit' : 'loss'} of ${inr(Math.abs(total))}.`}`,
      },
      {
        text: '**3. Investing group**',
        tables: [
          statement('Cash flows from investing activities, 2026-27', [
            ['Plant bought', -bank], ['Machine sold', sold.price], [`Investments sold: ${num(invCost)} + ${num(invGain)}`, invCost + invGain], ['Dividend received', dividend], ['**Net cash used in investing activities**', -net],
          ]),
        ],
      },
      {
        text: `**4. What goes to the operating group, and what goes nowhere**\n- Operating, by the indirect method: ${total === 0 ? 'the results of the two disposals cancel out, so nothing is adjusted for them' : total > 0 ? `take off the net profit on disposal of ${inr(total)}` : `add back the net loss on disposal of ${inr(-total)}`}. Add back depreciation of ${inr(charge)}. Take off the profit on investments and the dividend.\n- Plant of ${inr(forShares)} taken over for shares moved no cash. It is described below the statement.`,
      },
    ],
    guide: [
      step(1, `Plant Account with ${inr(sold.cost)} and ${inr(scrap.cost)} going out at cost`),
      step(0.5, 'Plant taken over for shares entered on its own line in the account'),
      step(1, `Depreciation of ${inr(charge)} found from the Accumulated Depreciation Account`),
      step(1, 'Plant Disposal Account with both machines and the right result'),
      step(1, `Cash paid for plant of ${inr(bank)}, after what was owed at each end`),
      step(1, `Machine at its price of ${inr(sold.price)} and investments at ${inr(invCost + invGain)}`),
      step(0.5, 'Dividend received shown under investing'),
      step(0.5, `Net cash used of ${inr(net)}`),
      step(0.5, 'The plant taken over for shares left out of the statement and described'),
    ],
    watch: [
      'A scrapped machine leaves both the Plant Account and the Accumulated Depreciation Account, though it brings no cash.',
      'What is owed for plant belongs here, under investing. It is no part of trade payables or working capital.',
      'The full price of the machine is an investing receipt. Its profit or loss is dealt with in the operating group.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const up = (l: string) => figure(s, l, 2) - figure(s, l, 1);
  const deps = [...s.prompt.text.matchAll(/accumulated depreciation of ₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
  const charge = up('Accumulated depreciation') + deps.reduce((a, b) => a + b, 0);
  const added = up('Plant, at cost') + g(/machine that had cost ₹ ([\d,]+)/) + g(/press that had cost ₹ ([\d,]+)/);
  const paid = added - g(/Plant worth ₹ ([\d,]+)/) - up('Payable to suppliers of plant');
  const net = paid - g(/sold for ₹ ([\d,]+)/) + up('Long-term investments, at cost') - g(/profit of ₹ ([\d,]+)/) - g(/dividend of ₹ ([\d,]+)/);
  return deps.length === 2 && agrees(s, { charge, added, paid, net });
}

export const plantUnit = unitsFor('A77')(2, 'Plant: from the ledger to the statement', 'Three working accounts, cash paid for plant, and the investing group', { build, verify });

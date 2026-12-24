/** F10.d1: six ratios from one year's accounts, set beside the averages of the trade, with a cause and a caution. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './F10.kit';

const x2 = (n: number) => toDecimals(n, 2);

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const slowStock = rng.bool();
  const j = rng.pick([2, 3, 4, 5]);
  const [margin, turns, better] = rng.pick([[30, 6, 9], [30, 7, 10], [30, 5, 7], [25, 5, 9], [25, 6, 10], [30, 6, 10]] as const);
  const sales = 1_800_000 * j;
  const credit = sales * 0.8;
  const cost = (sales * (100 - margin)) / 100;
  const stock = cost / turns;
  const days = slowStock ? rng.pick([30, 36, 40]) : rng.pick([60, 66, 72, 75]);
  const tradeDays = slowStock ? days : rng.pick([36, 40, 45]);
  const tradeTurns = slowStock ? better : turns;
  const debtors = (credit / 360) * days;
  const roce = rng.pick([12, 15, 16, 18]);
  const tradeRoce = roce + rng.pick([4, 5, 6, 7]);
  const profit = (sales * 12) / 100;
  const capital = (profit * 100) / roce;
  const loan = 100_000 * Math.round((capital * 0.3) / 100_000);
  const funds = capital - loan;
  const share = 100_000 * Math.round((funds * 0.6) / 100_000);
  const interest = loan / 10;
  const gapS = 5000 * rng.int(2, 6) * j;
  const gapD = 5000 * rng.int(1, 4) * j;
  const [closeS, closeD] = [stock + gapS, debtors + gapD];
  const bank = 10_000 * rng.int(4, 9);
  const current = closeS + closeD + bank;
  const owed = 5000 * Math.round(current / (rng.step(1.6, 2.4, 0.1) * 5000));
  const fixed = capital + owed - current;
  const freed = slowStock ? stock - cost / tradeTurns : (credit / 360) * (days - tradeDays);
  if (![stock, debtors, freed, capital].every(Number.isInteger) || fixed < 0.2 * capital || stock - gapS <= 0) return null;
  const [cr, qr] = [current / owed, (closeD + bank) / owed];
  const head = slowStock ? 'stock' : 'debtors';

  return {
    prompt: {
      text: `The figures of ${firm} for the year ended 31 March 2027 are given with the averages of its trade.\n\n(a) Work out for the firm each ratio in the second table.\n(b) How much money would be set free if ${slowStock ? 'stock' : 'debtors'} moved at the speed of the trade?\n(c) Say what most likely explains the lower return, and give one caution.`,
      tables: [
        given('Accounts of the year', ['₹'], [
          ['Sales, 80% of them on credit', sales], ['Cost of goods sold', cost], ['Running expenses', sales - cost - profit], ['Interest on the loan', interest],
          ['Share capital', share], ['Reserves', funds - share], ['10% Loan, repayable in 2033', loan], ['Current liabilities', owed],
          ['Fixed assets', fixed], ['Opening stock', stock - gapS], ['Closing stock', closeS], ['Opening debtors', debtors - gapD], ['Closing debtors', closeD], ['Bank', bank],
        ]),
        { caption: 'Averages of the trade', head: ['Ratio', 'Trade'], rows: [
          ['Gross profit ratio', `${margin}%`], ['Stock turnover', `${tradeTurns} times`], ['Collection period', `${tradeDays} days`], ['Current ratio', '2.00:1'], ['Quick ratio', '1.00:1'], ['Return on capital employed', `${tradeRoce}%`],
        ] },
      ],
    },
    conventions: [
      'Stock turnover is on cost of goods sold and average stock. The collection period is on credit sales and average debtors, with 360 days in a year.',
      'Capital employed is shareholders’ funds and the loan at the end of the year. The return is profit before interest and tax.',
      'The current and quick ratios use the closing balances.',
    ],
    checkpoints: [
      rupeeCheck('stock', 'Average stock', stock, 'Half of the opening and closing stock together.'),
      plainCheck('turns', 'Stock turnover, in times', turns, 'Cost of goods sold ÷ average stock.', (o) => cost / (o.stock ?? 0)),
      rupeeCheck('debtors', 'Average debtors', debtors, 'Half of the opening and closing debtors together.'),
      plainCheck('days', 'Collection period, in days', days, 'Only credit sales create debtors, so take 80% of sales.', (o) => ((o.debtors ?? 0) * 360) / credit),
      percentCheck('roce', 'Return on capital employed', roce, 'Take the profit before interest, as the loan is part of the capital.'),
      rupeeCheck('freed', `Money set free from ${head}`, freed, slowStock ? 'What would average stock be at the turnover of the trade?' : 'Credit sales of one day × the days saved.', (o) => (slowStock ? (o.stock ?? 0) - cost / tradeTurns : (credit / 360) * ((o.days ?? 0) - tradeDays))),
    ],
    answer: [
      { text: `**Working notes**\nAverage stock = (${num(stock - gapS)} + ${num(closeS)}) ÷ 2 = ${inr(stock)}.\nAverage debtors = (${num(debtors - gapD)} + ${num(closeD)}) ÷ 2 = ${inr(debtors)}.\nCredit sales = 80% of ${inr(sales)} = ${inr(credit)}.\nProfit before interest and tax = ${num(sales)} − ${num(cost)} − ${num(sales - cost - profit)} = ${inr(profit)}.\nCapital employed = ${num(share)} + ${num(funds - share)} + ${num(loan)} = ${inr(capital)}.\nCurrent assets = ${num(closeS)} + ${num(closeD)} + ${num(bank)} = ${inr(current)}.` },
      { text: '**(a) Ratios**', tables: [{
        caption: 'The firm and its trade',
        head: ['Ratio', 'Working', 'Firm', 'Trade'],
        rows: [
          ['Gross profit ratio', `${num(sales - cost)} ÷ ${num(sales)}`, `${margin}%`, `${margin}%`],
          ['Stock turnover', `${num(cost)} ÷ ${num(stock)}`, `${turns} times`, `${tradeTurns} times`],
          ['Collection period', `${num(debtors)} × 360 ÷ ${num(credit)}`, `${days} days`, `${tradeDays} days`],
          ['Current ratio', `${num(current)} ÷ ${num(owed)}`, `${x2(cr)}:1`, '2.00:1'],
          ['Quick ratio', `${num(closeD + bank)} ÷ ${num(owed)}`, `${x2(qr)}:1`, '1.00:1'],
          ['Return on capital employed', `${num(profit)} ÷ ${num(capital)}`, `${roce}%`, `${tradeRoce}%`],
        ],
      }] },
      slowStock
        ? { text: '**(b) Money set free**', tables: [statement('Stock at the speed of the trade', ['₹'], [['Average stock now', stock], [`Less: Average stock at ${tradeTurns} times, ${num(cost)} ÷ ${tradeTurns}`, cost / tradeTurns], ['**Money set free**', freed]])] }
        : { text: `**(b) Money set free**\nCredit sales of one day = ${num(credit)} ÷ 360 = ${inr(credit / 360)}.\nDays saved = ${days} − ${tradeDays} = ${days - tradeDays}.\nMoney set free = ${num(credit / 360)} × ${days - tradeDays} = **${inr(freed)}**.` },
      { text: `**(c) Comment**\nThe margin on goods is the same as in the trade, so pricing and buying are not the cause. ${slowStock ? `Customers pay as fast as elsewhere. Stock, however, turns only ${turns} times against ${tradeTurns}.` : `Stock turns as fast as elsewhere. Customers, however, take ${days} days to pay against ${tradeDays}.`} Too much money is tied up in ${head}, and the same profit has to serve a larger capital. That fits the lower return.\n**Caution.** ${slowStock ? 'The average rests on two dates only. Stock may have been built up for a coming season or before a price rise, so look at the monthly figures and at the age of the stock.' : 'The average rests on two dates only. One large customer may explain most of the delay, or longer credit may be what brings in the sales. Look at the age of the debts before tightening the terms.'}` },
    ],
    guide: [
      step(0.5, `Gross profit ratio of ${margin}%`),
      step(1, `Average stock ${inr(stock)}, and a turnover of ${turns} times`),
      step(1, `Average debtors ${inr(debtors)}, and a period of ${days} days on credit sales`),
      step(0.5, `Current ratio of ${x2(cr)}:1`),
      step(0.5, `Quick ratio of ${x2(qr)}:1, without stock`),
      step(1, `Return of ${roce}% on ${inr(capital)}, from profit before interest`),
      step(1, `Money set free: ${inr(freed)}`),
      step(0.5, 'The margin is equal to that of the trade, so it is ruled out'),
      step(0.5, `${slowStock ? 'Slow stock' : 'Slow collection'} named as the cause and tied to the lower return`),
      step(0.5, 'A sensible caution, such as the two dates behind the average'),
    ],
    watch: [
      'Do not work out the collection period on all sales. Cash sales never became debtors.',
      'Do not take the profit after interest for this return. The lender’s money is in the capital.',
      'A comment that only repeats the ratios earns little. Say what the figures rule out, and what they point to.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const cost = f('Cost of goods sold');
  const stock = (f('Opening stock') + f('Closing stock')) / 2;
  const debtors = (f('Opening debtors') + f('Closing debtors')) / 2;
  const credit = 0.8 * figure(s, 'Sales, 80% of them on credit');
  const capital = f('Fixed assets') + f('Closing stock') + f('Closing debtors') + f('Bank') - f('Current liabilities');
  const roce = (100 * (credit / 0.8 - cost - f('Running expenses'))) / capital;
  const days = Math.round((debtors * 360) / credit);
  const freed = /if stock moved/.test(s.prompt.text) ? stock - cost / f('Stock turnover') : (credit / 360) * (days - f('Collection period'));
  return agrees(s, { stock, turns: cost / stock, debtors, days, roce: Math.round(roce * 1e6) / 1e6, freed });
}

export const firmUnit = unitsFor('F10')(1, 'One firm beside its trade', 'Six ratios, the money tied up, and the likely cause of a lower return', { build, verify });

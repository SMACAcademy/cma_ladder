/** F11.d3: a trading account and a balance sheet from turnovers, with purchases, bills payable and a loan as the last figure. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { account, agrees, balanceSheet, figure, given, inr, num, pickFirm, rupeeCheck, step, sum, unitsFor } from './F10.kit';

const x = (n: number) => String(Math.round(n * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const onCost = rng.pick([25, 50, 60]);
  const cost = 240_000 * rng.int(6, 20);
  const profit = (cost * onCost) / 100;
  const sales = cost + profit;
  const turns = rng.pick([4, 5, 6, 8]);
  const mean = cost / turns;
  const gap = 10_000 * rng.int(2, 6);
  const [open, close] = [mean - gap, mean + gap];
  const purchases = cost + 2 * gap;
  const [pay, collect] = [rng.pick([1, 1.5, 2, 3]), rng.pick([1, 1.5, 2])];
  const suppliers = (purchases * pay) / 12;
  const bills = 5000 * rng.int(4, 12);
  const debtors = (sales * collect) / 12;
  const bank = 5000 * rng.int(6, 24);
  const faTurns = rng.pick([1.5, 2, 2.5, 3]);
  const fixed = cost / faTurns;
  const total = fixed + close + debtors + bank;
  const own = rng.pick([0.4, 0.5, 0.6]);
  const funds = total * own;
  const loan = total - funds - suppliers;
  const capital = 100_000 * Math.round((funds * 0.6) / 100_000);
  const all = [mean, open, suppliers, debtors, fixed, funds, loan];
  if (!all.every((n) => Number.isInteger(n) && n > 0) || loan < 150_000 || suppliers - bills < 60_000 || funds - capital < 50_000 || open < 50_000) return null;
  const funding = [['Share capital', capital], ['Reserves', funds - capital], ['Long-term loan', loan], ['Bills payable', bills], ['Trade creditors', suppliers - bills]] as const;
  const assets = [['Fixed assets', fixed], ['Stock', close], ['Debtors', debtors], ['Bank', bank]] as const;

  return {
    prompt: {
      text: `From the facts below, prepare for ${firm}:\n(a) the trading account for the year ended 31 March 2027, and\n(b) the balance sheet at that date, with the long-term loan as the last figure.\n(c) State the current ratio that results.`,
      tables: [given('What is known', ['Figure'], [
        ['Gross profit', inr(profit)], ['Gross profit on cost', `${onCost}%`], ['Stock turnover, on average stock', `${turns} times`], ['Closing stock above opening stock', inr(2 * gap)],
        ['Time taken by customers to pay', collect === 1 ? '1 month' : `${collect} months`], ['Time taken to pay suppliers', pay === 1 ? '1 month' : `${pay} months`], ['Bills payable', inr(bills)], ['Bank', inr(bank)],
        ['Fixed assets turnover, on cost of goods sold', `${x(faTurns)} times`], ['Shareholders’ funds to total assets', `${x(own)}:1`], ['Share capital', inr(capital)],
      ], 'Fact')],
    },
    conventions: ['All sales and purchases are on credit and spread evenly over the year.', 'The time taken to pay suppliers covers trade creditors and bills payable together.', 'Both turnovers are on cost of goods sold.'],
    checkpoints: [
      rupeeCheck('cost', 'Cost of goods sold', cost, 'The gross profit is a percentage of this figure.'),
      rupeeCheck('close', 'Closing stock', close, 'Half of the difference lies above the average.', (o) => (o.cost ?? 0) / turns + gap),
      rupeeCheck('purchases', 'Purchases', purchases, 'More was bought than sold, by the rise in stock.', (o) => (o.cost ?? 0) + 2 * gap),
      rupeeCheck('creditors', 'Trade creditors', suppliers - bills, 'Purchases of the payment period, without the part covered by bills.', (o) => ((o.purchases ?? 0) * pay) / 12 - bills),
      rupeeCheck('total', 'Total assets', total, 'Fixed assets, stock, debtors and bank.', (o) => (o.cost ?? 0) / faTurns + (o.close ?? 0) + (((o.cost ?? 0) * (100 + onCost)) / 100 / 12) * collect + bank),
      rupeeCheck('loan', 'Long-term loan', loan, 'Total assets less all the other claims.', (o) => (o.total ?? 0) * (1 - own) - (o.creditors ?? 0) - bills),
    ],
    answer: [
      { text: `**Working notes**\n1. Cost of goods sold = ${num(profit)} ÷ ${onCost}% = ${inr(cost)}. Sales = ${inr(sales)}.\n2. Average stock = ${num(cost)} ÷ ${turns} = ${inr(mean)}. Half of ${num(2 * gap)} is ${num(gap)}, so opening stock is ${inr(open)} and closing stock ${inr(close)}.\n3. Purchases = ${num(cost)} + ${num(2 * gap)} = ${inr(purchases)}.\n4. Owed to suppliers = ${num(purchases)} × ${pay} ÷ 12 = ${inr(suppliers)}. Trade creditors = ${num(suppliers)} − ${num(bills)} = ${inr(suppliers - bills)}.\n5. Debtors = ${num(sales)} × ${collect} ÷ 12 = ${inr(debtors)}. Fixed assets = ${num(cost)} ÷ ${x(faTurns)} = ${inr(fixed)}.` },
      { text: '**(a) Trading account**', tables: [account('Trading Account for the year ended 31 March 2027', ['₹'], [['To Opening Stock', open], ['To Purchases', purchases], ['To Gross Profit', profit]], [['By Sales', sales], ['By Closing Stock', close]])] },
      { text: `6. Total assets = ${num(fixed)} + ${num(close)} + ${num(debtors)} + ${num(bank)} = ${inr(total)}. Shareholders’ funds = ${x(own)} × ${num(total)} = ${inr(funds)}. Reserves = ${inr(funds - capital)}.\n7. Long-term loan = ${num(total)} − ${num(funds)} − ${num(suppliers)} = ${inr(loan)}.\n**(b) Balance sheet**`, tables: [balanceSheet('Balance Sheet as at 31 March 2027', ['₹'], funding, assets)] },
      { text: `**(c) Current ratio**\n(${num(close)} + ${num(debtors)} + ${num(bank)}) ÷ ${num(suppliers)} = ${num(close + debtors + bank)} ÷ ${num(suppliers)} = **${toDecimals((close + debtors + bank) / suppliers, 2)}:1**.` },
    ],
    guide: [
      step(1, `Cost of goods sold ${inr(cost)} and sales ${inr(sales)}`),
      step(1, `Opening stock ${inr(open)} and closing stock ${inr(close)}`),
      step(1, `Purchases ${inr(purchases)}, in a trading account that balances`),
      step(1, `Trade creditors ${inr(suppliers - bills)}, after the bills payable`),
      step(1, `Debtors ${inr(debtors)} and fixed assets ${inr(fixed)}`),
      step(0.5, `Shareholders’ funds ${inr(funds)}, split into capital and reserves`),
      step(0.5, `Long-term loan ${inr(loan)}`),
      step(0.5, `Balance sheet total of ${inr(sum(assets.map((r) => r[1])))} on both sides`),
      step(0.5, 'Current ratio from the finished balance sheet'),
    ],
    watch: [
      'The gross profit is on cost here. Dividing it by the percentage gives the cost, not the sales.',
      'Only half of the rise in stock lies above the average.',
      'Suppliers are paid for purchases. Cost of goods sold leaves out the rise in stock.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const cost = (f('Gross profit') * 100) / f('Gross profit on cost');
  const rise = f('Closing stock above opening stock');
  const close = cost / f('Stock turnover, on average stock') + rise / 2;
  const suppliers = ((cost + rise) * f('Time taken to pay suppliers')) / 12;
  const total = cost / f('Fixed assets turnover, on cost of goods sold') + close + ((cost + f('Gross profit')) * f('Time taken by customers to pay')) / 12 + f('Bank');
  const r = (n: number) => Math.round(n * 1e4) / 1e4;
  return agrees(s, { cost: r(cost), close: r(close), purchases: r(cost + rise), creditors: r(suppliers - f('Bills payable')), total: r(total), loan: r(total - total * f('Shareholders’ funds to total assets') - suppliers) });
}

export const tradingUnit = unitsFor('F11')(3, 'Trading account and balance sheet', 'A trading account, a balance sheet with the loan as the last figure, and the current ratio', { build, verify });

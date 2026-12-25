/** F11.d1: a balance sheet built from working capital and ratios, for a company without loans. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, balanceSheet, clean, figure, given, inr, num, pickFirm, rupeeCheck, step, sum, unitsFor } from './F10.kit';

/** Whole, but for the noise of decimals. */
const near = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;
const x = (n: number) => String(Math.round(n * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [cr, qr] = rng.pick([[2.5, 1.5], [2, 1.2], [2.25, 1.25], [2.4, 1.4], [2, 1.1], [2.5, 1.3]] as const);
  const owed = 20_000 * rng.int(12, 40);
  const [turns, gp] = [rng.pick([4, 5, 6, 8]), rng.pick([20, 25, 40])];
  const wc = owed * (cr - 1);
  const stock = owed * (cr - qr);
  const cost = stock * turns;
  const sales = (cost * 100) / (100 - gp);
  // Months that leave a bank balance of a sensible size.
  const fits = [1, 1.5, 2, 2.5, 3].filter((m) => near((sales * m) / 12) && owed * qr - (sales * m) / 12 >= 0.04 * owed && owed * qr - (sales * m) / 12 <= 0.6 * owed);
  if (fits.length === 0) return null;
  const months = rng.pick(fits);
  const debtors = (sales * months) / 12;
  const bank = owed * qr - debtors;
  const [a, b] = rng.pick([[0.6, 0.4], [0.75, 0.25], [0.7, 0.3], [0.8, 0.2]] as const);
  const funds = wc / b;
  const fixed = funds * a;
  const splits = [0.2, 0.25, 0.4, 0.5, 0.6].filter((r) => near(funds / (1 + r) / 1000));
  if (splits.length === 0) return null;
  const ratio = rng.pick(splits);
  const capital = funds / (1 + ratio);
  if (!clean(...[wc, stock, cost, sales, debtors, bank, funds, fixed, capital].map((n) => Math.round(n * 1e6) / 1e6))) return null;
  const n = (v: number) => Math.round(v);
  const funding = [['Share capital', n(capital)], ['Reserves', n(funds - capital)], ['Current liabilities', owed]] as const;
  const assets = [['Fixed assets', n(fixed)], ['Stock', n(stock)], ['Debtors', n(debtors)], ['Bank', n(bank)]] as const;

  return {
    prompt: {
      text: `${firm} has no long-term loans. Its records are damaged, and only these facts for the year ended 31 March 2027 are left.\n\n(a) Work out sales and cost of goods sold.\n(b) Prepare the balance sheet at 31 March 2027.\n(c) Which figure in your balance sheet would hide a mistake made elsewhere, and how would you test it?`,
      tables: [given('What is known', ['Figure'], [
        ['Working capital', inr(n(wc))], ['Current ratio', `${x(cr)}:1`], ['Quick ratio', `${x(qr)}:1`], ['Stock turnover', `${turns} times`], ['Gross profit on sales', `${gp}%`],
        ['Collection period', months === 1 ? '1 month' : `${months} months`], ['Fixed assets to shareholders’ funds', `${x(a)}:1`], ['Reserves to share capital', `${x(ratio)}:1`],
      ], 'Fact')],
    },
    conventions: ['Current assets are stock, debtors and bank only. Quick assets leave out stock.', 'Stock turnover is on cost of goods sold and closing stock. All sales are on credit, spread evenly over the year.'],
    checkpoints: [
      rupeeCheck('owed', 'Current liabilities', owed, 'Working capital is the current ratio less 1, in parts of current liabilities.'),
      rupeeCheck('stock', 'Stock', n(stock), 'The gap between the two ratios is stock.', (o) => (o.owed ?? 0) * (cr - qr)),
      rupeeCheck('sales', 'Sales', n(sales), 'The turnover gives the cost. Then add the gross profit, which is on sales.', (o) => ((o.stock ?? 0) * turns * 100) / (100 - gp)),
      rupeeCheck('debtors', 'Debtors', n(debtors), 'Sales of the months that customers take to pay.', (o) => ((o.sales ?? 0) * months) / 12),
      rupeeCheck('fixed', 'Fixed assets', n(fixed), 'Without loans, the shareholders’ funds pay for fixed assets and working capital.'),
      rupeeCheck('capital', 'Share capital', n(capital), 'Split the shareholders’ funds into 1 part of capital and the part in reserves.', (o) => (o.fixed ?? 0) / a / (1 + ratio)),
    ],
    answer: [
      { text: `**(a) Working notes**\n1. Current liabilities = ${num(n(wc))} ÷ (${x(cr)} − 1) = ${inr(owed)}. Current assets = ${num(owed)} × ${x(cr)} = ${inr(n(owed * cr))}.\n2. Quick assets = ${num(owed)} × ${x(qr)} = ${inr(n(owed * qr))}. Stock = ${num(n(owed * cr))} − ${num(n(owed * qr))} = ${inr(n(stock))}.\n3. **Cost of goods sold** = ${num(n(stock))} × ${turns} = ${inr(n(cost))}.\n4. **Sales** = ${num(n(cost))} ÷ ${100 - gp}% = ${inr(n(sales))}.\n5. Debtors = ${num(n(sales))} × ${months} ÷ 12 = ${inr(n(debtors))}. Bank = ${num(n(owed * qr))} − ${num(n(debtors))} = ${inr(n(bank))}.\n6. Working capital is 1 − ${x(a)} = ${x(b)} of the shareholders’ funds. Funds = ${num(n(wc))} ÷ ${x(b)} = ${inr(n(funds))}. Fixed assets = ${inr(n(fixed))}.\n7. Share capital = ${num(n(funds))} ÷ ${x(1 + ratio)} = ${inr(n(capital))}. Reserves = ${inr(n(funds - capital))}.` },
      { text: '**(b) Balance sheet**', tables: [balanceSheet('Balance Sheet as at 31 March 2027', ['₹'], funding, assets)] },
      { text: `**(c) The figure that hides a mistake**\nBank. It was found as what is left of quick assets after debtors, so any error in sales or debtors slips into it and the two sides still agree. The test is to work out the given ratios again from the finished statement. For example, debtors of ${num(n(debtors))} × 12 ÷ sales of ${num(n(sales))} must give back ${months === 1 ? '1 month' : `${months} months`}.` },
    ],
    guide: [
      step(1, `Current liabilities of ${inr(owed)} and current assets of ${inr(n(owed * cr))}`),
      step(1, `Stock of ${inr(n(stock))}, from the gap between the ratios`),
      step(1, `Cost of goods sold ${inr(n(cost))} and sales ${inr(n(sales))}`),
      step(0.5, `Debtors of ${inr(n(debtors))}`),
      step(0.5, `Bank of ${inr(n(bank))}, as what is left`),
      step(1, `Shareholders’ funds of ${inr(n(funds))} and fixed assets of ${inr(n(fixed))}`),
      step(0.5, `Share capital of ${inr(n(capital))} and the reserves`),
      step(0.5, `Balance sheet set out, with both totals at ${inr(n(sum(assets.map((r) => r[1]))))}`),
      step(1, 'Bank named in (c), with a test that uses a ratio again'),
    ],
    watch: [
      'Divide working capital by the current ratio less 1, not by the ratio itself.',
      `The fraction ${x(a)} is of the shareholders’ funds. Do not take it of working capital.`,
      `Reserves are ${x(ratio)} of the share capital, so divide the funds by ${x(1 + ratio)}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const owed = f('Working capital') / (f('Current ratio') - 1);
  const stock = owed * (f('Current ratio') - f('Quick ratio'));
  const sales = (stock * f('Stock turnover')) / (1 - f('Gross profit on sales') / 100);
  const share = f('Fixed assets to shareholders’ funds');
  const fixed = (f('Working capital') * share) / (1 - share);
  const r = (n: number) => Math.round(n * 1e4) / 1e4;
  return agrees(s, { owed: r(owed), stock: r(stock), sales: r(sales), debtors: r((sales / 12) * f('Collection period')), fixed: r(fixed), capital: r((fixed + f('Working capital')) / (1 + f('Reserves to share capital'))) });
}

export const noLoanUnit = unitsFor('F11')(1, 'A balance sheet from eight facts', 'Sales, cost and the whole balance sheet of a company without loans, and a test of the result', { build, verify });

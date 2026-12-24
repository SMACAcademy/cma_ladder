/** F11.d2: a profit statement and a balance sheet from ratios, for a company with debentures. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, balanceSheet, figure, given, inr, num, pickFirm, rupeeCheck, statement, step, sum, unitsFor } from './F10.kit';

const x = (n: number) => String(Math.round(n * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [rate, cover] = [rng.pick([10, 12]), rng.pick([5, 6, 8])];
  const [gp, op] = [rng.pick([25, 30, 40]), rng.pick([10, 12, 15])];
  const debt = 100_000 * rng.int(4, 15);
  const interest = (debt * rate) / 100;
  const profit = interest * cover;
  const sales = (profit * 100) / op;
  const cost = (sales * (100 - gp)) / 100;
  const de = rng.pick([0.4, 0.5, 0.6, 0.8]);
  const funds = debt / de;
  const share = rng.pick([0.6, 0.7, 0.75]);
  const wc = (funds + debt) * (1 - share);
  // Current ratio, stock turnover and collection period that leave whole figures and a sensible bank balance.
  const near = (v: number) => Math.abs(v - Math.round(v)) < 1e-6;
  const fits = [1.5, 1.8, 2, 2.5].flatMap((c) => [4, 5, 6, 8].flatMap((t) => [1, 1.5, 2].map((m) => [c, t, m] as const))).filter(([c, t, m]) => {
    const all = (wc / (c - 1)) * c;
    const left = all - cost / t - (sales * m) / 12;
    return [wc / (c - 1), cost / t, (sales * m) / 12].every(near) && left >= 0.05 * all && left <= 0.35 * all;
  });
  if (fits.length === 0) return null;
  const [cr, turns, months] = rng.pick(fits);
  const owed = wc / (cr - 1);
  const [stock, debtors] = [cost / turns, (sales * months) / 12];
  const bank = owed * cr - stock - debtors;
  const tax = 25;
  const before = profit - interest;
  const after = (before * (100 - tax)) / 100;
  const capital = 100_000 * Math.round((funds * 0.55) / 100_000);
  const all = [sales, cost, funds, wc, owed, stock, debtors, bank, after].map((n) => Math.round(n * 1e6) / 1e6);
  if (!all.every((n) => Number.isInteger(n) && n > 0) || funds - capital < after || sales % 1000 !== 0) return null;
  const n = Math.round;
  const fixed = n((funds + debt) * share);
  const funding = [['Share capital', capital], ['Reserves', n(funds) - capital], [`${rate}% Debentures`, debt], ['Current liabilities', n(owed)]] as const;
  const assets = [['Fixed assets', fixed], ['Stock', n(stock)], ['Debtors', n(debtors)], ['Bank', n(bank)]] as const;

  return {
    prompt: {
      text: `Prepare (a) a statement of profit for the year ended 31 March 2027 and (b) the balance sheet at that date for ${firm}, from the facts below. (c) What is its return on shareholders’ funds after tax, and would the shareholders be better or worse off without the debentures if their place were taken by new share capital?`,
      tables: [given('What is known', ['Figure'], [
        ['Sales, all on credit', inr(n(sales))], ['Gross profit on sales', `${gp}%`], ['Profit before interest and tax, on sales', `${op}%`], ['Interest cover', `${cover} times`], ['Tax rate', `${tax}%`],
        ['Debentures to shareholders’ funds', `${x(de)}:1`], ['Fixed assets to long-term funds', `${x(share)}:1`], ['Current ratio', `${x(cr)}:1`], ['Stock turnover', `${turns} times`], ['Collection period', months === 1 ? '1 month' : `${months} months`], ['Share capital', inr(capital)],
      ], 'Fact')],
    },
    conventions: [`The only loan is ${rate}% debentures, which stood all year.`, 'Long-term funds are shareholders’ funds and debentures. Current assets are stock, debtors and bank.', 'Stock turnover is on cost of goods sold and closing stock. The reserves include the profit of the year.'],
    checkpoints: [
      rupeeCheck('after', 'Profit after tax', n(after), 'Take off the interest first, then the tax.'),
      rupeeCheck('debt', `${rate}% Debentures`, debt, 'The interest cover gives the interest, and the rate turns it into a loan.'),
      rupeeCheck('funds', 'Shareholders’ funds', n(funds), 'Divide the debentures by the ratio.', (o) => (o.debt ?? 0) / de),
      rupeeCheck('fixed', 'Fixed assets', fixed, 'Their share of shareholders’ funds and debentures together.', (o) => ((o.debt ?? 0) + (o.funds ?? 0)) * share),
      rupeeCheck('owed', 'Current liabilities', n(owed), 'Long-term funds less fixed assets is working capital.', (o) => ((o.debt ?? 0) + (o.funds ?? 0) - (o.fixed ?? 0)) / (cr - 1)),
      rupeeCheck('bank', 'Bank', n(bank), 'Current assets less stock and debtors.', (o) => (o.owed ?? 0) * cr - stock - debtors),
    ],
    answer: [
      { text: '**(a) Statement of profit**', tables: [statement('Statement of profit for the year ended 31 March 2027', ['₹'], [
        ['Sales', n(sales)], [`Less: Cost of goods sold, ${100 - gp}%`, n(cost)], [`**Gross profit, ${gp}%**`, n(sales - cost)], ['Less: Running expenses (balance)', n(sales - cost - profit)], [`**Profit before interest and tax, ${op}%**`, n(profit)],
        [`Less: Interest, profit ÷ ${cover}`, n(interest)], ['**Profit before tax**', n(before)], [`Less: Tax at ${tax}%`, n(before - after)], ['**Profit after tax**', n(after)],
      ])] },
      { text: `**Working notes**\n1. Debentures = ${num(n(interest))} ÷ ${rate}% = ${inr(debt)}. Shareholders’ funds = ${num(debt)} ÷ ${x(de)} = ${inr(n(funds))}.\n2. Long-term funds = ${inr(n(funds + debt))}. Fixed assets = ${x(share)} × ${num(n(funds + debt))} = ${inr(fixed)}. Working capital = ${inr(n(wc))}.\n3. Current liabilities = ${num(n(wc))} ÷ (${x(cr)} − 1) = ${inr(n(owed))}. Current assets = ${inr(n(owed * cr))}.\n4. Stock = ${num(n(cost))} ÷ ${turns} = ${inr(n(stock))}. Debtors = ${num(n(sales))} × ${months} ÷ 12 = ${inr(n(debtors))}. Bank = ${inr(n(bank))}.` },
      { text: '**(b) Balance sheet**', tables: [balanceSheet('Balance Sheet as at 31 March 2027', ['₹'], funding, assets)] },
      { text: `**(c) Return on shareholders’ funds**\n${num(n(after))} ÷ ${num(n(funds))} = **${toDecimals((100 * after) / funds, 2)}%**.\nWithout the debentures there would be no interest. Profit after tax would be 75% of ${num(n(profit))} = ${inr(n(profit * 0.75))}, on funds of ${inr(n(funds + debt))}. That is ${toDecimals((75 * profit) / (funds + debt), 2)}%.\nSo the debentures leave the shareholders **better off**. The business earns more on this money than the ${rate}% that it pays. The price is risk: the interest is due in a poor year as well.` },
    ],
    guide: [
      step(0.5, `Gross profit of ${inr(n(sales - cost))}, and running expenses as the balance`),
      step(1, `Interest of ${inr(n(interest))} from the cover, and profit after tax of ${inr(n(after))}`),
      step(1, `Debentures of ${inr(debt)} and shareholders’ funds of ${inr(n(funds))}`),
      step(1, `Fixed assets of ${inr(fixed)} and working capital of ${inr(n(wc))}`),
      step(0.5, `Current liabilities of ${inr(n(owed))}`),
      step(1, `Stock of ${inr(n(stock))}, debtors of ${inr(n(debtors))} and bank as the balance`),
      step(0.5, `Balance sheet total of ${inr(n(sum(assets.map((r) => r[1]))))} on both sides`),
      step(1, 'Both returns worked out in (c), with the right conclusion'),
      step(0.5, 'The added risk of fixed interest named'),
    ],
    watch: [
      'Interest cover is on profit before interest and tax. Divide that profit, not the profit after tax.',
      'With debentures, working capital is long-term funds less fixed assets. The rule for a company without loans does not fit.',
      'Stock is at cost, so use cost of goods sold for it. Debtors owe the selling price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const rate = Number(/(\d+)% debentures/.exec(s.conventions[0] ?? '')?.[1]);
  const sales = f('Sales, all on credit');
  const ebit = (sales * f('Profit before interest and tax, on sales')) / 100;
  const interest = ebit / f('Interest cover');
  const debt = (interest / rate) * 100;
  const funds = debt / f('Debentures to shareholders’ funds');
  const fixed = (debt + funds) * f('Fixed assets to long-term funds');
  const owed = (debt + funds - fixed) / (f('Current ratio') - 1);
  const bank = debt + funds + owed - fixed - (sales * (1 - f('Gross profit on sales') / 100)) / f('Stock turnover') - (sales * f('Collection period')) / 12;
  const r = (n: number) => Math.round(n * 1e4) / 1e4;
  return agrees(s, { after: r((ebit - interest) * (1 - f('Tax rate') / 100)), debt: r(debt), funds: r(funds), fixed: r(fixed), owed: r(owed), bank: r(bank) });
}

export const profitUnit = unitsFor('F11')(2, 'Profit statement and balance sheet', 'Both statements of a company with debentures, and what the debentures do for the shareholders', { build, verify });

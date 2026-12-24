/**
 * A75 figure templates: financial and other items, profit with discontinued operations, other comprehensive income and its two groups,
 * retained earnings and other equity, preference shares as debt. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { RUPEES, err, figureTemplate, grab, rupees as r } from '../C/costing.shared';
import { after, either, line, listTemplate, pickCompany, twoMarks } from './A73.shared';
import { nos } from './company.shared';

// ---------------------------------------------------------------- c1: total equity

const totalEquity = listTemplate({
  id: 'A75.total-equity',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: (who) => `${who} follows Ind AS. What is its total equity on 31 March 2027?`,
  head: 'Balance on 31 March 2027',
  show: 7,
  pool: [
    line('Equity share capital', [20_00_000, 45_00_000, 5_00_000], 1, 'Left out equity share capital.', 'It is the first line of equity.', { always: true }),
    line('Securities Premium', [4_00_000, 9_00_000, 50_000], 1, 'Left out Securities Premium.', 'It is a part of other equity.', { always: true }),
    line('Accumulated losses in retained earnings', [3_10_000, 8_00_000, 30_000], -1, 'Left out the accumulated losses.', 'They are a negative figure in other equity.', { always: true, key: true }),
    line('Revaluation surplus on land', [2_20_000, 6_00_000, 40_000], 1, 'Left out the revaluation surplus.', 'It is a part of other equity.', { key: true }),
    line('Equity component of convertible debentures', [1_10_000, 3_50_000, 25_000], 1, 'Left out the equity component.', 'It is a part of other equity, though no shares have been issued yet.', { key: true }),
    line('Preference shares that must be redeemed in 2029', [5_00_000, 10_00_000, 1_00_000], 0, 'Added the preference shares.', 'The company has to repay them, so under Ind AS they are a borrowing.', { always: true, key: true }),
    line('Deferred tax liability', [1_40_000, 4_20_000, 35_000], 0, 'Added the deferred tax liability.', 'It is a non-current liability.'),
    line('Debentures', [8_00_000, 14_00_000, 1_00_000], 0, 'Added the debentures.', 'They are a borrowing.'),
  ],
  result: 'Total equity',
  hints: ['Equity is what is left for the owners. Which of these does the company have to repay?'],
  explanation: 'Equity is equity share capital and other equity. An accumulated loss reduces it.',
});

// ---------------------------------------------------------------- c2: financial or not

const financialAssets = listTemplate({
  id: 'A75.total-of-financial-assets',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: (who) => `${who} follows Ind AS. These are some of its balances on 31 March 2027. What is the total of its financial assets?`,
  head: 'Balance',
  show: 7,
  pool: [
    line('Trade receivables', [6_00_000, 12_00_000, 40_000], 1, 'Left out trade receivables.', 'They are a right to receive cash.', { always: true }),
    line('Bonds of a public sector company', [3_00_000, 8_00_000, 30_000], 1, 'Left out the bonds.', 'They are a right to interest and repayment in cash.', { always: true }),
    line('Loan to an employee, to be repaid in cash', [80_000, 2_40_000, 15_000], 1, 'Left out the loan.', 'It will be repaid in cash.'),
    line('Refundable deposit with a landlord', [1_10_000, 3_00_000, 20_000], 1, 'Left out the deposit with the landlord.', 'It will be refunded in cash, so it is another financial asset.', { key: true }),
    line('Interest accrued on bonds', [20_000, 70_000, 5000], 1, 'Left out the interest accrued.', 'It is a right to receive cash.', { key: true }),
    line('Insurance paid in advance', [30_000, 1_00_000, 9000], 0, 'Added the prepaid insurance.', 'It brings cover and not cash, so it is no financial asset.', { key: true, always: true }),
    line('Advance to a supplier of materials', [1_30_000, 3_60_000, 25_000], 0, 'Added the advance to a supplier.', 'It will be settled in materials and not in cash.', { key: true }),
    line('GST input credit', [60_000, 2_10_000, 11_000], 0, 'Added the GST credit.', 'It arises from a law and not from a contract, and it is set off against tax.', { key: true }),
    line('Advance tax, above the tax of the year', [40_000, 1_50_000, 13_000], 0, 'Added the excess of advance tax.', 'It arises from a law. It has a line of its own: current tax assets.'),
  ],
  result: 'Financial assets',
  hints: ['Is there a contract that brings cash, or shares of another company? Or will the asset be used up in goods and services?'],
  explanation: 'A financial asset is cash, a share in another company, or a contractual right to receive cash or another financial asset.',
});

const financialLiabilities = listTemplate({
  id: 'A75.current-financial-liabilities',
  conceptId: 'c2',
  difficulty: 'complex',
  ask: (who) => `${who} follows Ind AS. What is the total of its current financial liabilities on 31 March 2027?`,
  head: 'Balance on 31 March 2027',
  show: 8,
  pool: [
    line('Trade payables', [5_00_000, 11_00_000, 50_000], 1, 'Left out trade payables.', 'They will be paid in cash under contracts.', { always: true }),
    line('Bank overdraft', [2_10_000, 6_00_000, 30_000], 1, 'Left out the overdraft.', 'It is a current borrowing.', { always: true }),
    line('Lease liabilities payable by 31 March 2028', [90_000, 3_00_000, 15_000], 1, 'Left out the lease liabilities.', 'They have a line of their own among financial liabilities.', { key: true }),
    line('Lease liabilities payable after 31 March 2028', [3_20_000, 7_00_000, 35_000], 0, 'Added the later part of the lease liabilities.', 'It is a non-current financial liability.', { key: true }),
    line('Interest accrued on borrowings', [40_000, 1_20_000, 8000], 1, 'Left out the interest accrued.', 'It is another financial liability.', { always: true }),
    line('Dividend declared in 2025 and not claimed', [15_000, 60_000, 5000], 1, 'Left out the unclaimed dividend.', 'It is payable in cash, and listed under other financial liabilities.', { key: true }),
    line('Advance received from customers for goods', [1_40_000, 4_00_000, 25_000], 0, 'Added the advance from customers.', 'It will be settled in goods. It is another current liability.', { key: true, always: true }),
    line('Provident fund and GST to be paid over', [70_000, 2_40_000, 17_000], 0, 'Added statutory dues.', 'They arise from laws and not from contracts, so they are other current liabilities.', { key: true }),
    line('Provision for warranty repairs in 2027-28', [50_000, 1_90_000, 14_000], 0, 'Added the warranty provision.', 'Provisions have a line of their own.'),
  ],
  result: 'Current financial liabilities',
  hints: ['Two questions for each line: is cash owed under a contract, and is it due within twelve months?'],
  explanation: 'Statutory dues, advances for goods and provisions are not financial liabilities. They stand on other lines of the form.',
});

// ---------------------------------------------------------------- c3: preference shares, lease liabilities

const preference = twoMarks(
  figureTemplate({
    id: 'A75.profit-with-redeemable-preference-shares',
    conceptId: 'c3',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const shares = rng.step(20_00_000, 60_00_000, 5_00_000);
      const rate = rng.pick([8, 9, 10, 12]);
      const dividend = (shares * rate) / 100;
      const before = rng.step(60_00_000, 1_20_00_000, 2_00_000);
      const tax = Math.round((before * 0.26) / 10_000) * 10_000;
      const answer = before - tax - dividend;
      return {
        text: `${pickCompany(rng)} has ${rate}% preference shares of ${r(shares)}. They were issued at par, must be redeemed at par in 2031, and carry a fixed dividend that the company has to pay. Before this dividend, its profit before tax for 2026-27 is ${r(before)} and its tax is ${r(tax)}. The dividend does not reduce the tax. What profit for the year does the company show under Ind AS?`,
        hints: ['Are these shares equity or a debt? That decides what the dividend is.'],
        working: [
          { title: 'Dividend, shown as a finance cost', text: `${rate}% of ${r(shares)} = ${r(dividend)}` },
          { title: 'Profit before tax', text: `${r(before)} - ${r(dividend)} = ${r(before - dividend)}` },
          { title: 'Profit for the year', text: `${r(before - dividend)} - ${r(tax)} = ${r(answer)}` },
        ],
        explanation: 'The company cannot avoid paying either the dividend or the redemption money, so the shares are a financial liability and the dividend is a finance cost.',
        answer,
        errors: [
          err(before - tax, 'Treated the dividend as a distribution of profit.', 'That is right for equity. These shares are a liability under Ind AS, so their dividend is charged as a finance cost.', true),
          err(before - tax - dividend * 0.74, 'Took a saving of tax on the dividend.', 'The question says that the dividend does not reduce the tax.'),
          err(before - dividend, 'Left out the tax.', 'The profit for the year is after tax.'),
          err(before - tax - 2 * dividend, 'Deducted the dividend twice.', 'It is charged once, as a finance cost, and is not deducted again as a distribution.'),
          err(before - tax + dividend, 'Added the dividend.', 'The company pays it, so it reduces the profit.'),
        ].filter((e) => Number.isInteger(e.value)),
      };
    },
    check: (q) => after(q, 'for 2026-27 is') - after(q, 'its tax is') - (after(q, 'preference shares of') * grab(q, /has (\d+)% preference/)) / 100,
  }),
);

const compound = twoMarks(
  figureTemplate({
    id: 'A75.equity-component-of-convertible-debentures',
    conceptId: 'c3',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const issue = rng.step(20_00_000, 80_00_000, 5_00_000);
      const rate = rng.pick([6, 7, 8]);
      const [years, market, one, all] = rng.pick([[3, 10, 0.751, 2.487], [3, 12, 0.712, 2.402], [4, 10, 0.683, 3.17], [4, 12, 0.636, 3.037], [5, 10, 0.621, 3.791]] as const);
      const interest = (issue * rate) / 100;
      const pv = [Math.round(interest * all), Math.round(issue * one)] as const;
      const answer = issue - pv[0] - pv[1];
      return {
        text: `${pickCompany(rng)} issued ${rate}% debentures of ${r(issue)} at par. Interest is paid at the end of each year. After ${years} years the holders may take repayment at par or a fixed number of equity shares. Similar debentures without this right carry ${market}% interest. The present value of ₹ 1 at ${market}% is ${toDecimals(one, 3)} when due after ${years} years, and ${toDecimals(all, 3)} when due at the end of each of the ${years} years. What amount goes to equity under Ind AS?`,
        hints: ['Find the liability first: what would the payments be worth without the right to convert?'],
        working: [
          { title: 'Present value of interest', text: `${r(interest)} × ${toDecimals(all, 3)} = ${r(pv[0])}` },
          { title: 'Present value of repayment', text: `${r(issue)} × ${toDecimals(one, 3)} = ${r(pv[1])}` },
          { title: 'Equity component', text: `${r(issue)} - (${r(pv[0])} + ${r(pv[1])}) = ${r(answer)}` },
        ],
        explanation: 'The liability is measured first, at the market rate for debt without conversion. What the holders paid above it is the price of their right to shares, which is equity.',
        answer,
        errors: [
          err(pv[0] + pv[1], 'Gave the liability.', 'That sum is shown under borrowings. The rest of the issue price is equity.', true),
          err(issue - pv[1], 'Left out the interest payments.', 'The liability covers both the interest and the repayment.'),
          err(pv[0], 'Gave the present value of the interest.', 'The interest is a part of the liability.'),
          err(((market - rate) * issue * years) / 100, 'Took the yearly saving of interest without discounting it.', 'The payments of later years are worth less today, so they are discounted.'),
          err(((market - rate) * issue) / 100, 'Took one year’s saving of interest.', 'The right lasts for all the years up to repayment.'),
        ],
      };
    },
    check(q) {
      const issue = after(q, 'debentures of');
      const [one, all] = [grab(q, /at \d+% is ([\d.]+) when/), grab(q, /, and ([\d.]+) when/)];
      return issue - Math.round((issue * grab(q, /issued (\d+)%/) * all) / 100) - Math.round(issue * one);
    },
  }),
);

const debtList = listTemplate({
  id: 'A75.non-current-borrowings-and-leases',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: (who) => `${who} follows Ind AS. What is the total of its non-current financial liabilities on 31 March 2027?`,
  head: 'Item',
  show: 7,
  pool: [
    line('Debentures to be redeemed in 2032', [10_00_000, 20_00_000, 1_00_000], 1, 'Left out the debentures.', 'They are a borrowing due after more than a year.', { always: true }),
    line('Preference shares that must be redeemed in 2030', [5_00_000, 12_00_000, 50_000], 1, 'Took the preference shares as equity.', 'The company has to repay them, so under Ind AS they are a borrowing.', { key: true, always: true }),
    line('Lease liabilities payable after 31 March 2028', [3_30_000, 8_00_000, 30_000], 1, 'Left out the lease liabilities.', 'They stand on a line of their own among financial liabilities.', { key: true, always: true }),
    line('Lease liabilities payable by 31 March 2028', [90_000, 2_50_000, 20_000], 0, 'Added the part of the lease due within a year.', 'It is a current financial liability.'),
    line('Term loan instalments due in 2027-28', [2_10_000, 5_00_000, 25_000], 0, 'Added the current maturities of the loan.', 'They are shown under current borrowings.', { key: true }),
    line('Deferred tax liability', [1_20_000, 4_20_000, 35_000], 0, 'Added the deferred tax liability.', 'It is non-current, but it arises from tax law and has a line of its own.', { key: true }),
    line('Provision for gratuity, payable after many years', [1_60_000, 4_60_000, 45_000], 0, 'Added the provision for gratuity.', 'It is non-current, but provisions have a line of their own.'),
  ],
  result: 'Non-current financial liabilities',
  hints: ['Which items does the company have to pay in cash under a contract, and after more than twelve months?'],
  explanation: 'Under Division II, non-current financial liabilities are borrowings, lease liabilities, trade payables due later, and other such sums.',
});

// ---------------------------------------------------------------- c4: profit, other comprehensive income, earnings per share

const discontinued = twoMarks(
  figureTemplate({
    id: 'A75.profit-with-a-discontinued-operation',
    conceptId: 'c4',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const before = rng.step(40_00_000, 90_00_000, 2_00_000);
      const tax = before / 4;
      const loss = rng.step(4_00_000, 16_00_000, 80_000);
      const relief = loss / 4;
      const oci = rng.step(1_00_000, 3_00_000, 20_000);
      const answer = before - tax - loss + relief;
      return {
        text: `In 2026-27 ${pickCompany(rng)} earned ${r(before)} before tax from continuing operations, on which tax is ${r(tax)}. A division that it closed and sold made a loss of ${r(loss)} before tax, which reduces the tax by ${r(relief)}. A loss of ${r(oci)}, after tax, on remeasuring its gratuity obligation is shown in other comprehensive income. What is the profit for the period?`,
        hints: ['Find the result of each group of operations after its own tax.'],
        working: [
          { title: 'Continuing operations', text: `${r(before)} - ${r(tax)} = ${r(before - tax)}` },
          { title: 'Discontinued operations', text: `${r(loss)} - ${r(relief)} = ${r(loss - relief)}, a loss` },
          { title: 'Profit for the period', text: `${r(before - tax)} - ${r(loss - relief)} = ${r(answer)}` },
        ],
        explanation: 'The form shows continuing and discontinued operations separately, each with its tax. Other comprehensive income comes below the profit for the period.',
        answer,
        errors: [
          err(before - tax, 'Left out the discontinued operation.', 'It has lines of its own, but it is a part of the profit for the period.', true),
          err(answer - oci, 'Deducted the item of other comprehensive income.', 'It comes after the profit for the period, and leads to total comprehensive income.'),
          err(answer - relief, 'Left out the tax saved by the loss.', 'The loss is taken after its tax effect.'),
          err(answer - 2 * relief, 'Added the tax saving to the loss.', 'It reduces the loss.'),
          err(answer + oci, 'Added the item of other comprehensive income.', 'It comes below the profit for the period, and it is a loss.'),
        ],
      };
    },
    check: (q) => after(q, 'earned') - after(q, 'tax is') - after(q, 'made a loss of') + after(q, 'the tax by'),
  }),
);

const comprehensive = twoMarks(
  figureTemplate({
    id: 'A75.total-comprehensive-income',
    conceptId: 'c4',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const profit = rng.step(30_00_000, 80_00_000, 1_00_000);
      const gratuity = -rng.step(1_00_000, 4_00_000, 20_000);
      const shares = rng.step(2_00_000, 9_00_000, 60_000) * rng.pick([1, 1, -1]);
      const answer = profit + (gratuity + shares) * 0.75;
      const dividend = rng.step(3_00_000, 9_00_000, 50_000);
      if (gratuity + shares === 0) return null;
      return {
        text: `The profit after tax of ${pickCompany(rng)} for 2026-27 is ${r(profit)}. Before tax, there was also a loss of ${r(-gratuity)} on remeasuring its gratuity obligation, and ${either(shares, 'a gain of', 'a loss of')} on shares that are measured at fair value through other comprehensive income. Take tax on both items at 25%. A dividend of ${r(dividend)} was paid. What is the total comprehensive income?`,
        hints: ['Take both items after tax. Then ask whether a dividend is an expense.'],
        working: [
          { title: 'Other comprehensive income before tax', text: `${shares > 0 ? `${r(shares)} - ${r(-gratuity)}` : `Losses: ${r(-shares)} + ${r(-gratuity)}`} = ${either(shares + gratuity, 'a gain of', 'a loss of')}` },
          { title: 'After tax at 25%', text: either((shares + gratuity) * 0.75, 'A gain of', 'A loss of') },
          { title: 'Total comprehensive income', text: `${r(profit)} ${shares + gratuity > 0 ? '+' : '-'} ${r(Math.abs((shares + gratuity) * 0.75))} = ${r(answer)}` },
        ],
        explanation: 'Total comprehensive income is the profit for the period plus other comprehensive income after tax. The dividend is shown in the Statement of Changes in Equity.',
        answer,
        errors: [
          err(profit + gratuity + shares, 'Took the two items before tax.', 'Tax on these items is shown with them, in other comprehensive income.', true),
          err(answer - dividend, 'Deducted the dividend.', 'A dividend is paid to the owners. It is not a part of performance.'),
          err(profit + shares * 0.75, 'Left out the loss on the gratuity obligation.', 'Remeasurements of a defined benefit plan are an item of other comprehensive income.'),
          err(profit - (gratuity + shares) * 0.75, 'Took the items with the wrong sign.', 'A gain adds to the total, and a loss reduces it.'),
          err(profit, 'Stopped at the profit for the year.', 'Other comprehensive income has to be added.'),
        ],
      };
    },
    check(q) {
      const up = /and a gain of/.test(q.prompt.text) ? 1 : -1;
      return after(q, 'for 2026-27 is') + 0.75 * (up * after(q, up > 0 ? 'and a gain of' : 'and a loss of') - after(q, 'also a loss of'));
    },
  }),
);

const eps = twoMarks(
  figureTemplate({
    id: 'A75.earnings-per-share-of-continuing-operations',
    conceptId: 'c4',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const shares = rng.step(2_00_000, 6_00_000, 50_000);
      const e = rng.int(12, 24);
      const d = rng.int(2, 6) * rng.pick([1, -1]);
      const o = rng.int(1, 3);
      const t = rng.int(4, 7);
      if (d === o || d === -o) return null;
      return {
        text: `${pickCompany(rng)} has these results for 2026-27. Continuing operations: profit before tax ${r(shares * (e + t))}, tax ${r(shares * t)}. Discontinued operations: ${d > 0 ? 'profit' : 'loss'} after tax ${r(shares * Math.abs(d))}. Other comprehensive income after tax ${r(shares * o)}. The weighted average number of equity shares is ${nos(shares)}. What is the basic earnings per share for continuing operations?`,
        hints: ['Which profit goes with these words: before or after tax, and with or without the discontinued part?'],
        working: [
          { title: 'Profit of continuing operations after tax', text: `${r(shares * (e + t))} - ${r(shares * t)} = ${r(shares * e)}` },
          { title: 'Earnings per share', text: `${r(shares * e)} ÷ ${nos(shares)} = ${r(e)}` },
        ],
        explanation: 'Division II asks for three pairs of figures: for continuing operations, for discontinued operations, and for both together. Other comprehensive income has no part in any of them.',
        answer: e,
        errors: [
          err(e + d, 'Included the discontinued operation.', 'That gives the figure for both together, which the form shows on another line.', true),
          err(e + o, 'Added other comprehensive income.', 'Earnings per share are based on profit alone.'),
          err(e + t, 'Used the profit before tax.', 'Earnings are taken after tax.'),
          err(e + d + o, 'Used total comprehensive income.', 'Neither the discontinued part nor other comprehensive income belongs here.'),
          err(e - o, 'Deducted other comprehensive income.', 'It does not enter earnings per share at all.'),
        ],
      };
    },
    check: (q) => (after(q, 'profit before tax') - after(q, ', tax')) / grab(q, /equity shares is ([\d,]+)\./),
  }),
);

// ---------------------------------------------------------------- c5: the two groups of other comprehensive income

const POOL_NO = 'It is among the items that will not be reclassified.';
const notReclassified = listTemplate({
  id: 'A75.items-never-reclassified',
  conceptId: 'c5',
  difficulty: 'medium',
  ask: (who) => `${who} has these gains and losses for 2026-27, before tax. What is the net total of the items that will not be reclassified to profit or loss?`,
  head: 'Gain or loss',
  show: 6,
  pool: [
    line('Rise on revaluing land', [6_00_000, 14_00_000, 50_000], 1, 'Left out the revaluation.', 'Changes in revaluation surplus are never moved to profit or loss.', { always: true }),
    line('Loss on remeasuring the gratuity obligation', [1_10_000, 3_60_000, 20_000], -1, 'Left out the loss on the gratuity obligation.', POOL_NO, { always: true, key: true }),
    line('Gain on shares held at fair value through other comprehensive income', [1_60_000, 4_80_000, 30_000], 1, 'Took the gain on shares as one to be reclassified.', 'A company that has made this choice for shares never moves the gain to profit or loss, not even on sale.', { always: true, key: true }),
    line('Gain on bonds held at fair value through other comprehensive income', [70_000, 2_50_000, 18_000], 0, 'Added the gain on bonds.', 'For debt instruments the gain is moved to profit or loss when they are sold.', { key: true }),
    line('Gain on translating the accounts of a foreign operation', [90_000, 3_40_000, 25_000], 0, 'Added the translation gain.', 'It is moved to profit or loss when the operation is disposed of.', { key: true }),
    line('Loss on hedging instruments in a cash flow hedge, effective part', [60_000, 2_20_000, 16_000], 0, 'Deducted the loss on the hedge.', 'In general it is moved to profit or loss when the hedged item affects profit or loss.', { wrongly: -1 }),
    line('Gain on mutual fund units held for trading', [50_000, 1_90_000, 14_000], 0, 'Added the gain on units held for trading.', 'It goes to profit or loss at once and is no part of other comprehensive income.'),
  ],
  result: 'Items that will not be reclassified',
  hints: ['Three kinds of item stay out of profit or loss for ever: revaluation, remeasurement of employee benefits, and chosen shares.'],
  explanation: 'The form keeps the two groups apart, so that readers know which gains and losses will still pass through profit or loss.',
});

const reclassified = twoMarks(
  figureTemplate({
    id: 'A75.items-to-be-reclassified-net-of-tax',
    conceptId: 'c5',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const bonds = rng.step(2_00_000, 7_00_000, 40_000);
      const abroad = rng.step(3_00_000, 9_00_000, 60_000);
      const hedge = rng.step(80_000, 2_40_000, 40_000);
      const land = rng.step(4_00_000, 12_00_000, 80_000);
      const recycled = rng.step(40_000, 1_60_000, 20_000);
      const sum = bonds + abroad - hedge - recycled;
      const answer = sum * 0.75;
      if (sum < 2_00_000 || !Number.isInteger(answer)) return null;
      return {
        text: `Other comprehensive income of ${pickCompany(rng)} for 2026-27 has these items before tax:\n\n- Gain of ${r(bonds)} on bonds measured at fair value through other comprehensive income.\n- Gain of ${r(abroad)} on translating a foreign operation.\n- Loss of ${r(hedge)} on the effective part of a cash flow hedge.\n- Gain of ${r(land)} on revaluing land.\n\nBesides, bonds sold during the year had an earlier gain of ${r(recycled)}, which is now moved to profit or loss. Take tax at 25% throughout. What is the net amount after tax of the items that will be reclassified to profit or loss?`,
        hints: ['Take out the item that stays in equity for good.', 'A gain that leaves other comprehensive income for profit or loss is deducted here.'],
        working: [
          { title: 'Before tax', text: `${r(bonds)} + ${r(abroad)} - ${r(hedge)} - ${r(recycled)} = ${r(sum)}` },
          { title: 'Tax at 25%', text: r(sum / 4) },
          { title: 'After tax', text: `${r(sum)} - ${r(sum / 4)} = ${r(answer)}` },
        ],
        explanation: 'The gain on the bonds sold was in other comprehensive income of an earlier year. It is taken out here as it enters profit or loss, so that it is not counted twice.',
        answer,
        errors: [
          err(answer + recycled * 0.75, 'Left out the gain moved to profit or loss.', 'It is deducted from other comprehensive income when it is included in profit or loss.', true),
          err(answer + land * 0.75, 'Added the revaluation of land.', 'It will never be reclassified, so it belongs to the other group.'),
          err(sum, 'Forgot the tax.', 'The question asks for the amount after tax.'),
          err(answer + recycled * 1.5, 'Added the gain moved to profit or loss.', 'It leaves other comprehensive income, so it is deducted.'),
          err(answer - abroad * 0.75, 'Left out the translation gain.', 'It is moved to profit or loss when the foreign operation is disposed of.'),
          err(answer - bonds * 0.75, 'Left out the gain on bonds.', 'For debt instruments the gain is reclassified on sale.'),
        ],
      };
    },
    check(q) {
      const t = (re: string) => after(q, re);
      const gains = [...q.prompt.text.matchAll(/Gain of ₹ ([\d,]+) on (bonds|translating)/g)].reduce((s, m) => s + Number((m[1] ?? '').replace(/,/g, '')), 0);
      return 0.75 * (gains - t('Loss of') - t('earlier gain of'));
    },
  }),
);

const sold = twoMarks(
  figureTemplate({
    id: 'A75.gain-moved-within-equity',
    conceptId: 'c5',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const cost = rng.step(4_00_000, 9_00_000, 50_000);
      const fair = cost + rng.step(80_000, 2_80_000, 20_000);
      const price = fair + rng.step(30_000, 1_50_000, 15_000);
      const answer = price - cost;
      return {
        text: `${pickCompany(rng)} bought shares of another company for ${r(cost)} in 2024 and chose to measure them at fair value through other comprehensive income. Their fair value was ${r(fair)} on 31 March 2026. In January 2027 it sold them for ${r(price)}. It moves the gain within equity on a sale. What amount goes from this reserve to retained earnings? Ignore tax.`,
        hints: ['How much has gathered in the reserve by the date of sale, this year’s gain included?'],
        working: [
          { title: 'Gain of earlier years, in the reserve', text: `${r(fair)} - ${r(cost)} = ${r(fair - cost)}` },
          { title: 'Gain of 2026-27, through other comprehensive income', text: `${r(price)} - ${r(fair)} = ${r(price - fair)}` },
          { title: 'Moved to retained earnings', text: `${r(fair - cost)} + ${r(price - fair)} = ${r(answer)}` },
        ],
        explanation: 'Nothing goes to profit or loss. The whole gain has passed through other comprehensive income, and the sale only allows it to move from one part of equity to another.',
        answer,
        errors: [
          err(price - fair, 'Took only the gain of the year.', 'The reserve also holds the gain of earlier years.', true),
          err(fair - cost, 'Took only the gain of earlier years.', 'The gain up to the date of sale is recorded in the reserve as well.'),
          err(price - cost + (price - fair), 'Counted this year’s gain twice.', 'It enters the reserve once.'),
          err(2 * price - fair - cost + (fair - cost), 'Added the gain of each period to the total gain.', 'The total from cost to sale already holds both.'),
          err(price, 'Moved the whole price.', 'Only the gain above cost is in the reserve.'),
        ],
      };
    },
    check: (q) => after(q, 'sold them for') - after(q, 'company for'),
  }),
);

// ---------------------------------------------------------------- c6: changes in equity

const retained = listTemplate({
  id: 'A75.closing-retained-earnings',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: (who) => `${who} includes the remeasurement of its gratuity obligation in retained earnings. What are its retained earnings on 31 March 2027?`,
  show: 7,
  pool: [
    line('Retained earnings on 1 April 2026', [12_00_000, 25_00_000, 1_00_000], 1, 'Left out the opening balance.', 'The statement starts from it.', { always: true }),
    line('Profit for the year', [9_00_000, 18_00_000, 60_000], 1, 'Left out the profit.', 'It is added to retained earnings.', { always: true }),
    line('Loss on remeasuring the gratuity obligation, after tax', [60_000, 2_20_000, 20_000], -1, 'Left out the remeasurement loss.', 'It is an item of other comprehensive income that this company includes in retained earnings.', { always: true, key: true }),
    line('Dividend paid', [2_10_000, 5_00_000, 30_000], -1, 'Left out the dividend.', 'It is paid to the owners out of retained earnings.', { always: true }),
    line('Transfer to General Reserve', [1_10_000, 4_00_000, 45_000], -1, 'Left out the transfer to General Reserve.', 'It leaves the column of retained earnings, though it stays in other equity.', { key: true }),
    line('Rise on revaluing land, after tax', [2_30_000, 7_00_000, 50_000], 0, 'Added the revaluation.', 'It goes to the column for revaluation surplus.', { key: true }),
    line('Premium on shares issued in the year', [1_50_000, 6_00_000, 35_000], 0, 'Added the premium.', 'It goes to the column for Securities Premium.'),
    line('Final dividend proposed in May 2027', [1_80_000, 4_40_000, 25_000], 0, 'Deducted the proposed dividend.', 'It is no liability on 31 March 2027. The notes give it.', { wrongly: -1, key: true }),
  ],
  result: 'Retained earnings',
  hints: ['Take one column of the statement only. Which of these changes belong to another column, or to the next year?'],
  explanation: 'Each reserve has a column of its own in part B of the Statement of Changes in Equity.',
});

const otherEquity = twoMarks(
  figureTemplate({
    id: 'A75.closing-other-equity',
    conceptId: 'c6',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const open = rng.step(40_00_000, 90_00_000, 2_00_000);
      const profit = rng.step(10_00_000, 25_00_000, 1_00_000);
      const oci = rng.step(80_000, 4_00_000, 20_000) * rng.pick([1, -1]);
      const dividend = rng.step(3_00_000, 8_00_000, 50_000);
      const shares = rng.step(50_000, 1_20_000, 10_000);
      const premium = rng.pick([15, 20, 25, 30]);
      const answer = open + profit + oci - dividend + shares * premium;
      return {
        text: `On 1 April 2026 other equity of ${pickCompany(rng)} was ${r(open)}. In 2026-27 it made a profit of ${r(profit)} and had other comprehensive income of ${r(Math.abs(oci))}, ${oci > 0 ? 'a gain' : 'a loss'}. It paid a dividend of ${r(dividend)}, moved a part of the profit to General Reserve, and issued ${nos(shares)} equity shares of ₹ 10 each at ₹ ${10 + premium}. What is other equity on 31 March 2027?`,
        hints: ['Which part of the issue price is equity share capital?', 'Does a transfer between two reserves change their total?'],
        working: [
          { title: 'Total comprehensive income', text: `${r(profit)} ${oci > 0 ? '+' : '-'} ${r(Math.abs(oci))} = ${r(profit + oci)}` },
          { title: 'Securities Premium', text: `${nos(shares)} × ₹ ${premium} = ${r(shares * premium)}` },
          { title: 'Other equity', text: `${r(open)} + ${r(profit + oci)} - ${r(dividend)} + ${r(shares * premium)} = ${r(answer)}` },
        ],
        explanation: 'Other equity is all equity but equity share capital. The face value of new shares goes to part A of the statement, and the premium to part B.',
        answer,
        errors: [
          err(answer + shares * 10, 'Took the whole issue price.', 'The face value of ₹ 10 a share is equity share capital, which is shown separately.', true),
          err(answer - oci, 'Left out other comprehensive income.', 'It is a part of total comprehensive income, and stays in other equity.'),
          err(answer - shares * premium, 'Left out the premium.', 'Securities Premium is a reserve within other equity.'),
          err(answer - 2 * oci, 'Took other comprehensive income with the wrong sign.', 'A gain adds to equity, and a loss reduces it.'),
          err(answer + dividend, 'Left out the dividend.', 'It has been paid to the owners.'),
        ],
      };
    },
    check(q) {
      const up = /, a gain\./.test(q.prompt.text) ? 1 : -1;
      return after(q, 'Ltd was') + after(q, 'profit of') + up * after(q, 'income of') - after(q, 'dividend of') + grab(q, /issued ([\d,]+) equity/) * (grab(q, /each at ₹ (\d+)/) - 10);
    },
  }),
);

const restated = twoMarks(
  figureTemplate({
    id: 'A75.retained-earnings-after-an-old-error',
    conceptId: 'c6',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const open = rng.step(20_00_000, 45_00_000, 1_00_000);
      const wrong = rng.step(1_00_000, 4_00_000, 20_000);
      const profit = rng.step(9_00_000, 18_00_000, 60_000);
      const dividend = rng.step(2_00_000, 5_00_000, 30_000);
      const over = rng.bool();
      const net = wrong * 0.75;
      const sign = over ? -1 : 1;
      const answer = open + sign * net + profit - dividend;
      return {
        text: `The books of ${pickCompany(rng)}, which follows Ind AS, show retained earnings of ${r(open)} on 1 April 2026. It now finds that closing stock of an earlier year was ${over ? 'overstated' : 'understated'} by mistake, and that profits up to 31 March 2026 were ${over ? 'too high' : 'too low'} by ${r(wrong)} before tax at 25%. The sum is material. The profit for 2026-27, worked out correctly, is ${r(profit)}, and a dividend of ${r(dividend)} was paid. What are the retained earnings on 31 March 2027?`,
        hints: ['Under Ind AS, where is a material error of an earlier year corrected: in this year’s profit, or in the opening balance?'],
        working: [
          { title: 'Error after tax', text: `${r(wrong)} - 25% = ${r(net)}` },
          { title: 'Restated balance on 1 April 2026', text: `${r(open)} ${over ? '-' : '+'} ${r(net)} = ${r(open + sign * net)}` },
          { title: 'Retained earnings on 31 March 2027', text: `${r(open + sign * net)} + ${r(profit)} - ${r(dividend)} = ${r(answer)}` },
        ],
        explanation: 'Under Ind AS 8 a material error of an earlier period is corrected by restating the earlier figures. The statement therefore has a line for the restated opening balance.',
        answer,
        errors: [
          err(open + profit - dividend, 'Ignored the error.', 'A material error of an earlier period is corrected in the opening balance.', true),
          err(open + sign * wrong + profit - dividend, 'Corrected the error before tax.', 'Tax on the difference is taken into account as well.'),
          err(open - sign * net + profit - dividend, 'Corrected the error in the wrong direction.', over ? 'Profits were too high, so retained earnings fall.' : 'Profits were too low, so retained earnings rise.'),
          err(open + sign * net + profit, 'Left out the dividend.', 'It reduces retained earnings.'),
          err(open + sign * 2 * net + profit - dividend, 'Corrected the error twice.', 'The profit of 2026-27 has already been worked out correctly.'),
        ],
      };
    },
    check(q) {
      const sign = /too high/.test(q.prompt.text) ? -1 : 1;
      return after(q, 'earnings of') + sign * after(q, 'by') * 0.75 + after(q, 'correctly, is') - after(q, 'dividend of');
    },
  }),
);

export const figureTemplates: Template[] = [totalEquity, financialAssets, financialLiabilities, preference, compound, debtList, discontinued, comprehensive, eps, notReclassified, reclassified, sold, retained, otherEquity, restated];

/**
 * F17 figure templates: the weighted average at book and at market values, the split of the market value of equity,
 * a cost or a share worked back from the average, and the marginal cost with its break points.
 */
import { toDecimals } from '@/engine/math/round';
import { averageCost, breakPoint, growthCost, interestAfterTax } from '@/engine/finance/capital';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  PERCENT, RUPEES, TWO_PLACES, computedTextTemplate, err, figureTemplate, grab, many, pct, percents, pickCompany, pickTax, readNumber, rupees, sum, twoMarks, val,
} from './F16.shared';

const at = (xs: readonly number[], i: number) => xs[i] as number;
const rowsOf = (q: Pick<McqQuestion, 'prompt'>) => q.prompt.tables?.[0]?.rows ?? [];
/** 'Weights' line of a working: 40 × 15% + 60 × 7% ÷ 100. */
const line = (label: string, amount: number, cost: number) => `${label}: ${rupees(amount)} × ${pct(cost)} = ${rupees((amount * cost) / 100)}`;
/** A yearly cost and total, as the last step. */
const lastStep = (amounts: readonly number[], costs: readonly number[]) => {
  const yearly = amounts.reduce((s, a, i) => s + (a * at(costs, i)) / 100, 0);
  return `${rupees(yearly)} ÷ ${rupees(sum(amounts))} = ${pct((yearly / sum(amounts)) * 100)}`;
};
const wacc = (amounts: readonly number[], costs: readonly number[]) => averageCost(amounts.map((amount, i) => ({ amount, cost: at(costs, i) })));
const mean = (xs: readonly number[]) => sum(xs) / xs.length;

// ---------------------------------------------------------------- c2: book values

const atBook = figureTemplate({
  id: 'F17.average-at-book-values',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const amounts = [rng.int(4, 12), rng.int(2, 9), rng.int(4, 15)].map((x) => x * 500_000);
    const ke = rng.int(13, 18);
    const kr = ke - rng.pick([0.5, 1]);
    const tax = rng.pick([20, 25, 30, 40]);
    const kd = rng.pick([6, 6.5, 7, 7.5, 8]);
    const costs = [ke, kr, kd];
    const answer = wacc(amounts, costs);
    if (Math.abs(answer - mean(costs)) < 0.25) return null;
    const names = ['Equity share capital', 'Retained earnings', 'Debentures'];
    return {
      text: `The long-term funds of ${pickCompany(rng)} are shown at book values, with the cost of each source. The company pays tax at ${tax}%, and the costs are after tax. What is its weighted average cost of capital?`,
      tables: [{ head: ['Source', 'Book value', 'Cost after tax'], rows: names.map((l, i) => [l, rupees(at(amounts, i)), pct(at(costs, i))]) }],
      conventions: ['Use book values as weights.', TWO_PLACES],
      hints: ['What does each source cost in rupees for a year?'],
      working: [
        ...names.map((l, i) => ({ title: l, text: line(l, at(amounts, i), at(costs, i)) })),
        { title: 'Average', text: lastStep(amounts, costs) },
      ],
      explanation: `All the funds of ${rupees(sum(amounts))} cost ${rupees((sum(amounts) * answer) / 100)} a year. That is ${pct(answer)}. Each source counts in proportion to its size.`,
      answer,
      errors: [
        err(mean(costs), 'Took the plain average of the three costs.', 'The sources differ in size, so they cannot count equally.', true),
        err(wacc(amounts, [ke, kr, interestAfterTax(kd, tax)]), 'Took tax off the cost of debentures once more.', 'The costs are after tax already.'),
        err(wacc([at(amounts, 0), at(amounts, 2)], [ke, kd]), 'Left out retained earnings.', 'They belong to the shareholders, and they have a cost.'),
        err(wacc(amounts, [ke, 0, kd]), 'Took retained earnings as free.', 'The table gives their cost. Shareholders could have earned a return on them.'),
        err(wacc([at(amounts, 2), at(amounts, 1), at(amounts, 0)], costs), 'Exchanged the weights of equity capital and debentures.', 'Each cost goes with the amount in its own row.'),
      ],
    };
  },
  check: (q) => {
    const r = rowsOf(q).map((x) => [readNumber(x[1]), readNumber(x[2])] as const);
    return r.reduce((s, [a, c]) => s + a * c, 0) / r.reduce((s, [a]) => s + a, 0);
  },
});

const taxFirst = figureTemplate({
  id: 'F17.average-with-tax-still-to-take-off',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const amounts = [rng.int(4, 10), rng.int(2, 8), rng.int(1, 4), rng.int(3, 10), rng.int(2, 6)].map((x) => x * 1_000_000);
    const tax = rng.pick([20, 25, 30, 40]);
    const ke = rng.int(14, 18);
    const [pref, deb, loan] = [rng.int(10, 12), rng.int(9, 11), rng.int(10, 13)];
    if (deb === loan) return null;
    const costs = [ke, ke, pref, interestAfterTax(deb, tax), interestAfterTax(loan, tax)];
    const names = ['Equity share capital', 'Retained earnings', `${pref}% preference shares`, `${deb}% debentures`, `${loan}% term loan`];
    const answer = wacc(amounts, costs);
    const with5 = (f: (c: number, i: number) => number) => wacc(amounts, costs.map(f));
    return {
      text: `${pickCompany(rng)} has the long-term funds shown. Its shareholders require ${ke}%. Preference shares, debentures and the loan were all taken at face value, with no issue costs. Income tax is ${tax}%. What is the weighted average cost of capital?`,
      tables: [{ head: ['Source', 'Book value'], rows: names.map((l, i) => [l, rupees(at(amounts, i))]) }],
      conventions: ['Use book values as weights. Retained earnings cost the same as equity.', 'Take preference shares, debentures and loan as kept up for ever.', TWO_PLACES],
      hints: ['Which of these payments saves tax?'],
      working: [
        { title: 'Costs after tax', text: `Debentures ${deb}% × ${pct(100 - tax)} = ${pct(at(costs, 3))}. Loan ${loan}% × ${pct(100 - tax)} = ${pct(at(costs, 4))}. Preference shares ${pref}%.` },
        { title: 'Yearly cost', text: names.map((_, i) => rupees((at(amounts, i) * at(costs, i)) / 100)).join(' + ') },
        { title: 'Average', text: lastStep(amounts, costs) },
      ],
      explanation: `Interest saves tax and dividends do not. With the right cost for each source, the average is ${pct(answer)}.`,
      answer,
      errors: [
        err(with5((c, i) => (i === 3 ? deb : i === 4 ? loan : c)), 'Used the interest rates before tax.', 'The average is wanted after tax, and interest lowers the tax bill.', true),
        err(with5((c, i) => (i === 4 ? loan : c)), 'Took tax off the interest on debentures, but not on the loan.', 'Interest on a bank loan saves tax in the same way.'),
        err(with5((c, i) => (i === 2 ? interestAfterTax(pref, tax) : c)), 'Took tax off the preference dividend as well.', 'A dividend is paid out of profit after tax.'),
        err(interestAfterTax(wacc(amounts, [ke, ke, pref, deb, loan]), tax), 'Took tax off the whole average.', 'Only interest saves tax.'),
        err(with5((c, i) => (i === 1 ? 0 : c)), 'Took retained earnings as free.', 'They cost what shareholders require.'),
      ],
    };
  },
  check: (q) => {
    const [ke, tax] = percents(q) as [number, number];
    const r = rowsOf(q).map(([l, v]) => {
      const own = /^(\d+)% (\w+)/.exec(l as string);
      const cost = own === null ? ke : own[2] === 'preference' ? Number(own[1]) : (Number(own[1]) * (100 - tax)) / 100;
      return [readNumber(v), cost] as const;
    });
    return r.reduce((s, [a, c]) => s + a * c, 0) / r.reduce((s, [a]) => s + a, 0);
  },
});

// ---------------------------------------------------------------- c3: market values

const atMarket = figureTemplate({
  id: 'F17.average-at-market-values',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const shares = rng.step(100_000, 400_000, 50_000);
    const price = rng.pick([20, 25, 30, 40, 50, 60, 75, 80]);
    const reserves = rng.int(4, 20) * 500_000;
    const debentures = rng.step(40_000, 150_000, 10_000);
    const quote = rng.pick([88, 90, 92, 95, 104, 105, 110]);
    const [ke, kd] = [rng.int(13, 18), rng.pick([6, 6.5, 7, 7.5, 8, 8.5])];
    const [e, d] = [shares * price, debentures * quote];
    if (e / d < 0.35 || e / d > 2.5 || Math.abs(e - d) < 0.1 * d) return null;
    const answer = wacc([e, d], [ke, kd]);
    return {
      text: `Work out the weighted average cost of capital of ${pickCompany(rng)} at market values, from the figures in the table.`,
      tables: [
        {
          head: ['Particulars', 'Figure'],
          rows: [
            ['Equity shares of ₹ 10 each', many(shares)],
            ['Market price of an equity share', rupees(price)],
            ['Retained earnings in the books', rupees(reserves)],
            ['Debentures of ₹ 100 each', many(debentures)],
            ['Market price of a debenture', rupees(quote)],
            ['Cost of equity', pct(ke)],
            ['Cost of debentures after tax', pct(kd)],
          ],
        },
      ],
      conventions: ['Retained earnings cost the same as equity.', TWO_PLACES],
      hints: ['What does a buyer of a share get a claim on: the share capital alone, or the reserves too?'],
      working: [
        { title: 'Market value of equity', text: `${many(shares)} × ${rupees(price)} = ${rupees(e)}` },
        { title: 'Market value of debentures', text: `${many(debentures)} × ${rupees(quote)} = ${rupees(d)}` },
        { title: 'Average', text: `(${rupees(e)} × ${pct(ke)} + ${rupees(d)} × ${pct(kd)}) ÷ ${rupees(e + d)} = ${pct(answer)}` },
      ],
      explanation: `The share price already covers the claim on reserves, so they are not added again. At market values the average is ${pct(answer)}.`,
      answer,
      errors: [
        err(wacc([e + reserves, d], [ke, kd]), 'Added retained earnings to the market value of the shares.', 'The market price of a share covers its claim on the reserves. Adding them counts them twice.', true),
        err(wacc([shares * 10 + reserves, debentures * 100], [ke, kd]), 'Used book values.', 'The question asks for market values as weights.'),
        err((ke + kd) / 2, 'Took the plain average of the two costs.', 'Equity and debentures differ in size.'),
        err(wacc([d, e], [ke, kd]), 'Exchanged the two weights.', 'The cost of equity goes with the value of equity.'),
        err(wacc([shares * 10, d], [ke, kd]), 'Took the shares at face value.', 'Their market value is price × number.'),
      ],
    };
  },
  check: (q) => {
    const e = val(q, 'Equity shares of ₹ 10 each') * val(q, 'Market price of an equity share');
    const d = val(q, 'Debentures of ₹ 100 each') * val(q, 'Market price of a debenture');
    return (e * val(q, 'Cost of equity') + d * val(q, 'Cost of debentures after tax')) / (e + d);
  },
});

const splitEquity = figureTemplate({
  id: 'F17.market-value-of-equity-split-with-reserves',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const capital = rng.pick([2, 3, 4, 5, 6]) * 1_000_000;
    const reserves = rng.pick([1, 2, 3, 4, 5, 6]) * 1_000_000;
    const shares = capital / 10;
    const price = rng.pick([24, 25, 30, 35, 40, 45, 50]);
    const debt = rng.pick([3, 4, 5, 6, 8, 10]) * 1_000_000;
    const [ke, kr, kd] = [rng.int(15, 19), rng.int(11, 13), rng.pick([6, 7, 7.5, 8])];
    const value = shares * price;
    const [vc, vr] = [(value * capital) / (capital + reserves), (value * reserves) / (capital + reserves)];
    if (capital === reserves || !Number.isInteger(vc)) return null;
    const answer = wacc([vc, vr, debt], [ke, kr, kd]);
    return {
      text: `${pickCompany(rng)} has ${many(shares)} equity shares of ₹ 10, which sell at ₹ ${price} each. The debentures sell at face value. The company allows for the taxes of its shareholders, so it gives retained earnings a lower cost than equity shares. What is the weighted average cost of capital at market values?`,
      tables: [
        {
          head: ['Source', 'Book value', 'Cost after tax'],
          rows: [
            ['Equity share capital', rupees(capital), pct(ke)],
            ['Retained earnings', rupees(reserves), pct(kr)],
            ['Debentures', rupees(debt), pct(kd)],
          ],
        },
      ],
      conventions: ['Split the market value of the shares between share capital and retained earnings in the proportion of their book values.', TWO_PLACES],
      hints: ['First find what all the shares are worth. Then divide that sum in two.'],
      working: [
        { title: 'Market value of the shares', text: `${many(shares)} × ₹ ${price} = ${rupees(value)}` },
        { title: 'Split', text: `${capital / 1e6}:${reserves / 1e6} gives ${rupees(vc)} for share capital and ${rupees(vr)} for retained earnings` },
        { title: 'Average', text: lastStep([vc, vr, debt], [ke, kr, kd]) },
      ],
      explanation: `The ${rupees(value)} belongs to capital and reserves together, so it is shared between them and each part takes its own cost. The average is ${pct(answer)}.`,
      answer,
      errors: [
        err(wacc([value, reserves, debt], [ke, kr, kd]), 'Gave the whole market value to share capital, and added retained earnings at book value.', 'The market value of the shares covers the reserves too, so they are counted twice.', true),
        err(wacc([value, debt], [ke, kd]), 'Gave the whole market value the cost of equity shares.', 'A part of it stands for retained earnings, which have a lower cost here.'),
        err(wacc([capital, reserves, debt], [ke, kr, kd]), 'Used book values.', 'The question asks for market values.'),
        err(wacc([value / 2, value / 2, debt], [ke, kr, kd]), 'Split the market value into two halves.', 'The ratio is that of the book values.'),
        err(wacc([vr, vc, debt], [ke, kr, kd]), 'Turned the ratio round.', 'The larger book value takes the larger share.'),
      ],
    };
  },
  check: (q) => {
    const [cap, res, debt] = rowsOf(q).map((r) => readNumber(r[1])) as [number, number, number];
    const [ke, kr, kd] = rowsOf(q).map((r) => readNumber(r[2])) as [number, number, number];
    const v = grab(q, /has ([\d,]+) equity/) * grab(q, /sell at ₹ (\d+) each/);
    return ((v * (cap * ke + res * kr)) / (cap + res) + debt * kd) / (v + debt);
  },
});

const wholeCase = figureTemplate({
  id: 'F17.average-from-prices-dividends-and-tax',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const shares = rng.step(100_000, 300_000, 50_000);
    const price = rng.pick([50, 60, 80, 100, 120, 150]);
    const yieldPct = rng.pick([5, 6, 7.5, 8, 10]);
    const next = (price * yieldPct) / 100;
    const growth = rng.int(4, 8);
    const tax = rng.pick([20, 25, 30, 40]);
    const [pref, deb] = [rng.pick([10, 11, 12]), rng.pick([9, 10, 11, 12])];
    const prefValue = rng.int(2, 6) * 500_000;
    const debt = rng.int(4, 12) * 500_000;
    const ke = growthCost(next, price, growth);
    if (!Number.isInteger(next) || ke > 17 || ke <= pref) return null;
    const amounts = [shares * price, prefValue, debt];
    const costs = [ke, pref, interestAfterTax(deb, tax)];
    const answer = wacc(amounts, costs);
    return {
      text: `${pickCompany(rng)} has ${many(shares)} equity shares of ₹ 10 and retained earnings in its books. A share sells at ${rupees(price)}. The next dividend will be ${rupees(next)} a share, growing at ${growth}% a year. The company also has ${pref}% preference shares of ${rupees(prefValue)} and ${deb}% debentures of ${rupees(debt)}, both selling at face value. It pays tax at ${tax}%. What is its weighted average cost of capital at market values?`,
      conventions: ['Use the dividend growth approach. Take preference shares and debentures as kept up for ever.', TWO_PLACES],
      hints: ['Find the cost of each source first, and its market value next.'],
      working: [
        { title: 'Costs', text: `Equity: ${rupees(next)} ÷ ${rupees(price)} + ${growth}% = ${pct(ke)}. Preference shares: ${pref}%. Debentures: ${deb}% × ${pct(100 - tax)} = ${pct(at(costs, 2))}` },
        { title: 'Market value of equity', text: `${many(shares)} × ${rupees(price)} = ${rupees(at(amounts, 0))}` },
        { title: 'Average', text: lastStep(amounts, costs) },
      ],
      explanation: `Equity is worth ${rupees(at(amounts, 0))}, which includes the claim on retained earnings. With ${pct(ke)}, ${pref}% and ${pct(at(costs, 2))} for the three sources, the average is ${pct(answer)}.`,
      answer,
      errors: [
        err(wacc(amounts, [ke, pref, deb]), 'Used the interest rate before tax.', 'Interest lowers the tax bill, so the company bears less than the rate it pays.', true),
        err(wacc([shares * 10, prefValue, debt], costs), 'Took equity at its face value.', 'The weights are to be market values.'),
        err(wacc(amounts, [yieldPct, pref, at(costs, 2)]), 'Left the growth out of the cost of equity.', 'Shareholders expect dividends to grow.'),
        err(wacc(amounts, [yieldPct * (1 + growth / 100) + growth, pref, at(costs, 2)]), 'Raised the next dividend by the growth once more.', 'The dividend given is that of next year already.'),
        err(mean(costs), 'Took the plain average of the three costs.', 'The sources differ in size.'),
      ],
    };
  },
  check: (q) => {
    const n = (re: RegExp) => grab(q, re);
    const e = n(/has ([\d,]+) equity/) * n(/sells at ₹ ([\d,]+)/);
    const [p, d] = [n(/shares of ₹ ([\d,]+) and \d/), n(/debentures of ₹ ([\d,]+), both/)];
    const ke = (n(/will be ₹ ([\d,]+) a share/) / n(/sells at ₹ ([\d,]+)/)) * 100 + n(/growing at (\d+)%/);
    return (e * ke + p * n(/has (\d+)% pref/) + (d * n(/and (\d+)% deb/) * (100 - n(/tax at (\d+)%/))) / 100) / (e + p + d);
  },
});

// ---------------------------------------------------------------- c1: working back from the average

const impliedEquity = figureTemplate({
  id: 'F17.cost-of-equity-behind-the-average',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const debtShare = rng.pick([20, 25, 30, 40, 50, 60]);
    const tax = rng.pick([20, 25, 30, 40]);
    const rate = rng.pick([8, 9, 10, 11, 12]);
    const kd = interestAfterTax(rate, tax);
    const ke = rng.step(13, 19, 0.5);
    const w = (debtShare * kd + (100 - debtShare) * ke) / 100;
    const shown = Math.round(w * 100) / 100;
    if (Math.abs(shown - w) > 1e-9) return null;
    return {
      text: `The weighted average cost of capital of ${pickCompany(rng)} is ${pct(w)}, after tax. Debt makes up ${debtShare}% of its funds and equity the rest. The debt was raised at par, carries ${rate}% interest, and the tax rate is ${tax}%. What is the cost of its equity?`,
      conventions: ['The weights are those used for the average.', TWO_PLACES],
      hints: ['How much of the average comes from debt?'],
      working: [
        { title: 'Cost of debt after tax', text: `${rate}% × ${pct(100 - tax)} = ${pct(kd)}` },
        { title: 'Part of the average from debt', text: `${debtShare}% × ${pct(kd)} = ${pct((debtShare * kd) / 100)}` },
        { title: 'Cost of equity', text: `(${pct(w)} − ${pct((debtShare * kd) / 100)}) ÷ ${100 - debtShare}% = ${pct(ke)}` },
      ],
      explanation: `Debt adds ${pct((debtShare * kd) / 100)} to the average. The other ${pct(w - (debtShare * kd) / 100)} comes from equity, which is ${100 - debtShare}% of the funds. So equity costs ${pct(ke)}.`,
      answer: ke,
      errors: [
        err((w - (debtShare * rate) / 100) / ((100 - debtShare) / 100), 'Used the interest rate before tax.', 'The average is after tax, so the cost of debt must be too.', true),
        err((w - ((100 - debtShare) * kd) / 100) / (debtShare / 100), 'Exchanged the shares of debt and equity.', `Debt is ${debtShare}% of the funds.`),
        err(w - (debtShare * kd) / 100, 'Stopped at the part that equity adds to the average.', `That part comes from ${100 - debtShare}% of the funds. Divide by this share.`),
        err(2 * w - kd, 'Took the average as if debt and equity were equal in size.', `Debt is ${debtShare}% of the funds.`),
      ],
    };
  },
  check: (q) => {
    const [w, d, rate, tax] = percents(q) as [number, number, number, number];
    return (100 * w - (d * rate * (100 - tax)) / 100) / (100 - d);
  },
});

const shareForTarget = figureTemplate({
  id: 'F17.share-of-debt-for-a-wanted-average',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const share = rng.pick([20, 24, 25, 30, 32, 35, 40, 45, 55, 60]);
    const tax = rng.pick([20, 25, 30, 40]);
    const rate = rng.pick([8, 9, 10, 11, 12]);
    const kd = interestAfterTax(rate, tax);
    const ke = rng.int(13, 18);
    const w = (share * kd + (100 - share) * ke) / 100;
    if (Math.abs(w * 100 - Math.round(w * 100)) > 1e-9) return null;
    return {
      text: `Equity of ${pickCompany(rng)} costs ${ke}%. It can borrow at ${rate}%, and it pays tax at ${tax}%. Assume that neither rate changes with the amount borrowed. What share of its funds should be debt to bring the weighted average cost of capital to ${pct(w)}?`,
      conventions: ['Debt and equity are the only sources. The average is after tax.', TWO_PLACES],
      hints: ['If the share of debt is d, then d × cost of debt + (1 − d) × cost of equity = the average.'],
      working: [
        { title: 'Cost of debt after tax', text: `${rate}% × ${pct(100 - tax)} = ${pct(kd)}` },
        { title: 'Share of debt', text: `(${ke}% − ${pct(w)}) ÷ (${ke}% − ${pct(kd)}) = ${pct(share)}` },
      ],
      explanation: `All equity would cost ${ke}%. Moving all the funds to debt would take ${pct(ke - kd)} off, and only ${pct(ke - w)} has to come off. So ${pct(share)} should be debt. In real life both costs would rise as debt grows.`,
      answer: share,
      errors: [
        err(100 - share, 'Gave the share of equity.', 'The question asks for debt.', true),
        err(((ke - w) / (ke - rate)) * 100, 'Used the interest rate before tax.', 'The average is after tax, so the cost of debt must be too.'),
        err(((ke - w) / ke) * 100, 'Set the fall against the cost of equity alone.', 'Debt still costs something, so more of it is needed.'),
        err(((ke - w) / kd) * 100, 'Set the fall against the cost of debt.', 'What each rupee moved to debt saves is the gap between the two costs.'),
      ],
    };
  },
  check: (q) => {
    const [ke, rate, tax, w] = percents(q) as [number, number, number, number];
    const kd = (rate * (100 - tax)) / 100;
    return (100 * (ke - w)) / (ke - kd);
  },
});

// ---------------------------------------------------------------- c5: marginal cost

const newMoney = figureTemplate({
  id: 'F17.cost-of-new-money-in-a-mix',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const total = rng.int(4, 20) * 5;
    const debtShare = rng.pick([20, 25, 30, 40]);
    const debt = (total * debtShare) / 100;
    const equity = total - debt;
    const kept = Math.round(equity * rng.pick([0.4, 0.5, 0.6, 0.7]));
    const kd = rng.pick([6, 6.5, 7, 7.5, 8, 9]);
    const kr = rng.int(13, 16);
    const kn = kr + rng.pick([1, 1.5, 2, 3]);
    if (!Number.isInteger(debt) || kept >= equity) return null;
    const answer = wacc([debt, kept, equity - kept], [kd, kr, kn]);
    const left = total - kept;
    const crore = (x: number) => `₹ ${x} crore`;
    return {
      text: `${pickCompany(rng)} will raise ${crore(total)} for a new plant: ${debtShare}% by debt and the rest from equity. It expects to have ${crore(kept)} of retained earnings, and will issue new shares for what is still needed of the equity part. After tax, debt costs ${pct(kd)}, retained earnings ${pct(kr)} and new shares ${pct(kn)}. What is the weighted cost of the new money?`,
      conventions: [TWO_PLACES],
      hints: ['Retained earnings are a part of the equity, and not of the whole.'],
      working: [
        { title: 'Amounts', text: `Debt ${crore(debt)}, retained earnings ${crore(kept)}, new shares ${crore(equity - kept)}` },
        { title: 'Yearly cost', text: `${debt} × ${pct(kd)} + ${kept} × ${pct(kr)} + ${equity - kept} × ${pct(kn)} = ₹ ${toDecimals((answer * total) / 100, 3).replace(/0+$/, '').replace(/\.$/, '')} crore` },
        { title: 'Weighted cost', text: `÷ ${crore(total)} = ${pct(answer)}` },
      ],
      explanation: `The equity part is ${crore(equity)}. Kept profit gives ${crore(kept)} of it, and new shares the other ${crore(equity - kept)}. The new money costs ${pct(answer)}.`,
      answer,
      errors: [
        err(wacc([debt, equity], [kd, kr]), 'Took the whole equity part at the cost of retained earnings.', `Retained earnings give only ${crore(kept)}. The rest has to come from new shares, which cost more.`, true),
        err(wacc([debt, equity], [kd, kn]), 'Took the whole equity part at the cost of new shares.', `${crore(kept)} comes from retained earnings, at a lower cost.`),
        err(wacc([kept, (left * debtShare) / 100, (left * (100 - debtShare)) / 100], [kr, kd, kn]), 'Took retained earnings off the whole sum, and split only what was left.', 'Retained earnings are a part of the equity. Debt is a fixed share of the whole sum.'),
        err(mean([kd, kr, kn]), 'Took the plain average of the three costs.', 'The three sources differ in size.'),
        err(wacc([equity, debt], [kd, kr]), 'Turned the mix round, and used one cost for equity.', `Debt is ${debtShare}% of the money, and equity ${100 - debtShare}%.`),
      ],
    };
  },
  check: (q) => {
    const [t, k] = [grab(q, /raise ₹ (\d+) crore/), grab(q, /have ₹ (\d+) crore/)];
    const [d, kd, kr, kn] = percents(q) as [number, number, number, number];
    return kn + ((t * d) / 100 / t) * (kd - kn) + (k / t) * (kr - kn);
  },
});

const costOfLastRupee = figureTemplate({
  id: 'F17.marginal-cost-of-the-last-rupee',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const debtShare = rng.pick([40, 50, 60]);
    const equityShare = 100 - debtShare;
    const breakDebt = rng.int(3, 9) * 1_000_000;
    const breakEquity = rng.int(3, 9) * 1_000_000;
    if (breakDebt === breakEquity) return null;
    const [loan, kept] = [(breakDebt * debtShare) / 100, (breakEquity * equityShare) / 100];
    const [lo, hi] = [Math.min(breakDebt, breakEquity), Math.max(breakDebt, breakEquity)];
    if (hi - lo < 2_000_000) return null;
    const between = rng.bool(0.6);
    const total = between ? (lo + hi) / 2 : hi + rng.int(1, 3) * 1_000_000;
    const [d1, e1] = [rng.pick([6, 7, 7.5, 8]), rng.int(13, 16)];
    const [d2, e2] = [d1 + rng.pick([1, 1.5, 2]), e1 + rng.pick([1, 2, 3])];
    const mix = (d: number, e: number) => (debtShare * d + equityShare * e) / 100;
    const [d, e] = [total > breakDebt ? d2 : d1, total > breakEquity ? e2 : e1];
    const answer = mix(d, e);
    const firstPart = mix(d1, e1);
    const middle = mix(breakDebt < breakEquity ? d2 : d1, breakEquity < breakDebt ? e2 : e1);
    const average = between ? (lo * firstPart + (total - lo) * middle) / total : (lo * firstPart + (hi - lo) * middle + (total - hi) * mix(d2, e2)) / total;
    return {
      text: `${pickCompany(rng)} raises all new money as ${debtShare}% debt and ${equityShare}% equity. The table shows what each source costs after tax. If it raises ${rupees(total)} in all, what does the last rupee cost?`,
      tables: [
        {
          head: ['Source', 'First part', 'Cost', 'Cost beyond that'],
          rows: [
            ['Debt', `Up to ${rupees(loan)}`, pct(d1), pct(d2)],
            ['Equity', `Up to ${rupees(kept)}, from retained earnings`, pct(e1), pct(e2)],
          ],
        },
      ],
      conventions: ['Every rupee raised is made up of debt and equity in the fixed mix.', TWO_PLACES],
      hints: ['How much can be raised in all before each cheaper part is used up?'],
      working: [
        { title: 'Break points', text: `Debt: ${rupees(loan)} ÷ ${debtShare}% = ${rupees(breakDebt)}. Equity: ${rupees(kept)} ÷ ${equityShare}% = ${rupees(breakEquity)}` },
        { title: `At ${rupees(total)}`, text: `Debt costs ${pct(d)} and equity ${pct(e)}` },
        { title: 'Marginal cost', text: `${debtShare}% × ${pct(d)} + ${equityShare}% × ${pct(e)} = ${pct(answer)}` },
      ],
      explanation: `${between ? `At ${rupees(total)}, only the cheaper ${breakDebt < breakEquity ? 'debt' : 'equity'} has been used up.` : 'Both cheaper parts have been used up.'} The last rupee costs ${pct(answer)}.`,
      answer,
      errors: [
        err(between ? mix(d2, e2) : average, between ? 'Took both sources at their higher cost.' : 'Averaged the cost over the whole sum.', between ? `The cheaper ${breakDebt < breakEquity ? 'equity' : 'debt'} lasts until ${rupees(hi)} has been raised.` : 'The question asks for the last rupee, and not for the average of all.', true),
        err(firstPart, 'Took both sources at their first cost.', `The first of them runs out when ${rupees(lo)} has been raised.`),
        err(average, 'Averaged the cost over the whole sum.', 'The question asks for the last rupee, and not for the average of all.'),
        err(middle, 'Took only one of the sources at its higher cost.', `Both break points lie below ${rupees(total)}.`),
        err(mix(breakDebt < breakEquity ? d1 : d2, breakEquity < breakDebt ? e1 : e2), 'Raised the cost of the wrong source.', 'Compare the two break points. The lower one belongs to the source that runs out first.'),
        err((d + e) / 2, 'Averaged the two costs without the mix.', `New money is ${debtShare}% debt and ${equityShare}% equity.`),
      ].filter((x) => Math.abs(x.value - answer) > 0.02),
    };
  },
  check: (q) => {
    const [wd, we] = percents(q) as [number, number];
    const t = grab(q, /raises ₹ ([\d,]+) in all/);
    const [d, e] = rowsOf(q) as [string[], string[]];
    const cost = (r: string[], w: number) => readNumber((t * w) / 100 > readNumber(r[1]) ? r[3] : r[2]);
    return (wd * cost(d, wd) + we * cost(e, we)) / 100;
  },
});

// ---------------------------------------------------------------- c6: break points

const oneBreak = figureTemplate({
  id: 'F17.break-point-of-retained-earnings',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const equityShare = rng.pick([40, 55, 60, 65, 70, 75, 80]);
    const answer = rng.int(8, 40) * 500_000;
    const kept = (answer * equityShare) / 100;
    if (!Number.isInteger(kept)) return null;
    return {
      text: `${pickCompany(rng)} raises new money as ${100 - equityShare}% debt and ${equityShare}% equity, and keeps to this mix. It will have ${rupees(kept)} of retained earnings this year. How much can it raise in all before it has to issue new shares?`,
      conventions: ['Retained earnings are used for the equity part before any new shares.'],
      hints: [`The retained earnings are ${equityShare}% of the sum you want.`],
      working: [{ title: 'Break point', text: `${rupees(kept)} ÷ ${equityShare}% = ${rupees(answer)}` }],
      explanation: `At ${rupees(answer)}, the equity part of ${equityShare}% is just ${rupees(kept)}. Beyond it, equity must come from new shares, and the marginal cost rises.`,
      answer,
      errors: [
        err(kept, 'Took the retained earnings as the whole sum.', `They cover only the equity part. Debt comes with them, at ${100 - equityShare}%.`, true),
        err((kept * 100) / (100 - equityShare), 'Divided by the share of debt.', 'Retained earnings are equity.'),
        err((kept * equityShare) / 100, 'Multiplied by the share of equity.', 'The sum raised must be larger than its equity part.'),
        err(kept + (kept * (100 - equityShare)) / 100, `Added ${100 - equityShare}% of the retained earnings for debt.`, `Debt is ${100 - equityShare}% of the whole sum, and not of the equity part.`),
        err(2 * kept, 'Added as much debt as equity.', `The mix is ${100 - equityShare}% and ${equityShare}%.`),
      ],
    };
  },
  check: (q) => (grab(q, /have ₹ ([\d,]+)/) * 100) / (percents(q)[1] as number),
});

const firstRise = figureTemplate({
  id: 'F17.where-the-marginal-cost-first-rises',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [e, p, d] = rng.pick([[50, 10, 40], [60, 10, 30], [40, 20, 40], [45, 15, 40], [55, 20, 25]] as const);
    const breaks = [rng.int(6, 24) * 500_000, rng.int(6, 24) * 500_000] as [number, number];
    const [kept, loan] = [breakPart(breaks[0], e), breakPart(breaks[1], d)];
    const answer = Math.min(...breaks);
    if (Math.max(...breaks) < 1.15 * answer || kept === loan) return null;
    return {
      text: `${pickCompany(rng)} keeps a mix of ${e}% equity, ${p}% preference shares and ${d}% debt for all new money. It has ${rupees(kept)} of retained earnings. After that, it must issue new shares, which cost more. A bank will lend ${rupees(loan)} at 9%, and anything above that at 10.5%. Preference shares cost the same for any amount. At what total of new money does the marginal cost of capital first rise?`,
      conventions: ['Every rupee raised keeps to the mix.'],
      hints: ['There are two break points. Work out both in terms of the total raised.'],
      working: [
        { title: 'Retained earnings run out at', text: `${rupees(kept)} ÷ ${e}% = ${rupees(breaks[0])}` },
        { title: 'The cheaper loan runs out at', text: `${rupees(loan)} ÷ ${d}% = ${rupees(breaks[1])}` },
        { title: 'First rise', text: `The lower of the two: ${rupees(answer)}` },
      ],
      explanation: `The ${breaks[0] < breaks[1] ? 'retained earnings run' : 'cheaper loan runs'} out first, when ${rupees(answer)} has been raised in all.`,
      answer,
      errors: [
        err(Math.max(...breaks), 'Gave the second break point.', 'The cost has risen once already before that point.', true),
        err(breaks[0] < breaks[1] ? kept : loan, 'Did not turn the amount of one source into a total.', 'The other sources are raised along with it.'),
        err(breaks[0] < breaks[1] ? loan : kept, 'Took the amount of the other source as the total.', 'It has to be divided by its share of the mix.'),
        err(kept + loan, 'Added the two cheaper amounts.', 'They do not run out together, and preference shares are raised as well.'),
        err((kept * 100) / d, 'Divided the retained earnings by the share of debt.', `Retained earnings are equity, which is ${e}% of the mix.`),
      ],
    };
  },
  check: (q) => {
    const [e, , d] = percents(q) as [number, number, number];
    return Math.min((grab(q, /has ₹ ([\d,]+)/) / e) * 100, (grab(q, /lend ₹ ([\d,]+)/) / d) * 100);
  },
});
function breakPart(total: number, share: number): number {
  const part = (total * share) / 100;
  if (Math.abs(breakPoint(part, share) - total) > 1e-6) throw new RangeError('break point');
  return part;
}

const LETTERS = ['P', 'Q', 'R', 'S'] as const;
/** 'P and R', 'P, R and S', 'P only' */
const named = (xs: readonly string[]) => {
  const s = [...xs].sort();
  return s.length === 1 ? `${s[0]} only` : `${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}`;
};
const projects = computedTextTemplate({
  id: 'F17.projects-against-a-rising-cost',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const letters = rng.shuffle(LETTERS);
    const start = rng.pick([16, 17, 18]);
    const irr = [start, start - rng.pick([1.5, 2]), 0, 0];
    irr[2] = at(irr, 1) - rng.pick([1, 1.5, 2]);
    irr[3] = at(irr, 2) - rng.pick([1, 1.5, 2]);
    const outlay = letters.map(() => rng.int(4, 12) * 500_000);
    const k = rng.int(1, 3);
    const low = at(irr, 3) + rng.pick([-0.5, 0.5, 1]);
    const high = low + rng.pick([1, 1.5, 2]);
    const costOf = (i: number) => (i < k ? low : high);
    const right = [0, 1, 2, 3].filter((i) => at(irr, i) > costOf(i)).length;
    if ([0, 1, 2, 3].some((i) => at(irr, i) === low || at(irr, i) === high) || right === 0 || new Set(outlay).size < 4) return null;
    const limit = sum(outlay.slice(0, k));
    const set = (count: number) => named(letters.slice(0, count));
    const naive = irr.filter((x) => x > low).length;
    const wrongs = [1, 2, 3, 4].filter((c) => c !== right);
    const near = naive !== right ? naive : right === 1 ? 2 : right === 4 ? 3 : right + rng.pick([-1, 1]);
    const slip = (c: number) => {
      const i = c > right ? c - 1 : right - 1;
      const cost = costOf(i);
      return c > right
        ? err(set(c), `Accepted ${letters[i]} as well.`, `The money for ${letters[i]} costs ${pct(cost)}, and it earns only ${pct(at(irr, i))}.`, c === near ? true : undefined)
        : err(set(c), `Left out ${letters[i]}.`, `The money for ${letters[i]} costs ${pct(cost)}, and it earns ${pct(at(irr, i))}.`, c === near ? true : undefined);
    };
    const order = rng.shuffle([0, 1, 2, 3]);
    return {
      text: `${pickCompany(rng)} has four separate projects, all of the usual risk. New money costs it ${pct(low)} up to ${rupees(limit)} in all, and ${pct(high)} for every rupee beyond that. Which projects should it accept?`,
      tables: [{ head: ['Project', 'Outlay', 'Internal rate of return'], rows: order.map((i) => [letters[i] as string, rupees(at(outlay, i)), pct(at(irr, i))]) }],
      conventions: ['Take the projects in order of return, the highest first. A project is accepted whole or not at all.'],
      hints: ['Add up the outlays from the best project down. What does the money for each one cost?'],
      working: [0, 1, 2, 3].map((i) => ({ title: `${letters[i]}: ${pct(at(irr, i))}`, text: `Total raised with it: ${rupees(sum(outlay.slice(0, i + 1)))}. Its money costs ${pct(costOf(i))}. ${at(irr, i) > costOf(i) ? 'Accept.' : 'Reject.'}` })),
      explanation: `Money at ${pct(low)} is enough for ${set(k)}. Anything more costs ${pct(high)}. ${right === 1 ? `Only ${letters[0]} earns more than its money costs.` : `The projects that earn more than their money costs are ${set(right)}.`}`,
      correct: set(right),
      errors: wrongs.map(slip),
    };
  },
  check: (q) => {
    const [low, high] = percents(q) as [number, number];
    const limit = grab(q, /up to ₹ ([\d,]+)/);
    const sorted = rowsOf(q).map((r) => ({ name: r[0] as string, out: readNumber(r[1]), irr: readNumber(r[2]) })).sort((a, b) => b.irr - a.irr);
    let raised = 0;
    const yes: string[] = [];
    for (const p of sorted) {
      raised += p.out;
      if (p.irr > (raised <= limit ? low : high)) yes.push(p.name);
    }
    return named(yes);
  },
});

// ---------------------------------------------------------------- c7: the average after a change

const revised = figureTemplate({
  id: 'F17.average-after-a-new-loan',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const shares = rng.step(40_000, 100_000, 10_000);
    const [before, after] = rng.pick([[120, 100], [125, 110], [100, 80], [110, 90], [150, 125], [90, 80], [160, 150]] as const);
    const nextOld = rng.int(6, 12);
    const next = nextOld + rng.pick([1, 2, 3]);
    const growth = rng.pick([5, 6, 7]);
    const tax = pickTax(rng);
    const [r1, r2] = rng.pick([[9, 10], [9, 11], [10, 12], [10, 11], [11, 12]] as const);
    const [debt, loan] = [rng.int(4, 9) * 500_000, rng.int(3, 8) * 500_000];
    const [ke, keOld] = [growthCost(next, after, growth), growthCost(nextOld, before, growth)];
    if (debt === loan || ke > 21 || ke - keOld < 1) return null;
    const [k1, k2] = [interestAfterTax(r1, tax), interestAfterTax(r2, tax)];
    const amounts = [shares * after, debt, loan];
    const answer = wacc(amounts, [ke, k1, k2]);
    return {
      text: `${pickCompany(rng)} has ${many(shares)} equity shares and ${r1}% debentures of ${rupees(debt)}. It now takes a further loan of ${rupees(loan)} at ${r2}%. Because of the added risk, the share price falls from ${rupees(before)} to ${rupees(after)}. The next dividend is raised from ${rupees(nextOld)} to ${rupees(next)} a share, and will grow at ${growth}% a year. The tax rate is ${tax}%. What is the new weighted average cost of capital?`,
      conventions: ['Use the dividend growth approach, and market values as weights. Debentures and loan are worth their face value.', TWO_PLACES],
      hints: ['Work with the position after the loan: new price, new dividend, and three sources.'],
      working: [
        { title: 'Cost of equity', text: `${rupees(next)} ÷ ${rupees(after)} + ${growth}% = ${pct(ke)}` },
        { title: 'Cost of debt after tax', text: `Debentures ${pct(k1)}, loan ${pct(k2)}` },
        { title: 'Average', text: lastStep(amounts, [ke, k1, k2]) },
      ],
      explanation: `Shareholders now ask ${pct(ke)}, against ${pct(keOld)} before. The company also has more debt, at a low cost after tax. The new average is ${pct(answer)}.`,
      answer,
      errors: [
        err(wacc([shares * before, debt, loan], [keOld, k1, k2]), 'Kept the old price and the old dividend.', 'The loan has made the shares riskier, and the market has answered.', true),
        err(wacc(amounts, [ke, r1, r2]), 'Used the interest rates before tax.', 'Interest lowers the tax bill.'),
        err(wacc([shares * after, debt], [ke, k1]), 'Left out the new loan.', 'The loan is a source of funds now.'),
        err(wacc(amounts, [growthCost(next, before, growth), k1, k2]), 'Used the old price for the cost of equity.', `The share now sells at ${rupees(after)}.`),
        err(mean([ke, k1, k2]), 'Took the plain average of the costs.', 'The three sources differ in size.'),
      ],
    };
  },
  check: (q) => {
    const n = (re: RegExp) => grab(q, re);
    const [r1, r2, g, tax] = percents(q) as [number, number, number, number];
    const p = n(/₹ [\d,]+ to ₹ ([\d,]+)\. The next/);
    const e = n(/has ([\d,]+) equity/) * p;
    const [d, l] = [n(/debentures of ₹ ([\d,]+)/), n(/loan of ₹ ([\d,]+)/)];
    return (e * ((100 * n(/to ₹ ([\d,]+) a share/)) / p + g) + ((d * r1 + l * r2) * (100 - tax)) / 100) / (e + d + l);
  },
});

export const figureTemplates: Template[] = [...[atBook, atMarket, oneBreak, taxFirst, splitEquity, impliedEquity, shareForTarget, newMoney, wholeCase, costOfLastRupee, firstRise, revised, projects].map((t) => twoMarks(t))];

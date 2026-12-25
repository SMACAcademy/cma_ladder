/**
 * F30 figure templates: degrees of operating, financial and combined leverage, the financial break-even, earnings per
 * share under different plans, the point of indifference between them, and the price of a share.
 */
import { toDecimals } from '@/engine/math/round';
import { earningsPerShare, financialBreakEven, financialLeverage, grossedUp, indifferenceEbit, operatingLeverage } from '@/engine/finance/capital';
import type { Rng } from '../rng';
import type { Template } from '../api';
import {
  INDEX, RUPEES, TWO_PLACES, computedTextTemplate, err, figureTemplate, grab, many, paise, pct, percents, pickCompany, pickTax, rupees, signedErrors, twoMarks, val,
  type OptionFormat,
} from './F16.shared';

const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };
const PAISE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2).replace(/^\d+/, (d) => many(Number(d)))}`, roundingNote: 'Amounts in the options are rounded to the nearest paisa.' };
/** True for an amount that ends in half a paisa, which two ways of working may round differently. */
const half = (n: number) => Math.abs(((n * 100) % 1) - 0.5) < 1e-4;
const x2 = (n: number) => toDecimals(n, 2);
const NAMES = { ebit: 'Profit before interest and tax' } as const;
const EBIT_NOTE = 'EBIT stands for profit before interest and tax.';
const taxed = (n: number, tax: number) => (n * (100 - tax)) / 100;
const lakhs = (rng: Rng, lo: number, hi: number, by = 0.5) => Math.round(rng.step(lo, hi, by) * 100_000);
/** Fixed operating cost that leaves an EBIT which is a clear part of the contribution. */
const clear = (contribution: number, fixed: number, lo = 0.2, hi = 0.8) => fixed > 0 && fixed / contribution >= lo && fixed / contribution <= hi;

// ---------------------------------------------------------------- c1: from sales to earnings per share

const eps = figureTemplate({
  id: 'F30.earnings-per-share-from-operating-profit',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const ebit = lakhs(rng, 12, 40, 2);
    const [debt, rate] = [lakhs(rng, 20, 60, 5), rng.int(8, 12)];
    const pref = lakhs(rng, 1, 3, 0.5);
    const tax = pickTax(rng);
    const shares = rng.step(100_000, 300_000, 25_000);
    const interest = (debt * rate) / 100;
    const answer = earningsPerShare(ebit, { interest, preference: pref, shares }, tax);
    if (answer < 2 || half(answer)) return null;
    const ebt = ebit - interest;
    return {
      text: `${pickCompany(rng)} expects a profit before interest and tax of ${rupees(ebit)}. It has ${rate}% debentures of ${rupees(debt)}, a preference dividend of ${rupees(pref)} to pay, and ${many(shares)} equity shares. The tax rate is ${tax}%. What are its earnings per equity share?`,
      conventions: ['Interest is allowed for tax, and the preference dividend is not.', TWO_PLACES],
      hints: ['Work down in order: interest, tax, preference dividend, shares.'],
      working: [
        { title: 'Profit before tax', text: `${rupees(ebit)} − ${rupees(interest)} = ${rupees(ebt)}` },
        { title: 'Profit after tax', text: `${rupees(ebt)} × ${100 - tax}% = ${rupees(taxed(ebt, tax))}` },
        { title: 'For equity shares', text: `${rupees(taxed(ebt, tax))} − ${rupees(pref)} = ${rupees(taxed(ebt, tax) - pref)}` },
        { title: 'Per share', text: `÷ ${many(shares)} = ₹ ${x2(answer)}` },
      ],
      explanation: `After interest, tax and the preference dividend, ${rupees(taxed(ebt, tax) - pref)} is left. That is ₹ ${x2(answer)} for each equity share.`,
      answer,
      errors: [
        err(taxed(ebt - pref, tax) / shares, 'Took off the preference dividend before tax.', 'This dividend is paid out of profit after tax, and saves no tax.', true),
        err((taxed(ebit, tax) - interest - pref) / shares, 'Worked out tax before taking off the interest.', 'Interest is an expense for tax, so it comes off first.'),
        err(taxed(ebt, tax) / shares, 'Left out the preference dividend.', 'Preference shareholders are paid before equity shareholders.'),
        err((taxed(ebt, tax) - 2 * pref) / shares, 'Took off the preference dividend twice.', 'It is paid once a year.'),
      ],
    };
  },
  check: (q) => {
    const [rate, tax] = percents(q) as [number, number];
    const interest = (grab(q, /debentures of ₹ ([\d,]+)/) * rate) / 100;
    return (((grab(q, /tax of ₹ ([\d,]+)/) - interest) * (100 - tax)) / 100 - grab(q, /dividend of ₹ ([\d,]+)/)) / grab(q, /and ([\d,]+) equity/);
  },
});

const newSales = figureTemplate({
  id: 'F30.earnings-per-share-after-a-change-in-sales',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const sales = lakhs(rng, 40, 120, 10);
    const v = rng.pick([50, 55, 60, 65, 70]);
    const variable = (sales * v) / 100;
    const contribution = sales - variable;
    const fixed = Math.round((contribution * rng.pick([0.3, 0.35, 0.4, 0.45, 0.5])) / 50_000) * 50_000;
    const interest = rng.step(2, 6, 0.5) * 100_000;
    const change = rng.pick([-20, -15, -10, 10, 15, 20, 25]);
    const tax = pickTax(rng);
    const shares = rng.step(50_000, 200_000, 25_000);
    const of = (c: number, f = fixed, i = interest) => taxed(c - f - i, tax) / shares;
    const k = 1 + change / 100;
    const answer = of(contribution * k);
    if (answer < 1 || of(contribution) < 2 || half(answer)) return null;
    const word = change > 0 ? 'rise' : 'fall';
    return {
      text: `The figures of ${pickCompany(rng)} for this year are given. It has ${many(shares)} equity shares and pays tax at ${tax}%. Next year the number of units sold will ${word} by ${Math.abs(change)}%. Selling price, variable cost of a unit, fixed cost and interest will not change. What will its earnings per share be?`,
      tables: [{ head: ['This year', 'Amount'], rows: [['Sales', rupees(sales)], ['Variable cost', rupees(variable)], ['Fixed operating cost', rupees(fixed)], ['Interest', rupees(interest)]] }],
      conventions: [TWO_PLACES],
      hints: ['Which of the four lines move with the number of units?'],
      working: [
        { title: 'New contribution', text: `${rupees(contribution)} × ${pct(100 + change)} = ${rupees(contribution * k)}` },
        { title: 'Profit before tax', text: `${rupees(contribution * k)} − ${rupees(fixed)} − ${rupees(interest)} = ${rupees(contribution * k - fixed - interest)}` },
        { title: 'After tax, per share', text: `× ${100 - tax}% ÷ ${many(shares)} = ₹ ${x2(answer)}` },
      ],
      explanation: `Earnings per share go from ₹ ${x2(of(contribution))} to ₹ ${x2(answer)}. That is a ${word} of ${pct(Math.abs((answer / of(contribution) - 1) * 100), 1)}, against ${Math.abs(change)}% in sales, because fixed cost and interest stay where they are.`,
      answer,
      errors: [
        err(of(contribution) * k, `Let earnings ${word} by the same percentage as sales.`, 'Fixed cost and interest do not move with sales, so earnings move by more.', true),
        err(of(contribution * k, fixed * k), 'Changed the fixed operating cost with sales.', 'It is the same for the year at any number of units.'),
        err(of(contribution), 'Gave the earnings of this year.', 'More or fewer units change the contribution.'),
        err(((contribution * k - fixed - interest) / shares), 'Left out the tax.', 'Earnings per share are worked on profit after tax.'),
        err(taxed(contribution * k - fixed, tax) / shares, 'Left out the interest.', 'Lenders are paid before anything is left for shareholders.'),
      ],
    };
  },
  check: (q) => {
    const [tax, change] = percents(q) as [number, number];
    const k = /will rise/.test(q.prompt.text) ? 1 + change / 100 : 1 - change / 100;
    return (((val(q, 'Sales') - val(q, 'Variable cost')) * k - val(q, 'Fixed operating cost') - val(q, 'Interest')) * (1 - tax / 100)) / grab(q, /has ([\d,]+) equity/);
  },
});

// ---------------------------------------------------------------- c2: operating leverage

const dol = figureTemplate({
  id: 'F30.degree-of-operating-leverage',
  conceptId: 'c2',
  difficulty: 'easy',
  format: INDEX,
  build(rng) {
    const sales = lakhs(rng, 30, 120, 5);
    const variable = Math.round((sales * rng.pick([40, 45, 50, 55, 60, 65])) / 100);
    const contribution = sales - variable;
    const fixed = Math.round((contribution * rng.pick([25, 30, 40, 50, 60, 65, 70])) / 100);
    const ebit = contribution - fixed;
    const interest = Math.round((ebit * rng.pick([10, 15, 20, 25, 30])) / 100);
    const answer = operatingLeverage(contribution, fixed);
    return {
      text: `What is the degree of operating leverage of ${pickCompany(rng)} at the sales shown?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [['Sales', rupees(sales)], ['Variable cost', rupees(variable)], ['Fixed operating cost', rupees(fixed)], ['Interest', rupees(interest)]] }],
      conventions: [TWO_PLACES],
      hints: ['Which two profit figures stand above and below the fixed operating cost?'],
      working: [
        { title: 'Contribution', text: `${rupees(sales)} − ${rupees(variable)} = ${rupees(contribution)}` },
        { title: 'Profit before interest and tax', text: `${rupees(contribution)} − ${rupees(fixed)} = ${rupees(ebit)}` },
        { title: 'Degree', text: `${rupees(contribution)} ÷ ${rupees(ebit)} = ${x2(answer)}` },
      ],
      explanation: `At this level, a change of 1% in sales changes the operating profit by ${pct(answer)}. Interest plays no part in operating leverage.`,
      answer,
      errors: [
        err(contribution / (ebit - interest), 'Took off the interest as well.', 'That gives the combined leverage. Interest is a cost of finance, and not of operations.', true),
        err(fixed / ebit, 'Set the fixed cost against the operating profit.', 'The figure on top is the contribution.'),
        err(sales / ebit, 'Set sales against the operating profit.', 'Variable cost moves with sales, so start from the contribution.'),
        err(contribution / fixed, 'Set the contribution against the fixed cost.', 'The figure below is the operating profit.'),
        err(ebit / contribution, 'Turned the ratio upside down.', 'Contribution goes on top.'),
      ],
    };
  },
  check: (q) => {
    const c = val(q, 'Sales') - val(q, 'Variable cost');
    return c / (c - val(q, 'Fixed operating cost'));
  },
});

const breakEvenSales = figureTemplate({
  id: 'F30.break-even-sales-from-operating-leverage',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sales = lakhs(rng, 20, 160, 4);
    const d = rng.pick([1.25, 1.6, 2.5, 3.2, 4, 5]);
    const safety = sales / d;
    return {
      text: `At sales of ${rupees(sales)}, the degree of operating leverage of ${pickCompany(rng)} is ${d}. What are its break-even sales?`,
      conventions: ['Price, variable cost of a unit and fixed cost are the same at every level.'],
      hints: ['Profit falls by the degree × the fall in sales. By how much must sales fall for profit to drop by 100%?'],
      working: [
        { title: 'Fall in sales that wipes out the profit', text: `100% ÷ ${d} = ${pct(100 / d)}. This is the margin of safety.` },
        { title: 'Break-even sales', text: `${rupees(sales)} × ${pct(100 - 100 / d)} = ${rupees(sales - safety)}` },
      ],
      explanation: `Sales can fall by ${pct(100 / d)} before the operating profit is gone. So the company breaks even at ${rupees(sales - safety)}. The higher the degree, the smaller the margin of safety.`,
      answer: sales - safety,
      errors: [
        err(safety, 'Gave the margin of safety.', 'That is how far sales can fall. Break-even sales are what remains.', true),
        err(sales * (1 - d / 100), 'Took the degree as a percentage of sales.', 'The degree is a multiple. The margin of safety is 100% ÷ degree.'),
        err(sales + safety, 'Added the margin of safety to sales.', 'The company makes a profit now, so it breaks even at lower sales.'),
        err(sales / (d - 1), 'Divided sales by the degree less one.', 'Divide by the degree to get the margin of safety.'),
      ],
    };
  },
  check: (q) => {
    const s = grab(q, /sales of ₹ ([\d,]+)/);
    return s - s / grab(q, /is (\d+(?:\.\d+)?)\. What/);
  },
});

// ---------------------------------------------------------------- c3: financial leverage

const dfl = figureTemplate({
  id: 'F30.degree-of-financial-leverage',
  conceptId: 'c3',
  difficulty: 'easy',
  format: INDEX,
  build(rng) {
    const ebit = lakhs(rng, 8, 40, 1);
    const [debt, rate] = [lakhs(rng, 20, 160, 10), rng.int(8, 13)];
    const interest = (debt * rate) / 100;
    if (!clear(ebit, interest, 0.15, 0.7)) return null;
    const tax = pickTax(rng);
    const ebt = ebit - interest;
    const answer = financialLeverage(ebit, interest);
    return {
      text: `${pickCompany(rng)} has a profit before interest and tax of ${rupees(ebit)}. Its only debt is a loan of ${rupees(debt)} at ${rate}%, and it has no preference shares. Tax is ${tax}%. What is its degree of financial leverage?`,
      conventions: [TWO_PLACES],
      hints: ['Compare the profit before and after interest.'],
      working: [
        { title: 'Interest', text: `${rupees(debt)} × ${rate}% = ${rupees(interest)}` },
        { title: 'Profit before tax', text: `${rupees(ebit)} − ${rupees(interest)} = ${rupees(ebt)}` },
        { title: 'Degree', text: `${rupees(ebit)} ÷ ${rupees(ebt)} = ${x2(answer)}` },
      ],
      explanation: `A change of 1% in operating profit changes the earnings per share by ${pct(answer)}. Tax takes the same share of every rupee, so without preference shares it does not affect the degree.`,
      answer,
      errors: [
        err(ebit / taxed(ebt, tax), 'Set the operating profit against the profit after tax.', 'Both figures must be before tax.', true),
        err(ebit / interest, 'Set the operating profit against the interest.', 'That is the interest cover.'),
        err(interest / ebt, 'Set the interest against the profit before tax.', 'The figure on top is the operating profit.'),
        err(ebt / ebit, 'Turned the ratio upside down.', 'The profit before interest goes on top.'),
        err((ebit + interest) / ebit, 'Added the interest to the operating profit.', 'Interest is taken off, and the result goes below the line.'),
      ],
    };
  },
  check: (q) => {
    const e = grab(q, /tax of ₹ ([\d,]+)/);
    return e / (e - (grab(q, /loan of ₹ ([\d,]+)/) * (percents(q)[0] as number)) / 100);
  },
});

const dflPref = figureTemplate({
  id: 'F30.financial-leverage-with-preference-shares',
  conceptId: 'c3',
  difficulty: 'medium',
  format: INDEX,
  build(rng) {
    const ebit = lakhs(rng, 15, 50, 1);
    const interest = lakhs(rng, 2, 10, 0.5);
    const pref = lakhs(rng, 1.5, 6, 0.5);
    const tax = rng.pick([20, 25, 30, 40]);
    const need = financialBreakEven(interest, pref, tax);
    if (!clear(ebit, need, 0.25, 0.7)) return null;
    const answer = financialLeverage(ebit, interest, pref, tax);
    return {
      text: `${pickCompany(rng)} has a profit before interest and tax of ${rupees(ebit)}. Interest is ${rupees(interest)}, the preference dividend is ${rupees(pref)}, and the tax rate is ${tax}%. What is its degree of financial leverage?`,
      conventions: ['Count the preference dividend as a fixed charge on profit, on the same before-tax footing as interest.', TWO_PLACES],
      hints: ['How much profit before tax does it take to pay ₹ 1 of preference dividend?'],
      working: [
        { title: 'Preference dividend before tax', text: `${rupees(pref)} ÷ ${100 - tax}% = ${rupees(grossedUp(pref, tax))}` },
        { title: 'Profit left for equity, before tax', text: `${rupees(ebit)} − ${rupees(interest)} − ${rupees(grossedUp(pref, tax))} = ${rupees(ebit - need)}` },
        { title: 'Degree', text: `${rupees(ebit)} ÷ ${rupees(ebit - need)} = ${x2(answer)}` },
      ],
      explanation: `The dividend is paid after tax, so ${rupees(pref)} of it uses up ${rupees(grossedUp(pref, tax))} of profit before tax. With this the degree is ${x2(answer)}.`,
      answer,
      errors: [
        err(ebit / (ebit - interest - pref), 'Took off the preference dividend as it stands.', 'It is paid out of taxed profit. Raise it to its before-tax amount first.', true),
        err(ebit / (ebit - interest), 'Left out the preference dividend.', 'It is a fixed charge that comes before the equity shares.'),
        err(ebit / (ebit - grossedUp(interest + pref, tax)), 'Raised the interest to a before-tax amount too.', 'Interest is paid before tax already.'),
        err(ebit / (taxed(ebit - interest, tax) - pref), 'Set the operating profit against earnings after tax.', 'Both figures must be on the same footing, before tax.'),
      ],
    };
  },
  check: (q) => {
    const [e, i, p] = [grab(q, /tax of ₹ ([\d,]+)/), grab(q, /Interest is ₹ ([\d,]+)/), grab(q, /dividend is ₹ ([\d,]+)/)];
    return e / (e - i - p / (1 - (percents(q)[0] as number) / 100));
  },
});

// ---------------------------------------------------------------- c4: combined leverage

const dcl = figureTemplate({
  id: 'F30.degree-of-combined-leverage',
  conceptId: 'c4',
  difficulty: 'medium',
  format: INDEX,
  build(rng) {
    const units = rng.step(10_000, 60_000, 5000);
    const price = rng.step(50, 200, 10);
    const cost = Math.round((price * rng.pick([0.4, 0.5, 0.6, 0.7])) / 5) * 5;
    const contribution = units * (price - cost);
    const fixed = Math.round((contribution * rng.pick([0.25, 0.3, 0.4, 0.5])) / 25_000) * 25_000;
    const interest = Math.round((contribution * rng.pick([0.1, 0.15, 0.2, 0.25])) / 25_000) * 25_000;
    const tax = pickTax(rng);
    const ebit = contribution - fixed;
    const ebt = ebit - interest;
    if (interest <= 0 || !clear(contribution, fixed) || ebt < 0.12 * contribution) return null;
    const [o, f] = [contribution / ebit, ebit / ebt];
    const answer = contribution / ebt;
    return {
      text: `${pickCompany(rng)} sells ${many(units)} units a year at ${rupees(price)} each. The variable cost of a unit is ${rupees(cost)}. Fixed operating cost is ${rupees(fixed)}, interest is ${rupees(interest)} and tax is ${tax}%. What is its degree of combined leverage?`,
      conventions: [TWO_PLACES],
      hints: ['Combined leverage takes in both kinds of fixed charge at once.'],
      working: [
        { title: 'Contribution', text: `${many(units)} × ${rupees(price - cost)} = ${rupees(contribution)}` },
        { title: 'Profit before tax', text: `${rupees(contribution)} − ${rupees(fixed)} − ${rupees(interest)} = ${rupees(ebt)}` },
        { title: 'Degree', text: `${rupees(contribution)} ÷ ${rupees(ebt)} = ${x2(answer)}` },
      ],
      explanation: `The degree is ${x2(answer)}. Operating leverage of ${x2(o)} times financial leverage of ${x2(f)} gives the same, but for rounding.`,
      answer,
      errors: [
        err(o + f, 'Added the two degrees.', 'The effects follow one upon the other, so the degrees are multiplied.', true),
        err(o, 'Stopped at operating leverage.', 'The interest has still to be brought in.'),
        err((units * price) / ebt, 'Started from sales.', 'Variable cost moves with sales. Start from the contribution.'),
        err(contribution / taxed(ebt, tax), 'Set the contribution against the profit after tax.', 'Both figures are taken before tax.'),
        err(ebit / ebt, 'Gave the financial leverage.', 'The fixed operating cost has still to be brought in.'),
      ],
    };
  },
  check: (q) => {
    const c = grab(q, /sells ([\d,]+) units/) * (grab(q, /at ₹ ([\d,]+) each/) - grab(q, /unit is ₹ ([\d,]+)/));
    return c / (c - grab(q, /operating cost is ₹ ([\d,]+)/) - grab(q, /interest is ₹ ([\d,]+)/));
  },
});

const DOLS = [1.2, 1.25, 1.4, 1.5, 1.6, 1.8, 2, 2.4, 2.5, 3] as const;
const epsMove = figureTemplate({
  id: 'F30.change-in-earnings-from-a-change-in-sales',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const [o, f] = [rng.pick(DOLS), rng.pick(DOLS)];
    const s = rng.pick([4, 5, 6, 8, 10, 12, 15]);
    if (o === f || o * f * s > 90 || Math.abs(o * f - o - f) < 0.08) return null;
    const word = rng.pick(['rise', 'fall'] as const);
    const answer = o * f * s;
    return {
      text: `${pickCompany(rng)} has a degree of operating leverage of ${o} and a degree of financial leverage of ${f}. Sales are expected to ${word} by ${s}%. By what percentage will earnings per share ${word}?`,
      conventions: ['Price, variable cost of a unit, fixed cost, interest, tax rate and number of shares do not change.', TWO_PLACES],
      hints: ['First find the effect on operating profit. Then find what that does to earnings.'],
      working: [
        { title: 'Operating profit', text: `${s}% × ${o} = ${pct(s * o)}` },
        { title: 'Earnings per share', text: `${pct(s * o)} × ${f} = ${pct(answer)}` },
      ],
      explanation: `The combined degree is ${o} × ${f} = ${pct(o * f).replace('%', '')}. A ${word} of ${s}% in sales becomes a ${word} of ${pct(answer)} in earnings per share.`,
      answer,
      errors: [
        err((o + f) * s, 'Added the two degrees.', 'Financial leverage acts on a change that is already enlarged. Multiply.', true),
        err(o * s, 'Stopped at the operating profit.', 'Interest enlarges the change once more on its way to earnings.'),
        err(f * s, 'Applied financial leverage to the change in sales.', 'It applies to the change in operating profit.'),
        err(((o * s) / f), 'Divided by financial leverage.', 'Debt enlarges the change. It does not damp it.'),
        err((100 + o * s) * (1 + (f * s) / 100) - 100, 'Compounded the two changes on sales.', 'The second degree applies to the change in operating profit, and not to that in sales.'),
      ],
    };
  },
  check: (q) => grab(q, /operating leverage of (\d+(?:\.\d+)?)/) * grab(q, /financial leverage of (\d+(?:\.\d+)?)/) * (percents(q)[0] as number),
});

const fallToNil = figureTemplate({
  id: 'F30.fall-in-sales-that-wipes-out-earnings',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const ebt = lakhs(rng, 3, 12, 0.5);
    const interest = lakhs(rng, 1, 10, 0.5);
    const fixed = lakhs(rng, 2, 16, 1);
    const ebit = ebt + interest;
    const c = ebit + fixed;
    const answer = (100 * ebt) / c;
    if (answer < 12 || answer > 60) return null;
    return {
      text: `${pickCompany(rng)} earns the profit shown. It has no preference shares. By what percentage can its sales fall before nothing is left for its equity shareholders?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [['Contribution', rupees(c)], ['Fixed operating cost', rupees(fixed)], [NAMES.ebit, rupees(ebit)], ['Interest', rupees(interest)], ['Profit before tax', rupees(ebt)]] }],
      conventions: ['The contribution on each rupee of sales, fixed cost and interest do not change.', TWO_PLACES],
      hints: ['Contribution falls in step with sales. How much contribution can be lost?'],
      working: [
        { title: 'Combined leverage', text: `${rupees(c)} ÷ ${rupees(ebt)} = ${x2(c / ebt)}` },
        { title: 'Fall in sales', text: `100% ÷ combined leverage = ${rupees(ebt)} ÷ ${rupees(c)} = ${pct(answer)}` },
      ],
      explanation: `Contribution can fall by ${rupees(ebt)}, which is ${pct(answer)} of what it is now. Sales can fall by the same percentage, for the two move together.`,
      answer,
      errors: [
        err((100 * ebit) / c, 'Stopped where the operating profit is nil.', 'Interest must still be paid, so shareholders are left with nothing before that.', true),
        err((100 * ebt) / ebit, 'Gave the fall in operating profit.', 'Fixed operating cost makes operating profit fall faster than sales.'),
        err((100 * interest) / c, 'Set the interest against the contribution.', 'The sum that can be lost is the profit before tax.'),
        err((100 * fixed) / c, 'Set the fixed cost against the contribution.', 'That is the break-even point as a part of present sales, before interest.'),
      ],
    };
  },
  check: (q) => (100 * (val(q, 'Contribution') - val(q, 'Fixed operating cost') - val(q, 'Interest'))) / val(q, 'Contribution'),
});

// ---------------------------------------------------------------- c5: reading the degrees

const minus = (n: number) => `${n < 0 ? '−' : ''}${pct(Math.abs(n)).replace('%', '')}`;
const negative = computedTextTemplate({
  id: 'F30.negative-operating-leverage',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const loss = lakhs(rng, 1, 5, 0.5);
    const d = rng.pick([2, 2.5, 3, 4, 5, 6, 8]);
    const contribution = loss * d;
    const fixed = contribution + loss;
    const say = (n: number, does: string, by = Math.abs(n)) => `${minus(n)}: 1% more sales ${does} by ${pct(by)}`;
    return {
      text: `${pickCompany(rng)} has a contribution of ${rupees(contribution)} and fixed operating cost of ${rupees(fixed)}. What is its degree of operating leverage at this level, and what does it tell?`,
      conventions: ['The degree is contribution ÷ profit before interest and tax.'],
      hints: ['Is there a profit or a loss? What does more contribution do to it?'],
      working: [
        { title: 'Result', text: `${rupees(contribution)} − ${rupees(fixed)} = a loss of ${rupees(loss)}` },
        { title: 'Degree', text: `${rupees(contribution)} ÷ (−${rupees(loss)}) = ${minus(-d)}` },
        { title: 'Test', text: `1% more sales adds ${rupees(contribution / 100)} of contribution. The loss falls by ${pct(d)}.` },
      ],
      explanation: `The degree is ${minus(-d)}. The minus sign says that the company is below its break-even point: more sales make the loss smaller. The figure is no use for comparing this company with one that earns a profit.`,
      correct: say(-d, 'cut the loss'),
      errors: [
        err(say(d, 'raise the profit'), 'Left out the sign.', 'There is a loss, so the figure below the line is negative.', true),
        err(say(-d, 'widen the loss'), 'Read the minus sign as a move for the worse.', 'More sales bring more contribution, and that makes a loss smaller.'),
        err(say(-1 / d, 'cut the loss'), 'Turned the ratio upside down.', 'Contribution goes on top.'),
      ],
    };
  },
  check: (q) => {
    const [c, f] = [grab(q, /contribution of ₹ ([\d,]+)/), grab(q, /cost of ₹ ([\d,]+)/)];
    const d = c / (f - c);
    return `−${pct(d).replace('%', '')}: 1% more sales cut the loss by ${pct(d)}`;
  },
});

const backwards = figureTemplate({
  id: 'F30.sales-worked-back-from-the-two-degrees',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const interest = lakhs(rng, 1, 8, 0.5);
    const f = rng.pick([1.25, 1.5, 2, 2.5, 3, 4, 5]);
    const o = rng.pick([1.5, 2, 2.5, 3, 4]);
    const v = rng.pick([40, 50, 60, 70, 75, 80]);
    const ebit = (interest * f) / (f - 1);
    const contribution = o * ebit;
    const sales = (contribution * 100) / (100 - v);
    const back = (c: number) => (c * 100) / (100 - v);
    if (!Number.isInteger(sales) || !Number.isInteger(ebit)) return null;
    return {
      text: `${pickCompany(rng)} pays interest of ${rupees(interest)} a year. Its degree of financial leverage is ${f}, and its degree of operating leverage is ${o}. Variable cost is ${v}% of sales. It has no preference shares. What are its sales?`,
      hints: ['Start at the bottom. What operating profit fits the interest and the financial leverage?'],
      working: [
        { title: 'Operating profit', text: `EBIT ÷ (EBIT − ${rupees(interest)}) = ${f}, so EBIT = ${rupees(interest)} × ${f} ÷ ${pct(f - 1).replace('%', '')} = ${rupees(ebit)}` },
        { title: 'Contribution', text: `${rupees(ebit)} × ${o} = ${rupees(contribution)}` },
        { title: 'Sales', text: `${rupees(contribution)} ÷ ${100 - v}% = ${rupees(sales)}` },
      ],
      conventions: [EBIT_NOTE],
      explanation: `Sales are ${rupees(sales)}. The fixed operating cost is ${rupees(contribution)} − ${rupees(ebit)} = ${rupees(contribution - ebit)}.`,
      answer: sales,
      errors: [
        err(back(o * (ebit - interest)), 'Applied operating leverage to the profit before tax.', 'Operating leverage is contribution ÷ operating profit, before interest.', true),
        err(back(o * interest * f), 'Took the operating profit as interest × financial leverage.', 'The degree is EBIT ÷ (EBIT − interest). Solve this for EBIT.'),
        err((contribution * 100) / v, 'Divided the contribution by the variable cost ratio.', 'Contribution is what is left of sales after variable cost.'),
        err(back(ebit), 'Left out the operating leverage.', 'It leads from the operating profit up to the contribution.'),
      ],
    };
  },
  check: (q) => {
    const [f, o] = [grab(q, /financial leverage is (\d+(?:\.\d+)?),/), grab(q, /operating leverage is (\d+(?:\.\d+)?)\. /)];
    return ((o * grab(q, /interest of ₹ ([\d,]+)/)) / (1 - 1 / f) / (100 - (percents(q)[0] as number))) * 100;
  },
});

// ---------------------------------------------------------------- c6: financial break-even

const breakEven = figureTemplate({
  id: 'F30.financial-break-even',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [debt, rate] = [lakhs(rng, 10, 60, 5), rng.int(8, 13)];
    const [shares, dividend] = [lakhs(rng, 10, 40, 5), rng.int(8, 13)];
    const tax = rng.pick([20, 25, 30, 40]);
    const [interest, pref] = [(debt * rate) / 100, (shares * dividend) / 100];
    const answer = financialBreakEven(interest, pref, tax);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${pickCompany(rng)} has ${rate}% debentures of ${rupees(debt)} and ${dividend}% preference shares of ${rupees(shares)}. The tax rate is ${tax}%. At what profit before interest and tax will its earnings per equity share be nil?`,
      hints: ['The preference dividend comes out of profit after tax.'],
      working: [
        { title: 'Interest', text: `${rupees(debt)} × ${rate}% = ${rupees(interest)}` },
        { title: 'Profit before tax for the preference dividend', text: `${rupees(pref)} ÷ ${100 - tax}% = ${rupees(grossedUp(pref, tax))}` },
        { title: 'Financial break-even', text: `${rupees(interest)} + ${rupees(grossedUp(pref, tax))} = ${rupees(answer)}` },
      ],
      explanation: `With an operating profit of ${rupees(answer)}, interest, tax and the preference dividend use up everything. Each rupee above this belongs to the equity shareholders, after tax.`,
      answer,
      errors: [
        err(interest + pref, 'Added the preference dividend as it stands.', 'It is paid after tax, so a larger profit before tax is needed for it.', true),
        err(interest, 'Left out the preference dividend.', 'It is paid before the equity shareholders get anything.'),
        err(grossedUp(interest + pref, tax), 'Raised the interest to a before-tax amount too.', 'Interest is allowed for tax, so ₹ 1 of profit pays ₹ 1 of interest.'),
        err(grossedUp(interest, tax) + pref, 'Raised the interest and not the dividend.', 'It is the other way round: interest is allowed for tax, and the dividend is not.'),
      ],
    };
  },
  check: (q) => {
    const [r, d, t] = percents(q) as [number, number, number];
    return (grab(q, /debentures of ₹ ([\d,]+)/) * r) / 100 + (grab(q, /shares of ₹ ([\d,]+)/) * d) / (100 - t);
  },
});

// ---------------------------------------------------------------- c7: indifference point and choice of plan

interface Raise {
  amount: number;
  price: number;
  old: number;
  fresh: number;
  interest: number;
  tax: number;
}
function raise(rng: Rng): Raise | null {
  const price = rng.pick([20, 25, 40, 50, 80, 100]);
  const fresh = rng.step(20_000, 100_000, 10_000);
  const old = rng.step(60_000, 300_000, 20_000);
  const amount = price * fresh;
  if (amount < 1_000_000 || amount > 8_000_000) return null;
  return { amount, price, old, fresh, interest: rng.pick([0, 1, 1.5, 2, 3]) * 100_000, tax: rng.pick([20, 25, 30, 40]) };
}
const already = (i: number) => (i > 0 ? `It pays interest of ${rupees(i)} a year already.` : 'It has no debt now.');

const indifference = figureTemplate({
  id: 'F30.indifference-point-of-shares-and-loan',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = raise(rng);
    if (r === null) return null;
    const rate = rng.int(8, 13);
    const extra = (r.amount * rate) / 100;
    const all = r.old + r.fresh;
    const answer = indifferenceEbit({ interest: r.interest, preference: 0, shares: all }, { interest: r.interest + extra, preference: 0, shares: r.old }, r.tax);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${pickCompany(rng)} has ${many(r.old)} equity shares. ${already(r.interest)} It needs ${rupees(r.amount)}, and may either issue ${many(r.fresh)} new shares at ${rupees(r.price)} each or take a loan at ${rate}%. The tax rate is ${r.tax}%. At what profit before interest and tax will both plans give the same earnings per share?`,
      conventions: [EBIT_NOTE],
      hints: ['Write earnings per share under each plan, and set the two equal.'],
      working: [
        { title: 'Shares', text: `${many(all)} if shares are issued, and ${many(r.old)} with the loan` },
        { title: 'Interest', text: `${r.interest > 0 ? rupees(r.interest) : 'Nil'} if shares are issued, and ${rupees(r.interest + extra)} with the loan` },
        { title: 'Equal earnings per share', text: `${r.interest > 0 ? `(EBIT − ${rupees(r.interest)})` : 'EBIT'} ÷ ${many(all)} = (EBIT − ${rupees(r.interest + extra)}) ÷ ${many(r.old)}. Tax takes the same part of both sides and drops out.` },
        { title: 'Solve', text: `EBIT = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the two plans are level. Above it, the loan gives more for each share. Below it, new shares do.`,
      answer,
      errors: [
        err(r.interest + (extra * all) / r.old, 'Divided by the old shares.', `The loan saves the issue of ${many(r.fresh)} shares, so divide by these.`, true),
        err(r.interest + extra, 'Gave the interest under the loan plan.', 'At that profit the loan plan earns nothing per share, while the other plan still does.'),
        err(r.interest + grossedUp((extra * all) / r.fresh, r.tax), 'Raised the interest to a before-tax amount.', 'Interest is allowed for tax. No such step is needed.'),
        ...(r.interest > 0 ? [err((extra * all) / r.fresh, 'Left out the interest on the old debt.', 'It has to be paid under both plans.')] : [err(taxed((extra * all) / r.fresh, r.tax), 'Took tax off the result.', 'The point is a profit before interest and tax.')]),
      ],
    };
  },
  check: (q) => {
    const [old, fresh, need] = [grab(q, /has ([\d,]+) equity/), grab(q, /issue ([\d,]+) new/), grab(q, /needs ₹ ([\d,]+)/)];
    const i = /pays interest of/.test(q.prompt.text) ? grab(q, /pays interest of ₹ ([\d,]+)/) : 0;
    return i + ((need * (percents(q)[0] as number)) / 100) * (1 + old / fresh);
  },
});

const indifferencePref = figureTemplate({
  id: 'F30.indifference-point-with-preference-shares',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = raise(rng);
    if (r === null) return null;
    const rate = rng.int(8, 13);
    const pref = (r.amount * rate) / 100;
    const all = r.old + r.fresh;
    const answer = indifferenceEbit({ interest: r.interest, preference: 0, shares: all }, { interest: r.interest, preference: pref, shares: r.old }, r.tax);
    if (!Number.isInteger(answer)) return null;
    const bare = (pref * all) / r.fresh;
    return {
      text: `${pickCompany(rng)} has ${many(r.old)} equity shares. ${already(r.interest)} It needs ${rupees(r.amount)}, and may either issue ${many(r.fresh)} new equity shares at ${rupees(r.price)} each or issue ${rate}% preference shares at face value. The tax rate is ${r.tax}%. At what profit before interest and tax will both plans give the same earnings per equity share?`,
      conventions: [EBIT_NOTE],
      hints: ['Does the tax rate drop out here, as it does with a loan?'],
      working: [
        { title: 'Preference dividend', text: `${rupees(r.amount)} × ${rate}% = ${rupees(pref)}, which needs ${rupees(pref)} ÷ ${100 - r.tax}% = ${rupees(grossedUp(pref, r.tax))} before tax` },
        { title: 'Equal earnings per share', text: r.interest > 0 ? `(EBIT − ${rupees(r.interest)}) ÷ ${many(all)} = (EBIT − ${rupees(r.interest)} − ${rupees(grossedUp(pref, r.tax))}) ÷ ${many(r.old)}` : `EBIT ÷ ${many(all)} = (EBIT − ${rupees(grossedUp(pref, r.tax))}) ÷ ${many(r.old)}` },
        { title: 'Solve', text: `EBIT = ${r.interest > 0 ? `${rupees(r.interest)} + ` : ''}${rupees(grossedUp(pref, r.tax))} × ${many(all)} ÷ ${many(r.fresh)} = ${rupees(answer)}` },
      ],
      explanation: `The point is ${rupees(answer)}. A loan at the same rate would have its point at ${rupees(r.interest + bare)}, which is lower, because interest saves tax and a dividend does not.`,
      answer,
      errors: [
        err(r.interest + bare, 'Treated the preference dividend like interest.', 'It is paid after tax, so raise it to its before-tax amount first.', true),
        err(r.interest + grossedUp(pref, r.tax), 'Gave the profit at which the preference plan breaks even.', 'At that profit the plan with new equity shares still earns something for each share.'),
        err(grossedUp(r.interest + bare, r.tax), 'Raised the interest to a before-tax amount too.', 'Only the dividend is paid after tax.'),
        err(r.interest + grossedUp((pref * all) / r.old, r.tax), 'Divided by the old shares.', `The preference issue saves ${many(r.fresh)} equity shares, so divide by these.`),
        err(r.interest + taxed(bare, r.tax), 'Took tax off the preference dividend.', 'A dividend saves no tax. It needs more profit, and not less.'),
      ],
    };
  },
  check: (q) => {
    const [old, fresh, need] = [grab(q, /has ([\d,]+) equity/), grab(q, /issue ([\d,]+) new/), grab(q, /needs ₹ ([\d,]+)/)];
    const i = /pays interest of/.test(q.prompt.text) ? grab(q, /pays interest of ₹ ([\d,]+)/) : 0;
    const [d, t] = percents(q) as [number, number];
    return i + ((need * d) / (100 - t)) * ((old + fresh) / fresh);
  },
});

const LEAD = (n: number) => `${n > 0 ? 'Loan' : 'New shares'}, by ${paise(Math.abs(n) / 100)} a share`;
const planChoice = computedTextTemplate({
  id: 'F30.plan-with-the-higher-earnings-per-share',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const r = raise(rng);
    if (r === null) return null;
    const rate = rng.int(8, 13);
    const extra = (r.amount * rate) / 100;
    const all = r.old + r.fresh;
    const point = r.interest + (extra * all) / r.fresh;
    const share = (e: number, i: number, n: number, t = r.tax) => (taxed(e - i, t) / n) * 100;
    const both = (e: number) => [share(e, r.interest, all), share(e, r.interest + extra, r.old)] as const;
    const ebit = rng
      .shuffle([0.7, 0.75, 0.8, 0.85, 0.9, 1.15, 1.2, 1.3, 1.4, 1.5, 1.6])
      .map((x) => Math.round((point * x) / 30_000) * 30_000)
      .find((e) => both(e).every((x) => Math.abs(x - Math.round(x)) < 1e-7) && both(e)[1] >= 50);
    if (ebit === undefined) return null;
    const [a, b] = both(ebit);
    const answer = Math.round(b - a);
    const p = (x: number) => paise(Math.round(x) / 100);
    const R = Math.round;
    const slips = [
      err(R(share(ebit, r.interest + extra, r.old, 0) - share(ebit, r.interest, all, 0)), 'Left out the tax.', 'Earnings per share are worked on profit after tax.', true),
      err(R(share(ebit, r.interest, r.old) - a), 'Left out the interest on the new loan.', 'Lenders must be paid before the shareholders.'),
      err(R(b - share(ebit, r.interest, r.old)), 'Kept the old number of shares in both plans.', `An issue of shares brings the number to ${many(all)}.`),
      err(R(b - share(ebit, r.interest + extra, all)), 'Charged the interest on the loan to both plans.', 'If shares are issued, no loan is taken.'),
    ];
    const errors = signedErrors(rng, answer, slips, LEAD, { mistake: 'Named the wrong plan.', why: `The loan gives ${p(b)} a share, and new shares give ${p(a)}.` });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} has ${many(r.old)} equity shares. ${already(r.interest)} It needs ${rupees(r.amount)}, and may either issue ${many(r.fresh)} new shares at ${rupees(r.price)} each or take a loan at ${rate}%. It expects a profit before interest and tax of ${rupees(ebit)}, and pays tax at ${r.tax}%. Which plan gives higher earnings per share, and by how much?`,
      hints: ['Which plan has more interest, and which has more shares?'],
      working: [
        { title: 'New shares', text: `${r.interest > 0 ? `(${rupees(ebit)} − ${rupees(r.interest)})` : rupees(ebit)} × ${100 - r.tax}% ÷ ${many(all)} = ${p(a)}` },
        { title: 'Loan', text: `(${rupees(ebit)} − ${rupees(r.interest + extra)}) × ${100 - r.tax}% ÷ ${many(r.old)} = ${p(b)}` },
        { title: 'Difference', text: LEAD(answer) },
      ],
      explanation: `The expected profit is ${ebit > point ? 'above' : 'below'} the point of indifference, which is ${rupees(point)}. So ${ebit > point ? 'the loan' : 'an issue of shares'} gives more for each share: ${p(b)} with the loan, against ${p(a)} with new shares.`,
      correct: LEAD(answer),
      errors,
    };
  },
  check: (q) => {
    const [old, fresh, need, e] = [grab(q, /has ([\d,]+) equity/), grab(q, /issue ([\d,]+) new/), grab(q, /needs ₹ ([\d,]+)/), grab(q, /and tax of ₹ ([\d,]+)/)];
    const i = /pays interest of/.test(q.prompt.text) ? grab(q, /pays interest of ₹ ([\d,]+)/) : 0;
    const [r, t] = percents(q) as [number, number];
    const keep = 1 - t / 100;
    return LEAD(Math.round(100 * keep * ((e - i - (need * r) / 100) / old - (e - i) / (old + fresh))));
  },
});

// ---------------------------------------------------------------- c8: from earnings to price

const priceAfter = figureTemplate({
  id: 'F30.price-of-a-share-after-borrowing',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const [capital, fresh] = [lakhs(rng, 80, 200, 10), lakhs(rng, 20, 60, 10)];
    const roi = rng.pick([14, 15, 16, 18, 20]);
    const rate = rng.int(9, 12);
    const tax = rng.pick([20, 25, 30, 40]);
    const shares = rng.step(100_000, 400_000, 50_000);
    const [pe, low] = rng.pick([[12, 10], [10, 8], [15, 12], [12, 9], [10, 9]] as const);
    const interest = (fresh * rate) / 100;
    const e = (ebit: number, i: number, n = shares) => taxed(ebit - i, tax) / n;
    const ebit = ((capital + fresh) * roi) / 100;
    const answer = e(ebit, interest) * low;
    if (answer < 15 || half(answer)) return null;
    return {
      text: `${pickCompany(rng)} has capital of ${rupees(capital)}, all of it equity, in ${many(shares)} shares. It earns ${roi}% on its capital before interest and tax, and will earn the same on new money. It borrows ${rupees(fresh)} at ${rate}% to expand. The tax rate is ${tax}%. The price-earnings ratio is ${pe} now, but the market will allow only ${low} once there is debt. What will be the market price of a share after the loan?`,
      conventions: [TWO_PLACES],
      hints: ['Price = earnings per share × price-earnings ratio. Which of the two does the loan change?'],
      working: [
        { title: 'Profit before interest and tax', text: `${rupees(capital + fresh)} × ${roi}% = ${rupees(ebit)}` },
        { title: 'After interest and tax', text: `(${rupees(ebit)} − ${rupees(interest)}) × ${100 - tax}% = ${rupees(taxed(ebit - interest, tax))}` },
        { title: 'Earnings per share', text: `÷ ${many(shares)} = ₹ ${x2(e(ebit, interest))}` },
        { title: 'Price', text: `Earnings per share × ${low} = ₹ ${x2(answer)}` },
      ],
      explanation: `Earnings per share go up from ₹ ${x2(e((capital * roi) / 100, 0))} to ₹ ${x2(e(ebit, interest))}, but the price goes from ₹ ${x2(e((capital * roi) / 100, 0) * pe)} to ₹ ${x2(answer)}. Shareholders look at risk as well as at earnings.`,
      answer,
      errors: [
        err(e(ebit, interest) * pe, 'Kept the old price-earnings ratio.', `With debt, the market pays only ${low} times the earnings.`, true),
        err(e((capital * roi) / 100, interest) * low, 'Left out the profit on the new money.', 'The money borrowed also earns the usual return.'),
        err(e((capital * roi) / 100, 0) * low, 'Used the earnings before the loan.', 'The expansion adds profit, and the loan adds interest.'),
        err(((ebit - interest) / shares) * low, 'Left out the tax.', 'Earnings per share are worked on profit after tax.'),
        err(e(ebit, 0) * low, 'Left out the interest.', 'Lenders are paid before the shareholders.'),
      ],
    };
  },
  check: (q) => {
    const [roi, rate, tax] = percents(q) as [number, number, number];
    const [c, l] = [grab(q, /capital of ₹ ([\d,]+)/), grab(q, /borrows ₹ ([\d,]+)/)];
    return ((((c + l) * roi - l * rate) / 100) * (1 - tax / 100) * grab(q, /allow only (\d+)/)) / grab(q, /in ([\d,]+) shares/);
  },
});

export const figureTemplates: Template[] = [
  eps, dol, dfl, breakEvenSales, dflPref, dcl, epsMove, fallToNil, negative, breakEven, indifference, newSales, backwards, indifferencePref, planChoice, priceAfter,
].map((t) => twoMarks(t));

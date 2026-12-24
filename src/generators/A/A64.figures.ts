/**
 * A64 figure templates: current tax, deferred tax of a year, the total tax expense, the balance after two years,
 * a changed rate, losses with limited evidence, minimum tax on book profit, and a tax holiday.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, percents, rupees as r, val } from '../C/costing.shared';
import { pickCompany, signedErrors, twoMarks, whole } from './A60.shared';

const LAKH = 1_00_000;
const RATES = [20, 25, 30, 35] as const;
const pct = (q: McqQuestion, i = 0) => (percents(q)[i] as number) / 100;
const SURE_ENOUGH = 'Future taxable income is reasonably certain. There are no losses carried forward.';

// ---------------------------------------------------------------- c2: current tax and tax expense

const facts = (rng: Rng) => {
  const profit = 10_000 * rng.int(80, 400);
  const book = 10_000 * rng.int(10, 40);
  const tax = book + 10_000 * rng.int(4, 30);
  const fine = 10_000 * rng.int(3, 20);
  const t = rng.pick(RATES);
  return { profit, book, tax, fine, t, k: t / 100 };
};
type F = ReturnType<typeof facts>;
const factTable = (d: F) => table(['Item', 'Amount'], [['Profit before tax in the books', r(d.profit)], ['Depreciation charged in the books', r(d.book)], ['Depreciation allowed for tax', r(d.tax)], ['Penalty charged in the books, never allowed for tax', r(d.fine)]]);
const readFacts = (q: McqQuestion) => ({
  profit: val(q, 'Profit before tax in the books'),
  book: val(q, 'Depreciation charged in the books'),
  tax: val(q, 'Depreciation allowed for tax'),
  fine: val(q, 'Penalty charged in the books, never allowed for tax'),
});

const currentTax = figureTemplate({
  id: 'A64.current-tax',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const d = facts(rng);
    const income = d.profit + d.book - d.tax + d.fine;
    if (!whole(income * d.k) || d.tax - d.book === d.fine) return null;
    return {
      text: `The figures of ${pickCompany(rng)} for 2026-27 are given below. The rate of tax is ${d.t}%. How much is the **current tax**?`,
      tables: [factTable(d)],
      hints: ['Turn the profit of the books into taxable income.', 'Add back what the books charged, and deduct what tax allows.'],
      working: [
        { title: 'Taxable income', text: `${r(d.profit)} + ${r(d.book)} - ${r(d.tax)} + ${r(d.fine)} = ${r(income)}` },
        { title: 'Current tax', text: `${r(income)} × ${d.t}% = ${r(income * d.k)}` },
      ],
      explanation: 'Current tax is the tax on the taxable income of the period.',
      answer: income * d.k,
      errors: [
        err(d.profit * d.k, 'Took the tax on the profit of the books.', 'Current tax is worked on taxable income.', true),
        err((d.profit + d.fine) * d.k, 'Left out the difference in depreciation.', 'That gives the total tax expense. The depreciation changes the tax payable now.'),
        err((income - d.fine) * d.k, 'Did not add back the penalty.', 'Tax law does not allow it, so it is added back.'),
        err((d.profit - d.book + d.tax + d.fine) * d.k, 'Exchanged the two amounts of depreciation.', 'Add back the depreciation of the books and deduct the one allowed for tax.'),
        err((income - 2 * d.fine) * d.k, 'Deducted the penalty.', 'It was charged in the books and is not allowed, so it is added back.'),
      ],
    };
  },
  check: (q) => {
    const d = readFacts(q);
    return (d.profit + d.book + d.fine - d.tax) * pct(q);
  },
});

const totalExpense = figureTemplate({
  id: 'A64.total-tax-expense',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = facts(rng);
    const income = d.profit + d.book - d.tax + d.fine;
    const answer = (d.profit + d.fine) * d.k;
    if (!whole(income * d.k, answer) || d.tax - d.book === d.fine) return null;
    const put = (d.tax - d.book) * d.k;
    return {
      text: `The figures of ${pickCompany(rng)} for 2026-27 are given below. The rate of tax is ${d.t}%. How much is the total **tax expense** in the statement of profit and loss?`,
      tables: [factTable(d)],
      hints: ['Find the current tax and the deferred tax. Tax expense is the two together.'],
      working: [
        { title: 'Current tax', text: `(${r(d.profit)} + ${r(d.book)} - ${r(d.tax)} + ${r(d.fine)}) × ${d.t}% = ${r(income * d.k)}` },
        { title: 'Deferred tax', text: `(${r(d.tax)} - ${r(d.book)}) × ${d.t}% = ${r(put)}` },
        { title: 'Tax expense', text: `${r(income * d.k)} + ${r(put)} = ${r(answer)}` },
      ],
      explanation: `The depreciation is a timing difference, so its tax is put off and still charged. The penalty is a permanent difference. It raises the tax for good: (${r(d.profit)} + ${r(d.fine)}) × ${d.t}% gives the same figure.`,
      answer,
      errors: [
        err(income * d.k, 'Gave the current tax alone.', 'The tax put off to later years is charged as well.', true),
        err(income * d.k - put, 'Deducted the deferred tax.', 'Depreciation is higher for tax now, so a liability arises and is a charge.'),
        err(d.profit * d.k, 'Took the tax on the profit of the books.', 'The penalty is never allowed, so tax is borne on it too.'),
        err(answer + put, 'Counted the deferred tax twice.', 'Current tax and deferred tax are added once.'),
        err(answer + 2 * put, 'Exchanged the two amounts of depreciation in the current tax.', 'Add back the depreciation of the books and deduct the one allowed for tax.'),
      ],
    };
  },
  check: (q) => {
    const d = readFacts(q);
    return (d.profit + d.fine) * pct(q);
  },
});

// ---------------------------------------------------------------- c3: deferred tax of a year and at its end

const tell = (n: number) => `A ${n > 0 ? 'charge' : 'credit'} of ${r(Math.abs(n))}`;
const ofTheYear = computedTextTemplate({
  id: 'A64.deferred-tax-of-the-year',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const book = 10_000 * rng.int(10, 40);
    const gap = 10_000 * rng.int(3, 24) * (rng.next() < 0.55 ? 1 : -1);
    const tax = book + gap;
    const t = rng.pick(RATES);
    const answer = (gap * t) / 100;
    if (tax < 40_000) return null;
    const errors = signedErrors(rng, answer, [
      err(gap, 'Gave the difference and not the tax on it.', 'Deferred tax is the tax effect: multiply by the rate.', true),
      err((Math.sign(gap) * tax * t) / 100, 'Took tax on the whole depreciation allowed.', 'Only the difference counts.'),
      err((Math.sign(gap) * book * t) / 100, 'Took tax on the depreciation of the books.', 'Only the difference counts.'),
      err(answer / 2, 'Took only half a year.', 'The two amounts of depreciation are for the full year.'),
    ], tell, { mistake: 'Took the direction the wrong way round.', why: 'If tax allows more now, tax is put off, and this is a charge. If it allows less, an earlier liability reverses, or an asset arises.' });
    if (errors === null) return null;
    return {
      text: `In 2026-27 ${pickCompany(rng)} charged depreciation of ${r(book)} in its books. The amount allowed for tax was ${r(tax)}. The rate of tax is ${t}%. What is the deferred tax in the statement of profit and loss for the year?`,
      conventions: ['There is no other difference. A deferred tax asset would meet the tests of AS 22.'],
      hints: ['Is less tax or more tax payable now than the books would suggest?'],
      working: [
        { title: 'Difference', text: `${r(Math.max(book, tax))} - ${r(Math.min(book, tax))} = ${r(Math.abs(gap))}, with ${gap > 0 ? 'more' : 'less'} allowed for tax` },
        { title: 'Tax effect', text: `${r(Math.abs(gap))} × ${t}% = ${r(Math.abs(answer))}` },
      ],
      explanation: gap > 0 ? 'Tax is lower now and will be higher later. The tax put off is charged now, as a deferred tax liability.' : 'Tax is higher now and lower at another time. The effect is a credit: it reduces a deferred tax liability or makes an asset.',
      correct: tell(answer),
      errors,
    };
  },
  check: (q) => {
    const [book = NaN, tax = NaN] = amounts(q);
    return tell(Math.round((tax - book) * pct(q)));
  },
});

const unpaid = figureTemplate({
  id: 'A64.asset-for-costs-allowed-when-paid',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [bonus, dues, fine] = [10_000 * rng.int(6, 40), 10_000 * rng.int(4, 30), 10_000 * rng.int(3, 20)];
    const t = rng.pick(RATES);
    const answer = ((bonus + dues) * t) / 100;
    if (new Set([bonus, dues, fine]).size < 3) return null;
    return {
      text: `${pickCompany(rng)} charged these costs in its books for 2026-27. None of them is allowed for tax in that year. The rate of tax is ${t}%. What deferred tax asset arises?`,
      tables: [table(['Cost', 'Amount', 'Rule of the tax law'], [['Bonus to staff, unpaid', r(bonus), 'Allowed when it is paid'], ['Local taxes, unpaid', r(dues), 'Allowed when they are paid'], ['Penalty, paid', r(fine), 'Never allowed']])],
      conventions: [SURE_ENOUGH],
      hints: ['Which of these costs will reduce tax in a later year?'],
      working: [
        { title: 'Timing differences', text: `${r(bonus)} + ${r(dues)} = ${r(bonus + dues)}` },
        { title: 'Deferred tax asset', text: `${r(bonus + dues)} × ${t}% = ${r(answer)}` },
      ],
      explanation: 'The unpaid costs will be allowed in the year of payment, so they save tax later. The penalty is a permanent difference.',
      answer,
      errors: [
        err(((bonus + dues + fine) * t) / 100, 'Included the penalty.', 'It will never be allowed, so it saves no tax later.', true),
        err((bonus * t) / 100, 'Left out the local taxes.', 'They too are allowed when they are paid.'),
        err((dues * t) / 100, 'Left out the bonus.', 'It too is allowed when it is paid.'),
        err(((bonus + dues - fine) * t) / 100, 'Deducted the penalty.', 'It has no part in deferred tax.'),
        err(bonus + dues, 'Gave the difference and not the tax on it.', 'Multiply by the rate of tax.'),
        err((fine * t) / 100, 'Took the penalty alone.', 'It is the one cost that is never allowed.'),
      ],
    };
  },
  check: (q) => (val(q, 'Bonus to staff, unpaid') + val(q, 'Local taxes, unpaid')) * pct(q),
});

const afterTwoYears = figureTemplate({
  id: 'A64.deferred-tax-balance-after-two-years',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const w = rng.pick([25, 30, 40]);
    const t = rng.pick(RATES);
    const cost = 40_000 * rng.int(10, 60);
    const book = cost / life;
    const [y1, y2] = [(cost * w) / 100, (cost * (100 - w) * w) / 10_000];
    const gap = y1 + y2 - 2 * book;
    const answer = (gap * t) / 100;
    if (!whole(book, y1, y2, answer) || y2 <= book) return null;
    return {
      text: `On 1 April 2025 ${pickCompany(rng)} bought a machine for ${r(cost)}. In the books it is depreciated evenly over ${life} years, with no residual value. For tax it is depreciated at ${w}% a year by the reducing balance method. The rate of tax is ${t}%. What is the balance of the deferred tax liability on 31 March 2027?`,
      conventions: ['A full year is allowed for tax in the first year. There is no other difference.'],
      hints: ['Compare the total depreciation of the two years, or the two book values on 31 March 2027.'],
      working: [
        { title: 'Value in the books', text: `${r(cost)} - 2 × ${r(book)} = ${r(cost - 2 * book)}` },
        { title: 'Value for tax', text: `${r(cost)} - ${r(y1)} - ${r(y2)} = ${r(cost - y1 - y2)}` },
        { title: 'Liability', text: `(${r(cost - 2 * book)} - ${r(cost - y1 - y2)}) × ${t}% = ${r(answer)}` },
      ],
      explanation: 'The balance is the tax on all the timing differences that have not yet reversed.',
      answer,
      errors: [
        err(((y1 - book) * t) / 100, 'Took the difference of the first year only.', 'The balance holds the differences of both years.', true),
        err(((y2 - book) * t) / 100, 'Took the difference of the second year only.', 'That is the charge of the year. The balance holds both years.'),
        err(((2 * y1 - 2 * book) * t) / 100, 'Used the straight line for tax as well.', 'In the second year the tax rate applies to the reduced balance.'),
        err(((cost - y1 - y2) * t) / 100, 'Took tax on the value for tax.', 'It is the difference of the two values that counts.'),
        err(((y1 + y2) * t) / 100, 'Left out the depreciation of the books.', 'Only the difference has a tax effect.'),
      ],
    };
  },
  check: (q) => {
    const cost = amounts(q)[0] as number;
    const life = Number(/over (\d+) years/.exec(q.prompt.text)?.[1]);
    const [w, t] = [pct(q, 0), pct(q, 1)];
    return (cost * (1 - 2 / life) - cost * (1 - w) ** 2) * t;
  },
});

// ---------------------------------------------------------------- c5: a changed rate

const newRate = figureTemplate({
  id: 'A64.charge-when-the-rate-changes',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t0 = rng.pick([25, 30]);
    const t1 = t0 + rng.pick([2, 3, 5, -2, -3, -5]);
    const old = LAKH * rng.int(10, 40);
    const add = LAKH * rng.int(4, 30);
    const [open, close] = [(old * t0) / 100, ((old + add) * t1) / 100];
    const answer = close - open;
    if (answer < 0.25 * close - 0.1 * open || answer <= 0) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} had a deferred tax liability of ${r(open)}, on timing differences of ${r(old)}. During 2026-27 further timing differences of ${r(add)} of the same kind arose. The rate of tax was ${t0}% up to then, and a law passed in the year changed it to ${t1}%. How much deferred tax is charged to profit and loss for 2026-27?`,
      hints: ['At which rate will the old differences reverse?', 'Find the closing liability first.'],
      working: [
        { title: 'Closing liability', text: `(${r(old)} + ${r(add)}) × ${t1}% = ${r(close)}` },
        { title: 'Opening liability', text: r(open) },
        { title: 'Charge', text: `${r(close)} - ${r(open)} = ${r(answer)}` },
      ],
      explanation: `The opening balance is measured again at the new rate. This ${t1 > t0 ? 'adds' : 'takes off'} ${r((old * Math.abs(t1 - t0)) / 100)}, and it is part of the tax expense of the year.`,
      answer,
      errors: [
        err((add * t1) / 100, 'Left the opening balance at the old rate.', 'All differences will reverse at the new rate, so the whole balance is measured again.', true),
        err((add * t0) / 100, 'Used the old rate for the new differences.', `Differences of 2026-27 are measured at ${t1}%.`),
        err(close, 'Gave the closing liability.', 'The charge is the change in the balance.'),
        err((add * t1) / 100 - (old * (t1 - t0)) / 100, 'Took the effect on the opening balance the wrong way.', t1 > t0 ? 'A higher rate raises the liability.' : 'A lower rate reduces the liability.'),
        err((old * Math.abs(t1 - t0)) / 100, 'Took only the effect on the opening balance.', 'The differences of the year add to it.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, old = NaN, add = NaN] = amounts(q);
    return (old + add) * pct(q, 1) - open;
  },
});

// ---------------------------------------------------------------- c4: losses with limited evidence

const losses = figureTemplate({
  id: 'A64.asset-for-losses-with-limited-evidence',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = rng.pick(RATES);
    const loss = LAKH * rng.int(20, 80);
    const back = LAKH * rng.int(4, 25);
    const order = LAKH * rng.int(3, 25);
    const plan = LAKH * rng.int(10, 50);
    if (back + order > 0.85 * loss || back === order || back + order + plan === loss) return null;
    const answer = ((back + order) * t) / 100;
    return {
      text: `${pickCompany(rng)} has losses of ${r(loss)} carried forward for tax. The income below is expected within the time allowed for using them. The rate of tax is ${t}%. How much deferred tax asset is recognised for the losses?`,
      tables: [table(['Source of taxable income', 'Amount'], [['Reversal of timing differences on depreciation', r(back)], ['Profit on a binding export order, with heavy damages for cancelling', r(order)], ['Further profit in the company’s business plan', r(plan)]])],
      hints: ['Which of these sources gives virtual certainty?'],
      working: [
        { title: 'Income that is virtually certain', text: `${r(back)} + ${r(order)} = ${r(back + order)}` },
        { title: 'Asset', text: `${r(back + order)} × ${t}% = ${r(answer)}` },
      ],
      explanation: 'With losses carried forward, only income that is virtually certain, with convincing evidence, supports the asset. A business plan alone does not.',
      answer,
      errors: [
        err((Math.min(loss, back + order + plan) * t) / 100, 'Counted the profit of the business plan.', 'A forecast alone is not convincing evidence.', true),
        err((loss * t) / 100, 'Took all the losses.', 'The asset is limited to income that is virtually certain.'),
        err((order * t) / 100, 'Left out the reversal of timing differences.', 'It gives taxable income by itself.'),
        err((back * t) / 100, 'Left out the export order.', 'A binding order with damages is convincing evidence.'),
        err(((loss - back - order) * t) / 100, 'Took the part that has no support.', 'That is the part for which no asset is recognised.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const x = (i: number) => Number((rows[i]?.[1] ?? '').replace(/[^\d]/g, ''));
    return Math.min(amounts(q)[0] as number, x(0) + x(1)) * pct(q);
  },
});

// ---------------------------------------------------------------- c6: minimum tax, tax holiday

const minimumTax = figureTemplate({
  id: 'A64.tax-expense-under-minimum-tax',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const profit = LAKH * rng.int(20, 90);
    const m = rng.pick([12, 14]);
    const t = rng.pick([25, 30]);
    const gap = LAKH * rng.int(8, 60);
    const regular = ((profit - gap) * t) / 100;
    const floor = (profit * m) / 100;
    if (profit - gap < 2 * LAKH || regular > 0.95 * floor) return null;
    const deferred = (gap * t) / 100;
    const answer = floor + deferred;
    return {
      text: `${pickCompany(rng)} has a profit before tax of ${r(profit)} for 2026-27, which is also its book profit for minimum tax. Depreciation allowed for tax is ${r(gap)} more than that in the books. The regular rate of tax is ${t}%. A company has to pay at least ${m}% of its book profit. How much is the total tax expense for the year?`,
      conventions: ['The rates are those of this question. There is no other difference, and no credit is taken for minimum tax.'],
      hints: ['Which of the two taxes is payable? That is the current tax.', 'At which rate is deferred tax worked out?'],
      working: [
        { title: 'Regular tax', text: `(${r(profit)} - ${r(gap)}) × ${t}% = ${r(regular)}` },
        { title: 'Minimum tax, which is higher', text: `${r(profit)} × ${m}% = ${r(floor)}` },
        { title: 'Deferred tax at the regular rate', text: `${r(gap)} × ${t}% = ${r(deferred)}` },
        { title: 'Tax expense', text: `${r(floor)} + ${r(deferred)} = ${r(answer)}` },
      ],
      explanation: 'Minimum tax is current tax. Deferred tax is measured at the regular rate, and never at the rate of the minimum tax.',
      answer,
      errors: [
        err(floor + (gap * m) / 100, 'Used the minimum rate for deferred tax.', 'Deferred tax is measured at the regular rate.', true),
        err(regular + deferred, 'Took the regular tax as current tax.', 'The higher of the two is payable.'),
        err(floor, 'Left out the deferred tax.', 'The timing difference still puts tax off to later years.'),
        err(floor + regular + deferred, 'Added both kinds of current tax.', 'The company pays the higher of the two, and not both.'),
        err(floor + regular, 'Added the regular tax and the minimum tax.', 'Only the higher one is payable, and deferred tax is added.'),
        err(((profit + gap) * t) / 100, 'Took regular tax on the profit and the difference together.', 'Current tax is the minimum tax here.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, gap = NaN] = amounts(q);
    const [t, m] = [pct(q, 0), pct(q, 1)];
    return Math.max((profit - gap) * t, profit * m) + gap * t;
  },
});

const holiday = figureTemplate({
  id: 'A64.liability-with-a-tax-holiday',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = rng.pick(RATES);
    const [a, b] = [LAKH * rng.int(6, 30), LAKH * rng.int(6, 30)];
    const inside = LAKH * rng.int(3, 40);
    const left = a + b - inside;
    if (a === b || inside === a || inside === b || left < 3 * LAKH || left === inside) return null;
    const answer = (left * t) / 100;
    return {
      text: `The whole income of ${pickCompany(rng)} is free of tax until 31 March 2029. Depreciation allowed for tax was above that in the books by ${r(a)} in 2025-26 and by ${r(b)} in 2026-27. Of these differences, ${r(inside)} will reverse by 31 March 2029 and the rest later. The rate of tax after the holiday is ${t}%. What deferred tax liability stands in the books on 31 March 2027?`,
      conventions: ['The rate after the holiday has been enacted. There is no other difference.'],
      hints: ['Will any tax be payable on what reverses within the holiday?'],
      working: [
        { title: 'All differences', text: `${r(a)} + ${r(b)} = ${r(a + b)}` },
        { title: 'Reversing after the holiday', text: `${r(a + b)} - ${r(inside)} = ${r(left)}` },
        { title: 'Liability', text: `${r(left)} × ${t}% = ${r(answer)}` },
      ],
      explanation: 'A difference that reverses while the income is free of tax will never cost any tax. Deferred tax is recognised only on those that reverse later, in the year in which they arise.',
      answer,
      errors: [
        err(((a + b) * t) / 100, 'Took all the differences.', 'Those that reverse within the holiday are left out.', true),
        err((inside * t) / 100, 'Took those that reverse within the holiday.', 'It is the others that will cost tax.'),
        err((b * t) / 100, 'Took the differences of the second year only.', 'The balance covers both years.'),
        err((a * t) / 100, 'Took the differences of the first year only.', 'The balance covers both years.'),
        err((Math.abs(b - inside) * t) / 100, 'Set the reversal against the second year only.', 'It is deducted from the differences of both years.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, inside = NaN] = amounts(q);
    return (a + b - inside) * pct(q);
  },
});

const setOff = figureTemplate({
  id: 'A64.balance-after-set-off',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const home = 10_000 * rng.int(8, 40);
    const abroad = 10_000 * rng.int(5, 30);
    const owed = home + abroad + 10_000 * rng.int(5, 60);
    const answer = owed - home;
    if (home === abroad) return null;
    return {
      text: `${pickCompany(rng)} has the deferred tax balances below on 31 March 2027. What deferred tax **liability** does its balance sheet show after the set-off that AS 22 asks for?`,
      tables: [table(['Balance', 'Amount'], [['Liability on depreciation, under Indian tax law', r(owed)], ['Asset on unpaid costs, under Indian tax law', r(home)], ['Asset on provisions of a branch, under the tax law of its country', r(abroad)]])],
      conventions: ['Under each of the two laws, current tax assets may legally be set off against current tax liabilities of the same law. All assets meet the tests of AS 22.'],
      hints: ['Which of the balances fall under the same tax law?'],
      working: [
        { title: 'Same law', text: `${r(owed)} - ${r(home)} = ${r(answer)}` },
        { title: 'Other law', text: `The asset of ${r(abroad)} is shown by itself` },
      ],
      explanation: 'Deferred tax balances are set off only if they relate to taxes under the same tax law and the company has a legal right to set off current tax. The asset of the branch stays apart.',
      answer,
      errors: [
        err(owed - home - abroad, 'Set off the asset of the branch as well.', 'It falls under the tax law of another country.', true),
        err(owed, 'Made no set-off.', 'The two Indian balances fall under one tax law, so they are set off.'),
        err(owed - abroad, 'Set off the asset of the branch in place of the Indian one.', 'Only the balances under Indian law belong together.'),
        err(owed + home, 'Added the Indian asset to the liability.', 'An asset reduces the liability when the two are set off.'),
        err(home + abroad, 'Gave the total of the two assets.', 'The question asks for the liability that is shown.'),
      ],
    };
  },
  check: (q) => val(q, 'Liability on depreciation, under Indian tax law') - val(q, 'Asset on unpaid costs, under Indian tax law'),
});

export const figureTemplates: Template[] = [currentTax, ofTheYear, unpaid, totalExpense, afterTwoYears, newRate, losses, minimumTax, holiday, setOff].map((t) => twoMarks(t as Template));

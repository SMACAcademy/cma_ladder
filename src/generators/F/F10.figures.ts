/**
 * F10 figure templates: liquidity, solvency, activity, profit and share ratios, and what one transaction does to a
 * ratio. Each question states which figure the ratio uses. Each `check` works the figure again from the print.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { average, period, purchasesOf } from '@/engine/finance/statements';
import type { Template } from '../api';
import { DAYS, MONTHS_LONG, PAISE, PERCENT, RATIO, TIMES, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, money, percents, pickCompany, rupees, twoMarks, val, whole } from './F10.shared';

const r2 = (n: number) => String(Math.round(n * 100) / 100);

// ---------------------------------------------------------------- c2: short-term solvency

const quick = figureTemplate({
  id: 'F10.quick-ratio-from-balances',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const lasting = rng.bool();
    const owed = 20_000 * rng.int(8, 25);
    const ratio = rng.int(14, 34) / 20;
    const liquid = owed * ratio;
    const bank = 5000 * rng.int(4, 16);
    const [stock, prepaid, overdraft] = [10_000 * rng.int(12, 45), 1000 * rng.int(8, 30), 10_000 * rng.int(4, 12)];
    const tax = 5000 * rng.int(4, 10);
    const creditors = owed - tax - (lasting ? 0 : overdraft);
    const debtors = liquid - bank;
    if (!whole(debtors) || debtors < 60_000 || creditors < 50_000) return null;
    const all = creditors + tax + overdraft;
    return {
      text: `${pickCompany(rng)} has these current assets and current liabilities at the end of the year. What is its quick ratio?`,
      tables: [money([['Stock', stock], ['Debtors', debtors], ['Cash and bank', bank], ['Prepaid expenses', prepaid], ['Creditors', creditors], ['Provision for tax', tax], ['Bank overdraft', overdraft]], ['Balance', 'Amount'])],
      conventions: ['Quick assets are current assets without stock and prepaid expenses.', lasting ? 'The overdraft is a lasting arrangement with the bank, so it is left out of quick liabilities.' : 'The overdraft is repayable on demand, so it is counted among the liabilities.'],
      hints: ['Which current assets can pay a bill next week?'],
      working: [
        { title: 'Quick assets', text: `${rupees(debtors)} + ${rupees(bank)} = ${rupees(liquid)}` },
        { title: 'Liabilities', text: `${[creditors, tax, ...(lasting ? [] : [overdraft])].map(rupees).join(' + ')} = ${rupees(owed)}` },
        { title: 'Quick ratio', text: `${rupees(liquid)} ÷ ${rupees(owed)} = ${RATIO.text(ratio)}` },
      ],
      explanation: `For each rupee due soon the company holds ₹ ${toDecimals(ratio, 2)} in cash and debtors.`,
      answer: ratio,
      errors: [
        err((liquid + stock) / owed, 'Counted the stock as a quick asset.', 'Stock has first to be sold, often on credit, before it can pay a bill.', true),
        err((liquid + prepaid) / owed, 'Counted prepaid expenses as a quick asset.', 'They will never turn into cash. They only save a later payment.'),
        lasting ? err(liquid / all, 'Counted the overdraft among the liabilities.', 'The question treats it as a lasting arrangement and leaves it out.') : err(liquid / (owed - overdraft), 'Left out the overdraft.', 'The question says that it is repayable on demand.'),
        err(liquid / (owed - tax), 'Left out the provision for tax.', 'Tax for the year has to be paid soon, so it is a current liability.'),
        err((liquid + stock + prepaid) / all, 'Gave the current ratio.', 'The quick ratio leaves out stock and prepaid expenses.'),
      ],
    };
  },
  check: (q) => (val(q, 'Debtors') + val(q, 'Cash and bank')) / (val(q, 'Creditors') + val(q, 'Provision for tax') + (/on demand/.test(q.conventions[1] ?? '') ? val(q, 'Bank overdraft') : 0)),
});

const defensive = figureTemplate({
  id: 'F10.defensive-interval',
  conceptId: 'c2',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const daily = 500 * rng.int(8, 36);
    const days = rng.int(35, 95);
    const [stock, bank, depreciation] = [10_000 * rng.int(20, 60), 1000 * rng.int(30, 80), 365 * 500 * rng.int(2, 6)];
    const debtors = daily * days - bank;
    const running = daily * 365;
    const other = 1000 * Math.round((running * (0.2 + 0.15 * rng.next())) / 1000);
    if (debtors < 50_000) return null;
    return {
      text: `${pickCompany(rng)} expects these expenses next year. Its present liquid assets are debtors of ${rupees(debtors)} and cash and bank of ${rupees(bank)}. It also holds stock of ${rupees(stock)}. For how many days could the liquid assets pay for running the business if no more cash came in?`,
      tables: [money([['Materials and wages, in cash', running - other], ['Other expenses, in cash', other], ['Depreciation', depreciation]], ['Expense of next year', 'Amount'])],
      conventions: ['This is the defensive interval ratio. A year has 365 days.'],
      hints: ['How much cash goes out on one day?'],
      working: [
        { title: 'Cash spent in a day', text: `(${rupees(running - other)} + ${rupees(other)}) ÷ 365 = ${rupees(daily)}. Depreciation is not paid in cash.` },
        { title: 'Days covered', text: `(${rupees(debtors)} + ${rupees(bank)}) ÷ ${rupees(daily)} = ${days} days` },
      ],
      explanation: `Liquid assets of ${rupees(debtors + bank)} cover ${days} days at ${rupees(daily)} a day.`,
      answer: days,
      errors: [
        err((debtors + bank) / ((running + depreciation) / 365), 'Counted depreciation in the daily spending.', 'No cash leaves the business for depreciation.', true),
        err((debtors + bank + stock) / daily, 'Counted the stock among the liquid assets.', 'Stock is not a quick asset.'),
        err(bank / daily, 'Used the cash and bank balance only.', 'Debtors are liquid assets too.'),
        err((debtors + bank) / ((running - other) / 365), 'Left out the other expenses.', 'They are paid in cash as well.'),
        err(debtors / daily, 'Used the debtors only.', 'Cash and bank come first among liquid assets.'),
      ],
    };
  },
  check: (q) => {
    const [debtors = NaN, bank = NaN] = amounts(q);
    return ((debtors + bank) * 365) / (val(q, 'Materials and wages, in cash') + val(q, 'Other expenses, in cash'));
  },
});

// ---------------------------------------------------------------- c3: what one transaction does

type Move = readonly [text: (a: string) => string, ca: number, cl: number, why: string];
/** Each deal with its effect on current assets and current liabilities, in units of the amount. */
export const MOVES: readonly Move[] = [
  [(a) => `It pays ${a} to its trade creditors by cheque.`, -1, -1, 'Bank and creditors fall by the same sum.'],
  [(a) => `It pays ${a} of dividend that was declared earlier and stands among its current liabilities.`, -1, -1, 'Bank and dividend payable fall by the same sum.'],
  [(a) => `It buys goods for ${a} on one month’s credit.`, 1, 1, 'Stock and creditors rise by the same sum.'],
  [(a) => `It borrows ${a} from the bank for three months and keeps the money in its account.`, 1, 1, 'Bank balance and short-term loans rise by the same sum.'],
  [(a) => `It collects ${a} from its debtors.`, 0, 0, 'One current asset turns into another.'],
  [(a) => `It accepts bills of ${a} drawn by its creditors.`, 0, 0, 'One current liability turns into another.'],
  [(a) => `It buys a machine for ${a} and pays by cheque.`, -1, 0, 'Bank falls. The machine is not a current asset.'],
  [(a) => `It issues equity shares for ${a} in cash.`, 1, 0, 'Bank rises. Share capital is not a current liability.'],
  [(a) => `It repays ${a} of a loan that was due only after four years.`, -1, 0, 'Bank falls. The loan was not a current liability.'],
  [(a) => `It takes a loan of ${a} for five years and pays its trade creditors with it.`, 0, -1, 'Creditors fall. The new loan is not a current liability.'],
];
const WAY = (d: number) => (d > 0 ? 'rises' : d < 0 ? 'falls' : 'stays the same');
const moveText = (ratio: number, capital: number) => `The current ratio ${WAY(ratio)}, and working capital ${WAY(capital)}`;

const effect = computedTextTemplate({
  id: 'F10.one-deal-and-the-current-ratio',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const cl = 100_000 * rng.int(3, 9);
    const ca = cl + 50_000 * rng.pick([-3, -2, 0, 0, 2, 4, 6]);
    const a = 10_000 * rng.int(3, 9);
    const m = rng.pick([...MOVES.slice(0, 4), ...MOVES]);
    const [x, y] = [ca + m[1] * a, cl + m[2] * a];
    const [ratio, capital] = [Math.sign(x * cl - ca * y), Math.sign(m[1] - m[2])];
    const both = m[1] === m[2] && m[1] !== 0;
    const start = ca > cl ? 'above 1' : ca < cl ? 'below 1' : 'exactly 1';
    const why = both ? `The ratio starts ${start}, and an equal change on both sides ${ratio === 0 ? 'leaves a ratio of 1 where it is' : `moves it ${ratio > 0 ? 'up' : 'down'}`}.` : m[3];
    const other = ratio === 0 ? (both ? -m[1] : 1) : -ratio;
    return {
      text: `The current assets of ${pickCompany(rng)} are ${rupees(ca)} and its current liabilities are ${rupees(cl)}. ${m[0](rupees(a))} What happens to its current ratio and to its working capital?`,
      hints: ['Work out both figures before and after.'],
      working: [
        { title: 'What changes', text: m[3] },
        { title: 'Before and after', text: `${rupees(ca)} ÷ ${rupees(cl)} = ${r2(ca / cl)}, then ${rupees(x)} ÷ ${rupees(y)} = ${r2(x / y)}` },
        { title: 'Working capital', text: `${WAY(capital)}, as current assets change by ${m[1] === 0 ? 'nothing' : rupees(a)} and current liabilities by ${m[2] === 0 ? 'nothing' : rupees(a)}` },
      ],
      explanation: why,
      correct: moveText(ratio, capital),
      errors: [
        err(moveText(other, capital), 'Turned the change in the ratio round.', both ? 'An equal fall on both sides lifts a ratio above 1 and lowers one below 1. An equal rise does the opposite, and a ratio of 1 stays.' : m[3], true),
        err(moveText(ratio === 0 ? -other : 0, capital), 'Took the ratio by habit, without working it out.', `The ratio goes from ${r2(ca / cl)} to ${r2(x / y)}.`),
        err(moveText(ratio, capital === 0 ? (m[1] || 1) : -capital), 'Got working capital wrong.', 'Working capital is current assets less current liabilities. Look at the change on each side.'),
        err(moveText(ratio, capital === 0 ? (-m[1] || -1) : 0), 'Got working capital wrong.', 'Working capital is current assets less current liabilities. Look at the change on each side.'),
        err(moveText(other, capital === 0 ? (m[1] || 1) : 0), 'Got both figures wrong.', `${m[3]} The ratio goes from ${r2(ca / cl)} to ${r2(x / y)}.`),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cl = NaN, a = NaN] = amounts(q);
    const m = MOVES.find((v) => q.prompt.text.includes(v[0](rupees(a))));
    if (!m) return '';
    const after = (ca + m[1] * a) / (cl + m[2] * a) - ca / cl;
    return moveText(Math.abs(after) < 1e-9 ? 0 : after, m[1] - m[2]);
  },
});

const reachTarget = figureTemplate({
  id: 'F10.sum-that-brings-the-target-ratio',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pays = rng.bool();
    const target = rng.pick(pays ? [1.75, 2, 2.25, 2.5] : [1.25, 1.5, 1.6]);
    const x = 10_000 * rng.int(6, 30);
    const left = 20_000 * rng.int(8, 30);
    // After the deal current liabilities are `left` and the ratio is the target.
    const cl = pays ? left + x : left - x;
    const ca = pays ? target * left + x : target * left - x;
    if (cl < 100_000 || !whole(ca) || ca <= 1.1 * cl) return null;
    const co = pickCompany(rng);
    return {
      text: pays
        ? `${co} has current assets of ${rupees(ca)} and current liabilities of ${rupees(cl)}. Before the year ends it wants a current ratio of ${target}:1. How much should it pay to its creditors from its bank balance to get there?`
        : `${co} has current assets of ${rupees(ca)} and current liabilities of ${rupees(cl)}. Its lender insists that the current ratio must not fall below ${target}:1. How much more can it borrow on a short-term loan, if the money is spent on stock?`,
      hints: ['The same sum changes both current assets and current liabilities.'],
      working: [
        { title: 'Write the ratio after the deal', text: `(${rupees(ca)} ${pays ? '−' : '+'} x) ÷ (${rupees(cl)} ${pays ? '−' : '+'} x) = ${target}` },
        { title: 'Solve', text: pays ? `x = (${target} × ${rupees(cl)} − ${rupees(ca)}) ÷ (${target} − 1) = ${rupees(x)}` : `x = (${rupees(ca)} − ${target} × ${rupees(cl)}) ÷ (${target} − 1) = ${rupees(x)}` },
      ],
      explanation: `After the deal the figures are ${rupees(target * left)} and ${rupees(left)}, a ratio of ${target}:1.`,
      answer: x,
      errors: [
        err(Math.abs(ca / target - cl), 'Changed the liabilities and left the assets as they were.', pays ? 'The payment takes the same sum out of the bank.' : 'The stock bought with the loan adds the same sum to current assets.', true),
        err(Math.abs(target * cl - ca), 'Changed the assets and left the liabilities as they were.', 'The same sum moves on both sides.'),
        err(Math.abs(target * cl - ca) / target, 'Divided by the target ratio.', `Both sides move, so divide by the target less 1, which is ${r2(target - 1)}.`),
        err(ca - cl, 'Gave the working capital.', 'Working capital does not change in this deal. The question asks for the sum that moves.'),
        err(Math.abs(target * cl - ca) / (target + 1), 'Divided by the target plus 1.', 'Assets and liabilities move the same way, so divide by the target less 1.'),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cl = NaN] = amounts(q);
    const t = grab(q, /([\d.]+):1/);
    return Math.abs((t * cl - ca) / (t - 1));
  },
});

const threeDeals = figureTemplate({
  id: 'F10.ratio-after-three-deals',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const u = 10_000;
    const [ca, cl] = [u * rng.int(70, 140), u * rng.int(35, 70)];
    const machine = u * rng.step(20, 50, 5);
    const down = (machine * 20) / 100;
    const goods = u * rng.int(12, 30);
    const loan = u * rng.int(5, goods / u - 4);
    const dividend = u * rng.int(4, 12);
    const [x, y] = [ca - down + goods - (goods - loan) - dividend, cl + loan - dividend];
    if (x / y < 1.05 || x / y > 3 || Math.abs(x / y - ca / cl) < 0.05) return null;
    return {
      text: `${pickCompany(rng)} has current assets of ${rupees(ca)} and current liabilities of ${rupees(cl)}. Three deals follow:\n1. A machine is bought for ${rupees(machine)}. The company pays 20% now and borrows the rest from a bank for five years.\n2. Goods costing ${rupees(goods)} are bought. A three-month bank loan pays ${rupees(loan)} of it and the company pays the rest.\n3. A dividend of ${rupees(dividend)}, already among the current liabilities, is paid.\nWhat is the current ratio now?`,
      conventions: ['The first instalment of the five-year loan falls due after more than a year.'],
      hints: ['Take each deal by itself, and write its effect on both sides.'],
      working: [
        { title: 'Machine', text: `Current assets fall by ${rupees(down)}. The loan is long-term.` },
        { title: 'Goods', text: `Stock ${rupees(goods)} comes in and ${rupees(goods - loan)} of cash goes out, a rise of ${rupees(loan)}. Current liabilities rise by ${rupees(loan)}.` },
        { title: 'Dividend', text: `Both sides fall by ${rupees(dividend)}.` },
        { title: 'Current ratio', text: `${rupees(x)} ÷ ${rupees(y)} = ${RATIO.text(x / y)}` },
      ],
      explanation: `Current assets are now ${rupees(x)} and current liabilities ${rupees(y)}.`,
      answer: x / y,
      errors: [
        err(x / (y + dividend), 'Left the dividend among the liabilities after it was paid.', 'The payment clears a current liability.', true),
        err((x + down) / y, 'Left out the part of the machine paid in cash.', 'The company pays 20% from its bank balance.'),
        err(x / (y + machine - down), 'Counted the five-year loan as a current liability.', 'No part of it falls due within a year.'),
        err((x - loan) / y, 'Took the whole cost of the goods as paid in cash.', 'The short-term loan pays part of it.'),
        err(ca / cl, 'Gave the ratio before the three deals.', 'Each deal changes at least one side.'),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cl = NaN, machine = NaN, , loan = NaN, dividend = NaN] = amounts(q);
    return (ca - machine * 0.2 + loan - dividend) / (cl + loan - dividend);
  },
});

// ---------------------------------------------------------------- c4: long-term solvency and cover

const debtEquity = figureTemplate({
  id: 'F10.debt-equity-from-balances',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const u = 100_000;
    const [equity, preference, reserves, loss] = [u * rng.int(8, 25), u * rng.int(2, 6), u * rng.int(3, 9), u * rng.int(1, 3)];
    const own = equity + preference + reserves - loss;
    const ratio = rng.step(0.4, 1.6, 0.05);
    const debt = own * ratio;
    const debentures = u * Math.round((debt * 0.6) / u);
    const loan = debt - debentures;
    const creditors = u * rng.int(3, 9);
    if (!whole(debentures, loan)) return null;
    return {
      text: `Work out the debt-equity ratio of ${pickCompany(rng)} from these balances.`,
      tables: [money([['Equity share capital', equity], ['Preference share capital', preference], ['General reserve', reserves], ['Loss carried forward', loss], ['Debentures', debentures], ['Bank loan repayable after three years', loan], ['Trade creditors', creditors]], ['Balance', 'Amount'])],
      conventions: ['Debt means long-term borrowings. Equity means all the funds of shareholders, preference shares included.'],
      hints: ['Does a loss carried forward add to the funds of shareholders?'],
      working: [
        { title: 'Shareholders’ funds', text: `${rupees(equity)} + ${rupees(preference)} + ${rupees(reserves)} − ${rupees(loss)} = ${rupees(own)}` },
        { title: 'Long-term debt', text: `${rupees(debentures)} + ${rupees(loan)} = ${rupees(debt)}` },
        { title: 'Debt-equity ratio', text: `${rupees(debt)} ÷ ${rupees(own)} = ${RATIO.text(ratio)}` },
      ],
      explanation: `Lenders have put in ₹ ${toDecimals(ratio, 2)} for each rupee of the shareholders.`,
      answer: ratio,
      errors: [
        err((debt + creditors) / own, 'Counted the trade creditors as debt.', 'The question defines debt as long-term borrowings.', true),
        err(debt / (own + loss), 'Forgot to deduct the loss.', 'A loss carried forward has already used up part of the shareholders’ funds.'),
        err((debt + preference) / (own - preference), 'Moved the preference shares to debt.', 'The question counts them with the shareholders’ funds.'),
        err(debt / (equity + preference), 'Took the share capital only.', 'Reserves belong to the shareholders too.'),
        err(debentures / own, 'Left out the bank loan.', 'It is repayable after three years, so it is long-term debt.'),
      ],
    };
  },
  check: (q) => (val(q, 'Debentures') + val(q, 'Bank loan repayable after three years')) / (val(q, 'Equity share capital') + val(q, 'Preference share capital') + val(q, 'General reserve') - val(q, 'Loss carried forward')),
});

const debtService = figureTemplate({
  id: 'F10.debt-service-cover',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const [interest, instalment, depreciation] = [10_000 * rng.int(8, 30), 10_000 * rng.int(15, 50), 10_000 * rng.int(10, 35)];
    const cover = rng.step(1.2, 2.6, 0.05);
    const profit = cover * (interest + instalment) - interest - depreciation;
    if (!whole(profit) || profit < 100_000) return null;
    const all = profit + depreciation + interest;
    return {
      text: `A bank wants to know how well ${pickCompany(rng)} can service its term loan. What is the debt service coverage ratio of the year?`,
      tables: [money([['Profit after tax', profit], ['Depreciation charged', depreciation], ['Interest on the term loan', interest], ['Loan instalment repaid in the year', instalment]], ['For the year', 'Amount'])],
      conventions: ['The cash earned is taken as profit after tax with depreciation and interest on the loan added back.'],
      hints: ['What does the company have to pay the bank in a year?'],
      working: [
        { title: 'Earned for the lender', text: `${rupees(profit)} + ${rupees(depreciation)} + ${rupees(interest)} = ${rupees(all)}` },
        { title: 'Due to the lender', text: `${rupees(interest)} + ${rupees(instalment)} = ${rupees(interest + instalment)}` },
        { title: 'Cover', text: `${rupees(all)} ÷ ${rupees(interest + instalment)} = ${TIMES.text(cover)}` },
      ],
      explanation: `The company earned ${r2(cover)} times what it had to pay on the loan.`,
      answer: cover,
      errors: [
        err((profit + depreciation) / (interest + instalment), 'Did not add back the interest.', 'Interest was deducted before this profit was struck, though it was earned and is part of what must be paid.', true),
        err((profit + interest) / (interest + instalment), 'Left out the depreciation.', 'Depreciation uses no cash, so the money is there to pay the lender.'),
        err(all / instalment, 'Compared with the instalment only.', 'The lender must get the interest as well.'),
        err(all / interest, 'Compared with the interest only.', 'That is a form of interest cover. Debt service includes the instalment.'),
        err(profit / (interest + instalment), 'Took the profit after tax as it stands.', 'Add back depreciation and interest first.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return (v('Profit after tax') + v('Depreciation charged') + v('Interest on the term loan')) / (v('Interest on the term loan') + v('Loan instalment repaid in the year'));
  },
});

const roomForLoan = figureTemplate({
  id: 'F10.largest-new-loan-within-the-cover',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [rate, old] = [rng.pick([8, 10, 12.5]), rng.pick([9, 10, 12])];
    const loan = 100_000 * rng.int(4, 24);
    const present = 100_000 * rng.int(5, 20);
    const cover = rng.pick([3, 4, 5]);
    const [now, extra] = [(present * old) / 100, (loan * rate) / 100];
    const profit = cover * (now + extra);
    const tax = rng.pick([25, 30]);
    const after = ((profit - now) * (100 - tax)) / 100;
    if (!whole(now, extra, after)) return null;
    return {
      text: `${pickCompany(rng)} has a loan of ${rupees(present)} at ${old}%. Its profit after interest and after tax at ${tax}% is ${rupees(after)}. A lender will give a new loan at ${rate}% as long as profit before interest and tax still covers all interest ${cover} times. What is the largest new loan it can get?`,
      conventions: ['Profit before interest and tax is taken to stay as it is.'],
      hints: ['Go back from profit after tax to profit before interest and tax.', 'How much interest in all can that profit cover?'],
      working: [
        { title: 'Profit before interest and tax', text: `${rupees(after)} ÷ ${100 - tax}% = ${rupees(profit - now)}, plus interest ${rupees(now)} = ${rupees(profit)}` },
        { title: 'Interest allowed', text: `${rupees(profit)} ÷ ${cover} = ${rupees(profit / cover)}, of which ${rupees(now)} is used, so ${rupees(extra)} is left` },
        { title: 'New loan', text: `${rupees(extra)} ÷ ${rate}% = ${rupees(loan)}` },
      ],
      explanation: `The profit can carry ${rupees(profit / cover)} of interest. The new loan may add ${rupees(extra)} of it.`,
      answer: loan,
      errors: [
        err((((profit - now) / cover - now) * 100) / rate, 'Did not add back the interest.', 'Cover is measured from profit before interest and tax.', true),
        err((profit / cover * 100) / rate, 'Left out the interest on the present loan.', 'It uses up part of what the profit can cover.'),
        err((((after + now) / cover - now) * 100) / rate, 'Did not add back the tax.', 'Interest is paid before tax, so cover is measured before tax.'),
        err((extra * 100) / old, 'Used the rate of the present loan.', `The new loan carries ${rate}%.`),
        err(loan + present, 'Gave all the loans together.', 'The question asks for the new loan.'),
      ],
    };
  },
  check: (q) => {
    const [present = NaN, after = NaN] = amounts(q);
    const [old = NaN, tax = NaN, rate = NaN] = percents(q);
    const now = (present * old) / 100;
    return (((after / (1 - tax / 100) + now) / grab(q, /interest (\d) times/) - now) / rate) * 100;
  },
});

// ---------------------------------------------------------------- c5: activity

const stockTurnover = figureTemplate({
  id: 'F10.stock-turnover-from-sales',
  conceptId: 'c5',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const gp = rng.pick([20, 25, 30, 40]);
    const turns = rng.step(3, 9, 0.5);
    const mean = 20_000 * rng.int(6, 20);
    const gap = 10_000 * rng.int(2, 5) * (rng.bool() ? 1 : -1);
    const [open, close] = [mean - gap, mean + gap];
    const cost = turns * mean;
    const sales = (cost * 100) / (100 - gp);
    if (!whole(sales, open)) return null;
    return {
      text: `Sales of ${pickCompany(rng)} for the year were ${rupees(sales)}, with a gross profit of ${gp}% on sales. Stock was ${rupees(open)} at the start and ${rupees(close)} at the end. What is the stock turnover ratio?`,
      conventions: ['The ratio is taken on cost of goods sold and average stock.'],
      hints: ['Stock is valued at cost, so what should it be compared with?'],
      working: [
        { title: 'Cost of goods sold', text: `${100 - gp}% of ${rupees(sales)} = ${rupees(cost)}` },
        { title: 'Average stock', text: `(${rupees(open)} + ${rupees(close)}) ÷ 2 = ${rupees(mean)}` },
        { title: 'Stock turnover', text: `${rupees(cost)} ÷ ${rupees(mean)} = ${TIMES.text(turns)}` },
      ],
      explanation: `The average stock was sold and replaced ${r2(turns)} times in the year.`,
      answer: turns,
      errors: [
        err(sales / mean, 'Used sales.', 'Sales include profit, while stock is at cost.', true),
        err(cost / close, 'Used the closing stock.', 'The question asks for average stock.'),
        err(cost / (open + close), 'Added the two stocks but did not halve them.', 'The average is half of the sum.'),
        err((sales * gp) / 100 / mean, 'Used the gross profit.', 'Take the profit off sales to get the cost of goods sold.'),
        err(cost / open, 'Used the opening stock.', 'The question asks for average stock.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, open = NaN, close = NaN] = amounts(q);
    return (sales * (1 - (percents(q)[0] ?? NaN) / 100)) / average(open, close);
  },
});

const collection = figureTemplate({
  id: 'F10.average-collection-period',
  conceptId: 'c5',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const days = rng.int(28, 80);
    const mean = 1000 * days * rng.int(3, 9);
    const credit = (mean * 365) / days;
    const cash = rng.pick([10, 20, 25, 40]);
    const sales = (credit * 100) / (100 - cash);
    const bills = 1000 * rng.int(10, 30);
    const gap = 1000 * rng.int(8, 30);
    const [open, close] = [mean - gap - bills, mean + gap - bills];
    const doubtful = 1000 * rng.int(3, 9);
    if (!whole(sales) || open < 40_000 || close > 5 * open) return null;
    return {
      text: `${pickCompany(rng)} made sales of ${rupees(sales)} in the year, ${cash}% of them for cash. For how many days, on average, did customers owe the company?`,
      tables: [table(['Balance', 'Start of year', 'End of year'], [['Debtors, before provision', rupees(open), rupees(close)], ['Provision for doubtful debts', rupees(doubtful), rupees(doubtful)], ['Bills receivable', rupees(bills), rupees(bills)]])],
      conventions: ['Use average receivables, bills included, before any provision for doubtful debts. A year has 365 days.'],
      hints: ['Cash customers never owe anything.'],
      working: [
        { title: 'Credit sales', text: `${100 - cash}% of ${rupees(sales)} = ${rupees(credit)}` },
        { title: 'Average receivables', text: `(${rupees(open + bills)} + ${rupees(close + bills)}) ÷ 2 = ${rupees(mean)}` },
        { title: 'Collection period', text: `${rupees(mean)} × 365 ÷ ${rupees(credit)} = ${days} days` },
      ],
      explanation: `Customers on credit take about ${days} days to pay.`,
      answer: days,
      errors: [
        err(period(mean, sales, 365), 'Used all sales.', 'Only credit sales create debtors.', true),
        err(period(mean - bills, credit, 365), 'Left out the bills receivable.', 'A customer who accepts a bill has still not paid.'),
        err(period(close + bills, credit, 365), 'Used the closing balance.', 'The question asks for the average.'),
        err(period(mean - doubtful, credit, 365), 'Deducted the provision for doubtful debts.', 'The question takes receivables before the provision.'),
        err(period(mean, (sales * cash) / 100, 365), 'Used the cash sales.', 'Cash sales are never owed.'),
      ],
    };
  },
  check: (q) => {
    const all = [1, 2].reduce((s, c) => s + val(q, 'Debtors, before provision', c) + val(q, 'Bills receivable', c), 0);
    return ((all / 2) * 365 * 100) / ((amounts(q)[0] ?? NaN) * (100 - (percents(q)[0] ?? NaN)));
  },
});

const paying = figureTemplate({
  id: 'F10.time-taken-to-pay-suppliers',
  conceptId: 'c5',
  difficulty: 'medium',
  format: MONTHS_LONG,
  build(rng) {
    const months = rng.step(1, 3.5, 0.5);
    const monthly = 10_000 * rng.int(6, 24);
    const purchases = 12 * monthly;
    const owed = months * monthly;
    const bills = 5000 * rng.int(3, 8);
    const rise = 10_000 * rng.int(6, 18) * (rng.bool(0.7) ? 1 : -1);
    const open = 10_000 * rng.int(20, 40);
    const cost = purchases - rise;
    if (owed - bills < 30_000 || cost <= 0) return null;
    return {
      text: `${pickCompany(rng)} sells goods that it buys. How many months, on average, does it take to pay its suppliers?`,
      tables: [money([['Cost of goods sold', cost], ['Opening stock', open], ['Closing stock', open + rise], ['Closing creditors', owed - bills], ['Closing bills payable', bills]], ['For the year', 'Amount'])],
      conventions: ['All purchases are on credit. Use the closing balances of creditors and bills payable. Take months to one decimal place.'],
      hints: ['Creditors arise from purchases. How much was bought?'],
      working: [
        { title: 'Purchases', text: `${rupees(cost)} + ${rupees(open + rise)} − ${rupees(open)} = ${rupees(purchases)}` },
        { title: 'Owed to suppliers', text: `${rupees(owed - bills)} + ${rupees(bills)} = ${rupees(owed)}` },
        { title: 'Time taken', text: `${rupees(owed)} × 12 ÷ ${rupees(purchases)} = ${MONTHS_LONG.text(months)}` },
      ],
      explanation: `The company owes its suppliers for ${r2(months)} ${months === 1 ? 'month' : 'months'} of purchases.`,
      answer: months,
      errors: [
        err(period(owed - bills, purchases, 12), 'Left out the bills payable.', 'A bill accepted for goods is money still owed to a supplier.', true),
        err(period(owed, purchasesOf(cost, open + rise, open), 12), 'Took the change in stock the wrong way.', 'If stock has risen, more was bought than was sold.'),
        err(period(owed, cost, 12), 'Used cost of goods sold.', 'Stock changed in the year, so purchases differ from the goods sold.'),
        err(period(owed + open + rise, purchases, 12), 'Added the closing stock to the sum owed.', 'Only creditors and bills payable are owed.'),
        err(purchases / owed, 'Gave the turnover and called it months.', 'Divide 12 months by the turnover to get the time.'),
      ],
    };
  },
  check: (q) => (12 * (val(q, 'Closing creditors') + val(q, 'Closing bills payable'))) / (val(q, 'Cost of goods sold') + val(q, 'Closing stock') - val(q, 'Opening stock')),
});

const longerInStock = figureTemplate({
  id: 'F10.days-longer-in-stock',
  conceptId: 'c5',
  difficulty: 'complex',
  format: DAYS,
  build(rng) {
    const [d1, more] = [rng.int(30, 60), rng.int(8, 32)];
    const d2 = d1 + more;
    const [g1, g2] = [rng.pick([20, 25, 30]), rng.pick([20, 25, 40])];
    const [c1, c2] = [3600 * 100 * rng.int(4, 12), 3600 * 100 * rng.int(4, 12)];
    const [s1, s2] = [(c1 * d1) / 360, (c2 * d2) / 360];
    const [v1, v2] = [(c1 * 100) / (100 - g1), (c2 * 100) / (100 - g2)];
    if (!whole(v1, v2) || g1 === g2 || c2 < c1 || v2 > 2 * v1) return null;
    return {
      text: `The manager of ${pickCompany(rng)} says that goods move as fast as ever. How many days longer did goods stay in stock this year than last year?`,
      tables: [table(['Particulars', 'Last year', 'This year'], [['Sales', rupees(v1), rupees(v2)], ['Gross profit on sales', `${g1}%`, `${g2}%`], ['Average stock', rupees(s1), rupees(s2)]])],
      conventions: ['Days in stock are taken on cost of goods sold. A year has 360 days.'],
      hints: ['Find the cost of goods sold of each year first.'],
      working: [
        { title: 'Last year', text: `${rupees(s1)} × 360 ÷ ${rupees(c1)} = ${d1} days` },
        { title: 'This year', text: `${rupees(s2)} × 360 ÷ ${rupees(c2)} = ${d2} days` },
        { title: 'Longer by', text: `${d2} − ${d1} = ${more} days` },
      ],
      explanation: `Goods stayed ${d2} days against ${d1}, so stock moves more slowly and not as fast as ever.`,
      answer: more,
      errors: [
        err(period(s2, v2, 360) - period(s1, v1, 360), 'Compared the stock with sales.', 'Stock is at cost and sales are not. The margin changed too, so sales mislead.', true),
        err(d2, 'Gave the days of this year.', 'The question asks for the difference between the years.'),
        err(d1, 'Gave the days of last year.', 'The question asks for the difference between the years.'),
        err(period(s2 - s1, c2, 360), 'Compared the rise in stock with this year’s cost.', 'Work out the days of each year, then take the difference.'),
        err(period(s2, c2, 360) - period(s1, v1, 360), 'Used cost for one year and sales for the other.', 'Both years must be on the same basis.'),
      ],
    };
  },
  check: (q) => {
    const d = (c: number) => (val(q, 'Average stock', c) * 360) / (val(q, 'Sales', c) * (1 - val(q, 'Gross profit on sales', c) / 100));
    return d(2) - d(1);
  },
});

// ---------------------------------------------------------------- c6: profit ratios and returns

const capitalReturn = figureTemplate({
  id: 'F10.return-on-capital-employed',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const u = 100_000;
    const [capital, reserves, debentures] = [u * rng.int(8, 20), u * rng.int(3, 10), u * rng.int(4, 12)];
    const employed = capital + reserves + debentures;
    const [rate, tax] = [rng.pick([8, 10, 12]), rng.pick([25, 30])];
    const pct = rng.int(14, 26);
    const profit = (employed * pct) / 100;
    const interest = (debentures * rate) / 100;
    const after = ((profit - interest) * (100 - tax)) / 100;
    const creditors = u * rng.int(3, 8);
    if (!whole(interest, after)) return null;
    return {
      text: `${pickCompany(rng)} earned ${rupees(after)} after tax at ${tax}%. Its balance sheet shows the balances below. What was its return on capital employed, before tax?`,
      tables: [money([['Share capital', capital], ['Reserves', reserves], [`${rate}% Debentures`, debentures], ['Current liabilities', creditors]], ['Balance at the end of the year', 'Amount'])],
      conventions: ['Capital employed is shareholders’ funds and long-term loans at the end of the year. The debentures stood all year.'],
      hints: ['Which profit is earned for both the shareholders and the lenders?'],
      working: [
        { title: 'Profit before tax', text: `${rupees(after)} ÷ ${100 - tax}% = ${rupees(profit - interest)}` },
        { title: 'Before interest too', text: `${rupees(profit - interest)} + ${rupees(interest)} = ${rupees(profit)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(employed)} = ${pct}%` },
      ],
      explanation: 'Capital employed includes the debentures, so the profit must be taken before the interest on them.',
      answer: pct,
      errors: [
        err(((profit - interest) / employed) * 100, 'Used profit after interest.', 'The lenders’ money is in the capital employed, so their interest must be in the profit.', true),
        err(((after + interest) / employed) * 100, 'Did not add back the tax.', 'The question asks for the return before tax.'),
        err((profit / (employed + creditors)) * 100, 'Used total assets.', 'Current liabilities are not part of capital employed.'),
        err((profit / (capital + reserves)) * 100, 'Used the shareholders’ funds only.', 'Capital employed includes long-term loans.'),
        err((after / (capital + reserves)) * 100, 'Gave the return on shareholders’ funds.', 'That ratio takes profit after tax and leaves out the loans.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [s, r, d] = rows.map((x) => val(q, x[0] as string)) as [number, number, number];
    const rate = Number(/^(\d+)%/.exec(rows[2]?.[0] ?? '')?.[1]);
    return (((amounts(q)[0] ?? NaN) / (1 - (percents(q)[0] ?? NaN) / 100) + (d * rate) / 100) / (s + r + d)) * 100;
  },
});

const equityReturn = figureTemplate({
  id: 'F10.return-on-equity-shareholders-funds',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const u = 100_000;
    const [equity, reserves, preference] = [u * rng.int(8, 24), u * rng.int(4, 14), u * rng.int(2, 6)];
    const rate = rng.pick([8, 9, 10, 12]);
    const pct = rng.int(12, 24);
    const dividend = (preference * rate) / 100;
    const profit = ((equity + reserves) * pct) / 100 + dividend;
    if (!whole(profit, dividend)) return null;
    return {
      text: `${pickCompany(rng)} made a profit after tax of ${rupees(profit)}. What return did it earn on the funds of its **equity** shareholders?`,
      tables: [money([['Equity share capital', equity], [`${rate}% Preference share capital`, preference], ['Reserves', reserves]], ['Balance', 'Amount'])],
      conventions: ['Use the balances given. Reserves belong to the equity shareholders.'],
      hints: ['Whose dividend comes first?'],
      working: [
        { title: 'Earned for equity', text: `${rupees(profit)} − ${rate}% of ${rupees(preference)} = ${rupees(profit - dividend)}` },
        { title: 'Equity funds', text: `${rupees(equity)} + ${rupees(reserves)} = ${rupees(equity + reserves)}` },
        { title: 'Return', text: `${rupees(profit - dividend)} ÷ ${rupees(equity + reserves)} = ${pct}%` },
      ],
      explanation: 'The preference dividend is not earned for the equity shareholders, and the preference capital is not their money.',
      answer: pct,
      errors: [
        err((profit / (equity + reserves)) * 100, 'Did not deduct the preference dividend.', 'It has to be met before anything belongs to the equity shareholders.', true),
        err(((profit - dividend) / equity) * 100, 'Left out the reserves.', 'Profit kept back is money of the equity shareholders as well.'),
        err((profit / (equity + reserves + preference)) * 100, 'Gave the return on all shareholders’ funds.', 'The question asks for the equity shareholders only.'),
        err(((profit - dividend) / (equity + reserves + preference)) * 100, 'Counted the preference capital among the equity funds.', 'It belongs to the preference shareholders.'),
        err((profit / equity) * 100, 'Used the whole profit and the share capital only.', 'Deduct the preference dividend, and add the reserves.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const pref = rows[1]?.[0] ?? '';
    return (((amounts(q)[0] ?? NaN) - (val(q, pref) * Number(/^\d+/.exec(pref)?.[0])) / 100) / (val(q, 'Equity share capital') + val(q, 'Reserves'))) * 100;
  },
});

const afterProject = figureTemplate({
  id: 'F10.return-after-a-loan-funded-project',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const u = 100_000;
    const [equity, loan] = [u * rng.int(20, 45), u * rng.int(8, 20)];
    const [roce, rate, tax] = [rng.int(15, 24), rng.pick([9, 10, 12]), rng.pick([25, 30])];
    const project = u * rng.int(5, 15);
    const yieldPct = rng.int(rate - 3, rate + 9);
    if (yieldPct === rate) return null;
    const [now, extra] = [((equity + loan) * roce) / 100, (project * yieldPct) / 100];
    const share = (before: number, borrowed: number) => ((before - (borrowed * rate) / 100) * (100 - tax)) / equity;
    const answer = share(now + extra, loan + project);
    if (share(now, loan) - answer === 0) return null;
    return {
      text: `${pickCompany(rng)} has shareholders’ funds of ${rupees(equity)} and a ${rate}% loan of ${rupees(loan)}. It earns ${roce}% before interest and tax on this capital. It will borrow ${rupees(project)} more at ${rate}% for a project that earns ${yieldPct}% before interest and tax. What will be the return on shareholders’ funds after tax at ${tax}%?`,
      conventions: ['Shareholders’ funds are taken as they stand now. Give the return to two decimal places.'],
      hints: ['Work down: profit before interest, interest on both loans, tax.'],
      working: [
        { title: 'Before interest and tax', text: `${roce}% of ${rupees(equity + loan)} + ${yieldPct}% of ${rupees(project)} = ${rupees(now + extra)}` },
        { title: 'Less interest', text: `${rate}% of ${rupees(loan + project)} = ${rupees(((loan + project) * rate) / 100)}` },
        { title: 'After tax', text: `${100 - tax}% of ${rupees(now + extra - ((loan + project) * rate) / 100)} = ${rupees((answer * equity) / 100)}` },
        { title: 'Return', text: `${rupees((answer * equity) / 100)} ÷ ${rupees(equity)} = ${PERCENT.text(answer)}` },
      ],
      explanation: `The project earns ${yieldPct}% on money that costs ${rate}%, so the return of the shareholders goes ${yieldPct > rate ? 'up' : 'down'} from ${PERCENT.text(share(now, loan))}.`,
      answer,
      errors: [
        err(share(now + extra, loan), 'Left out the interest on the new loan.', 'The project is paid for with borrowed money, which has a cost.', true),
        err(share(now, loan), 'Gave the return without the project.', 'Its profit and its interest both change the figure.'),
        err((answer * 100) / (100 - tax), 'Forgot the tax.', 'The question asks for the return after tax.'),
        err((answer * equity) / (equity + project), 'Added the new loan to the shareholders’ funds.', 'The money comes from a lender.'),
        err(((now + extra) / (equity + loan + project)) * 100, 'Gave the return on capital employed.', 'The question asks for the return on shareholders’ funds.'),
      ],
    };
  },
  check: (q) => {
    const [e = NaN, l = NaN, p = NaN] = amounts(q);
    const [rate = NaN, roce = NaN, , y = NaN, tax = NaN] = percents(q);
    return (((e + l) * roce + p * y - (l + p) * rate) * (100 - tax)) / 100 / e;
  },
});

// ---------------------------------------------------------------- c7: the share

const sharePrice = figureTemplate({
  id: 'F10.price-from-the-pe-ratio',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const u = 100_000;
    const [equity, preference] = [u * rng.int(6, 20), u * rng.int(2, 6)];
    const rate = rng.pick([8, 9, 10, 12]);
    const shares = equity / 10;
    const eps = rng.step(3, 9, 0.5);
    const pe = rng.int(8, 22);
    const dividend = (preference * rate) / 100;
    const profit = eps * shares + dividend;
    const answer = eps * pe;
    if (!whole(profit)) return null;
    return {
      text: `${pickCompany(rng)} has equity shares of ₹ 10 each worth ${rupees(equity)} and ${rate}% preference shares worth ${rupees(preference)}, both at face value. Profit after tax is ${rupees(profit)}. Shares of similar companies sell at ${pe} times their earnings. At that ratio, what is the price of one equity share?`,
      hints: ['First find what each equity share earned.'],
      working: [
        { title: 'Earned for equity', text: `${rupees(profit)} − ${rupees(dividend)} = ${rupees(profit - dividend)}` },
        { title: 'Earnings per share', text: `${rupees(profit - dividend)} ÷ ${count(shares)} shares = ${PAISE.text(eps)}` },
        { title: 'Price', text: `${PAISE.text(eps)} × ${pe} = ${PAISE.text(answer)}` },
      ],
      explanation: `A price-earnings ratio of ${pe} means that buyers pay ${pe} rupees for one rupee of yearly earnings.`,
      answer,
      errors: [
        err((profit / shares) * pe, 'Did not deduct the preference dividend.', 'Earnings per share are what is left for the equity shares.', true),
        err(10 * pe, 'Multiplied the face value.', 'The ratio is applied to earnings and not to the face value.'),
        err(((profit - dividend) / (shares + preference / 10)) * pe, 'Counted the preference shares as well.', 'Divide by the number of equity shares only.'),
        err(((profit + dividend) / shares) * pe, 'Added the preference dividend to the profit.', 'It goes to other shareholders, so it is taken off.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, equity = NaN, preference = NaN, profit = NaN] = amounts(q);
    return ((profit - (preference * (percents(q)[0] ?? NaN)) / 100) / (equity / face)) * grab(q, /sell at (\d+) times/);
  },
});

const threeFactors = figureTemplate({
  id: 'F10.return-on-equity-in-three-factors',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const margin = rng.step(3, 12, 0.5);
    const turnover = rng.pick([0.8, 1.2, 1.25, 1.5, 1.6, 2, 2.4]);
    const owed = rng.pick([20, 25, 40, 60, 75]);
    const onAssets = margin * turnover;
    const answer = (100 * onAssets) / (100 - owed);
    if (answer < 6 || answer > 40) return null;
    const own = 100 - owed;
    return {
      text: `${pickCompany(rng)} earns ${margin}% after tax on its sales. Its sales are ${turnover} times its total assets. All that it owes, long-term and current, comes to ${owed}% of total assets. What is its return on equity?`,
      conventions: ['There are no preference shares. Return on equity is profit after tax on shareholders’ funds.'],
      hints: ['First find the profit on ₹ 100 of assets. Then ask how much of the ₹ 100 belongs to the shareholders.'],
      working: [
        { title: 'Profit on ₹ 100 of assets', text: `${margin}% × ${turnover} = ${PERCENT.text(onAssets)}` },
        { title: 'Shareholders’ part of the assets', text: `100% − ${owed}% = ${own}%` },
        { title: 'Return on equity', text: `${r2(onAssets)} ÷ ${own} × 100 = ${PERCENT.text(answer)}` },
      ],
      explanation: `Return on equity = net margin × asset turnover × (total assets ÷ equity). The last factor is ${r2(100 / own)} here: loans and creditors carry a part of the assets, so the return on equity is above the return on assets.`,
      answer,
      errors: [
        err(onAssets, 'Gave the return on total assets.', `Shareholders gave only ${own}% of the assets, and the whole profit after tax is theirs.`, true),
        err((onAssets * own) / 100, 'Multiplied by the share of the owners.', 'A smaller share of the owners raises their return, so divide by it.'),
        err((100 * onAssets) / owed, 'Divided by what is owed.', `The shareholders’ part is the other ${own}%.`),
        err((100 * margin) / own, 'Left out the turnover of the assets.', 'The margin is earned on sales, and sales are not equal to assets.'),
        err((onAssets * (100 + owed)) / 100, 'Raised the return by the share of what is owed.', 'The factor is total assets over equity.'),
      ],
    };
  },
  check: (q) => {
    const [margin = NaN, owed = NaN] = percents(q);
    return (margin * grab(q, /sales are ([\d.]+) times/)) / (1 - owed / 100);
  },
});

const dividendYield = figureTemplate({
  id: 'F10.yield-from-payout-and-pe',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const pe = rng.pick([8, 10, 12.5, 16, 20, 25]);
    const payout = rng.step(20, 70, 5);
    const [answer, eps] = [payout / pe, rng.int(4, 20)];
    if (payout === 50 || answer < 1) return null;
    return {
      text: `Shares of ${pickCompany(rng)} sell at ${pe} times earnings per share, which are ${rupees(eps)}. The company pays out ${payout}% of its earnings as dividend. What is the dividend yield?`,
      conventions: ['Dividend yield is taken on the market price.'],
      hints: ['Find the price and the dividend of one share.'],
      working: [
        { title: 'Market price', text: `${rupees(eps)} × ${pe} = ${PAISE.text(eps * pe)}` },
        { title: 'Dividend per share', text: `${payout}% of ${rupees(eps)} = ${PAISE.text((eps * payout) / 100)}` },
        { title: 'Yield', text: `${PAISE.text((eps * payout) / 100)} ÷ ${PAISE.text(eps * pe)} = ${PERCENT.text(answer)}` },
      ],
      explanation: `The yield is also the payout divided by the price-earnings ratio: ${payout}% ÷ ${pe}. The earnings per share do not matter.`,
      answer,
      errors: [
        err(100 / pe, 'Gave the earnings yield.', 'Only part of the earnings is paid out as dividend.', true),
        err((100 - payout) / pe, 'Used the part of the profit that is kept back.', `The dividend is ${payout}% of earnings, not the rest.`),
        err((payout * eps) / 100, 'Gave the dividend in rupees and called it a percentage.', 'Compare the dividend with the market price.'),
        err((100 * pe) / payout, 'Divided the wrong way round.', 'Put the dividend over the market price.'),
        err(payout / 10, 'Took the dividend on a face value of ₹ 10.', 'The yield is measured on the market price, and no face value is given.'),
      ],
    };
  },
  check: (q) => (percents(q)[0] ?? NaN) / grab(q, /sell at ([\d.]+) times/),
});

const priceToBook = figureTemplate({
  id: 'F10.market-price-to-book-value',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = 100_000;
    const [capital, reserves] = [u * rng.int(8, 20), u * rng.int(4, 26)];
    const shares = capital / 10;
    const goodwill = u * rng.int(1, 3);
    const [payout, yieldPct] = [rng.pick([20, 25, 40, 50]), rng.pick([2, 2.5, 4, 5])];
    const eps = rng.step(3, 9, 0.5);
    const [dividend, price] = [(eps * payout) / 100, (eps * payout) / yieldPct];
    const book = (capital + reserves - goodwill) / shares;
    const answer = price / book;
    if (answer < 0.6 || answer > 6 || Math.abs(price - Math.round(price)) > 1e-9) return null;
    return {
      text: `${pickCompany(rng)} has ${count(shares)} equity shares and no preference shares. It earned ${rupees(eps * shares)} after tax and paid out ${payout}% of it. The shares give a dividend yield of ${yieldPct}% on their market price. How many times its book value is one share worth in the market?`,
      tables: [money([['Equity share capital', capital], ['Reserves', reserves], ['Goodwill, among the assets', goodwill]], ['Balance', 'Amount'])],
      conventions: ['Book value is taken without goodwill. Give the answer to two decimal places.'],
      hints: ['The dividend and the yield give the market price.', 'Book value is what belongs to one share in the balance sheet.'],
      working: [
        { title: 'Dividend per share', text: `${rupees(eps * shares)} ÷ ${count(shares)} × ${payout}% = ${PAISE.text(dividend)}` },
        { title: 'Market price', text: `${PAISE.text(dividend)} ÷ ${yieldPct}% = ${PAISE.text(price)}` },
        { title: 'Book value per share', text: `(${rupees(capital)} + ${rupees(reserves)} − ${rupees(goodwill)}) ÷ ${count(shares)} = ${PAISE.text(book)}` },
        { title: 'Price to book', text: `${PAISE.text(price)} ÷ ${PAISE.text(book)} = ${TIMES.text(answer)}` },
      ],
      explanation: `The market pays ${TIMES.text(answer)} what the balance sheet shows for a share.`,
      answer,
      errors: [
        err(price / ((capital + reserves) / shares), 'Did not deduct the goodwill.', 'The question takes book value without it.', true),
        err(price / 10, 'Compared with the face value.', 'Book value includes the reserves.'),
        err((price * (100 - payout)) / payout / book, 'Used the profit kept back in place of the dividend.', 'Yield is measured on what is paid out.'),
        err(price / ((capital + reserves + goodwill) / shares), 'Added the goodwill to the funds.', 'It is already an asset behind those funds. Here it has to come off.'),
        err(price / (reserves / shares), 'Used the reserves only.', 'Share capital is part of the book value.'),
      ],
    };
  },
  check: (q) => {
    const shares = grab(q, /has ([\d,]+) equity/);
    const [payout = NaN, y = NaN] = percents(q);
    const price = ((amounts(q)[0] ?? NaN) / shares) * (payout / y);
    return (price * shares) / (val(q, 'Equity share capital') + val(q, 'Reserves') - val(q, 'Goodwill, among the assets'));
  },
});

export const figureTemplates: Template[] = [quick, defensive, effect, reachTarget, threeDeals, debtEquity, debtService, roomForLoan, stockTurnover, collection, paying, longerInStock, capitalReturn, equityReturn, threeFactors, afterProject, sharePrice, dividendYield, priceToBook].map((t) => twoMarks(t));

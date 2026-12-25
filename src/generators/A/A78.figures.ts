/**
 * A78 figure templates: rebate on bills discounted, the totals of the schedules, net profit and its appropriation, and items
 * outside the Balance Sheet. Each `check` works the figure again from the printed question.
 */
import { at, daysBetween, discountEarned, dueDate, rebateOnBill } from '@/engine/accounting/bankAccounts';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, err, figureTemplate, grab, readNumber, rupees, sum, val } from '../C/costing.shared';
import { twoMarks } from './company.shared';
import { lakh, lakhs, lk, pickBank } from './A78.shared';

const all = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+)(?: lakh)?/g)].map((m) => readNumber(m[1]));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const YEAR = 'for the year ended 31 March 2026';

// ---------------------------------------------------------------- c3: rebate on bills discounted

const YEAR_END = new Date(Date.UTC(2026, 2, 31));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];
const say = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
const GRACE = 'Each bill has three days of grace. The rate is a rate per year of 365 days.';

const oneBill = figureTemplate({
  id: 'A78.rebate-on-one-bill',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const amount = 73_000 * rng.int(1, 12);
    const rate = rng.pick([8, 9, 10, 11, 12]);
    const left = rng.int(20, 60);
    const total = left + rng.int(25, 60);
    const r = rebateOnBill(amount, rate, left);
    return {
      text: `${pickBank(rng)} discounted a bill of ${rupees(amount)} at ${rate}% a year. On the day of discounting the bill had ${total} days to run. On 31 March 2026, when the year ends, it still has ${left} days to run. What is the rebate on this bill on that date?`,
      conventions: ['Take a year of 365 days.'],
      hints: ['Only the days after the year end count.'],
      working: [{ title: 'Rebate', text: `${lk(amount)} × ${rate}% × ${left} ÷ 365 = ${lk(r)}` }],
      explanation: 'The bank took the discount for the whole life of the bill. The part for the days after 31 March belongs to the next year.',
      answer: r,
      errors: [
        err(rebateOnBill(amount, rate, total), 'Took the discount for the whole life of the bill.', 'Only the unexpired days make the rebate.', true),
        err(rebateOnBill(amount, rate, total - left), 'Took the days that have passed.', 'Discount for those days is income of this year.'),
        err(at(amount, rate) / 12, 'Took one month in place of the days.', 'The question gives the days.'),
      ],
    };
  },
  check: (q) => (all(q)[0]! * grab(q, /at (\d+)%/) * grab(q, /still has (\d+) days/)) / 36_500,
});

const billsAt = (rng: Rng, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const drawn = new Date(Date.UTC(2026, i % 3, rng.int(2, 26)));
    const months = rng.pick([3, 4, 5, 6]);
    const due = dueDate(drawn, months);
    return { amount: 73_000 * rng.int(1, 9), drawn, months, rate: rng.pick([8, 9, 10, 11, 12]), due, left: daysBetween(YEAR_END, due) };
  });
const billTable = (b: ReturnType<typeof billsAt>) => table(['Bill', 'Amount, ₹', 'Drawn in 2026 on', 'Term, months', 'Discount rate a year'], b.map((x, i) => [String(i + 1), lk(x.amount), say(x.drawn), String(x.months), `${x.rate}%`]));
/** Reads the bills back from the table, with dates worked by another road: day by day. */
const rebateOf = (q: McqQuestion) =>
  sum(rowsOf(q).map((r) => {
    const [d, m] = (r[2] ?? '').split(' ');
    const day = Number(d) + 3;
    let left = -Date.UTC(2026, 3, 1) / 86_400_000;
    left += Date.UTC(2026, MONTHS.indexOf(m ?? '') + Number(r[3]), day) / 86_400_000 + 1;
    return (readNumber(r[1]) * readNumber(r[4]) * left) / 36_500;
  }));

const byDates = figureTemplate({
  id: 'A78.rebate-from-due-dates',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const b = billsAt(rng, 2);
    const r = sum(b.map((x) => rebateOnBill(x.amount, x.rate, x.left)));
    return {
      text: `${pickBank(rng)} holds these two discounted bills on 31 March 2026, the end of its year. How much Rebate on Bills Discounted does it carry forward?`,
      tables: [billTable(b)],
      conventions: [GRACE],
      hints: ['Find each due date, with grace. Then count the days after 31 March.'],
      working: b.map((x, i) => ({ title: `Bill ${i + 1}, due on ${say(x.due)}`, text: `${x.left} days after 31 March: ${lk(x.amount)} × ${x.rate}% × ${x.left} ÷ 365 = ${lk(rebateOnBill(x.amount, x.rate, x.left))}` })),
      explanation: 'Discount for the days after the year end is not yet earned. It is a liability on 31 March and income of the next year.',
      answer: r,
      errors: [
        err(sum(b.map((x) => rebateOnBill(x.amount, x.rate, daysBetween(x.drawn, x.due)))), 'Took the whole term of each bill.', 'Discount for the days up to 31 March has been earned.', true),
        err(sum(b.map((x) => rebateOnBill(x.amount, x.rate, x.left - 3))), 'Left out the three days of grace.', 'Each bill falls due three days after its term.'),
        err(sum(b.map((x) => rebateOnBill(x.amount, x.rate, daysBetween(x.drawn, YEAR_END)))), 'Counted the days from drawing to 31 March.', 'These days are over. The rebate is for those to come.'),
      ],
    };
  },
  check: rebateOf,
});

const earned = figureTemplate({
  id: 'A78.discount-earned',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const opening = 2 * rng.int(20, 90);
    const received = 10 * rng.int(60, 200);
    const closing = 2 * rng.int(20, 90);
    if (Math.abs(opening - closing) < 20) return null;
    return {
      text: `${pickBank(rng)} received discount of ${lakh(received)} on bills during the year ended 31 March 2026. Rebate on Bills Discounted was ${lakh(opening)} on 1 April 2025, and is to be ${lakh(closing)} on 31 March 2026. How much discount goes to the Profit and Loss Account, in ₹ lakh?`,
      conventions: ['The discount received has not been adjusted for either rebate.'],
      hints: ['The old rebate has become income. The new one is not yet earned.'],
      working: [{ title: 'Discount earned', text: `${lk(received)} + ${lk(opening)} − ${lk(closing)} = ${lk(discountEarned(opening, received, closing))}` }],
      explanation: 'The opening rebate is discount of last year’s bills for days in this year, so it comes in. The closing rebate goes out.',
      answer: discountEarned(opening, received, closing),
      errors: [
        err(received + closing - opening, 'Added the closing rebate and deducted the opening one.', 'It is the other way round.', true),
        err(received - closing, 'Left out the opening rebate.', 'It belongs to this year.'),
        err(received + opening, 'Left out the closing rebate.', 'Discount for days after 31 March is not yet earned.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]!,
});

const fromBills = figureTemplate({
  id: 'A78.discount-earned-from-open-bills',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const b = billsAt(rng, 2);
    const closing = sum(b.map((x) => rebateOnBill(x.amount, x.rate, x.left)));
    const received = 5000 * rng.int(12, 60);
    const opening = 500 * rng.int(6, 40);
    const ans = discountEarned(opening, received, closing);
    if (ans < 10_000 || Math.abs(opening - closing) < 1500) return null;
    return {
      text: `In the year ended 31 March 2026 ${pickBank(rng)} received discount of ${rupees(received)}. Rebate on Bills Discounted stood at ${rupees(opening)} on 1 April 2025. On 31 March 2026 only the two bills below are open. How much discount is income of the year?`,
      tables: [billTable(b)],
      conventions: [GRACE, 'The discount received has not been adjusted for either rebate.'],
      hints: ['First work out the rebate on the open bills.'],
      working: [
        ...b.map((x, i) => ({ title: `Rebate on bill ${i + 1}, due on ${say(x.due)}`, text: `${lk(x.amount)} × ${x.rate}% × ${x.left} ÷ 365 = ${lk(rebateOnBill(x.amount, x.rate, x.left))}` })),
        { title: 'Discount earned', text: `${lk(received)} + ${lk(opening)} − ${lk(closing)} = ${lk(ans)}` },
      ],
      explanation: 'Discount received, plus the rebate of last year, less the rebate on the bills that are still open.',
      answer: ans,
      errors: [
        err(received + closing - opening, 'Exchanged the two rebates.', 'The opening rebate comes in and the closing one goes out.', true),
        err(received - closing, 'Left out the opening rebate.', 'It is income of this year.'),
        err(received + opening - sum(b.map((x) => rebateOnBill(x.amount, x.rate, daysBetween(x.drawn, x.due)))), 'Deducted the whole discount on the open bills.', 'The part for the days up to 31 March has been earned.'),
        err(received + opening, 'Left out the rebate on the open bills.', 'A part of that discount belongs to the next year.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - rebateOf(q),
});

// ---------------------------------------------------------------- totals of schedules

type SlipLike = [value: number, mistake: string, why: string, key?: true];
interface Line {
  label: string;
  x: number;
  /** 1 counts, −1 is deducted, 0 stands elsewhere. */
  sign: 1 | -1 | 0;
}
const total = (rows: readonly Line[]) => sum(rows.map((r) => r.sign * r.x));
const without = (rows: readonly Line[], label: string) => total(rows.map((r) => (r.label === label ? { ...r, sign: 0 as const } : r)));
const withLine = (rows: readonly Line[], label: string) => total(rows.map((r) => (r.label === label ? { ...r, sign: 1 as const } : r)));
const workingOf = (rows: readonly Line[], title: string) => [{ title, text: `${rows.filter((r) => r.sign).map((r, i) => (i === 0 ? '' : r.sign > 0 ? ' + ' : ' − ') + lk(r.x)).join('')} = ${lk(total(rows))}` }];

/** Which lines belong to a total is written once, by label. The check reads the printed list against it. */
function scheduleTotal(h: { id: string; conceptId: string; difficulty: 'easy' | 'medium'; ask: string; title: string; make(rng: Rng): Line[]; slips(rows: Line[]): SlipLike[]; hint: string; explanation: string; conventions?: string[]; signs: Record<string, 1 | -1> }) {
  return figureTemplate({
    id: h.id,
    conceptId: h.conceptId,
    difficulty: h.difficulty,
    format: COUNT,
    build(rng) {
      const rows = rng.shuffle(h.make(rng));
      return {
        text: `These figures come from the books of ${pickBank(rng)} ${h.conceptId === 'c2' || h.conceptId === 'c4' ? YEAR : 'on 31 March 2026'}. ${h.ask}`,
        tables: [lakhs(rows.map((r) => [r.label, r.x] as const))],
        ...(h.conventions ? { conventions: h.conventions } : {}),
        hints: [h.hint],
        working: workingOf(rows, h.title),
        explanation: h.explanation,
        answer: total(rows),
        errors: h.slips(rows).map((s) => err(...s)),
      };
    },
    check: (q) => sum(rowsOf(q).map((r) => (h.signs[r[0] ?? ''] ?? 0) * readNumber(r[1]))),
  });
}
const ten = (rng: Rng, a: number, b: number) => 10 * rng.int(a, b);

const interestEarned = scheduleTotal({
  id: 'A78.interest-earned',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: 'What is the total of Interest Earned in Schedule 13, in ₹ lakh?',
  title: 'Schedule 13',
  signs: { 'Interest on loans, cash credits and overdrafts': 1, 'Discount on bills, after both rebates': 1, 'Interest on investments': 1, 'Interest on balances with the Reserve Bank and other banks': 1 },
  make: (r) => [
    { label: 'Interest on loans, cash credits and overdrafts', x: ten(r, 300, 700), sign: 1 },
    { label: 'Discount on bills, after both rebates', x: ten(r, 30, 90), sign: 1 },
    { label: 'Interest on investments', x: ten(r, 80, 200), sign: 1 },
    { label: 'Interest on balances with the Reserve Bank and other banks', x: ten(r, 10, 40), sign: 1 },
    { label: 'Commission, exchange and brokerage', x: ten(r, 42, 79), sign: 0 },
    { label: 'Profit on sale of investments', x: ten(r, 11, 39), sign: 0 },
  ],
  slips: (rows) => [
    [withLine(rows, 'Commission, exchange and brokerage'), 'Added commission.', 'It is a payment for services and belongs to Other Income in Schedule 14.', true],
    [without(rows, 'Discount on bills, after both rebates'), 'Left out the discount on bills.', 'Discount is interest taken in advance, so it stands in Schedule 13.'],
    [withLine(rows, 'Profit on sale of investments'), 'Added the profit on sale of investments.', 'It is no interest. It stands in Schedule 14.'],
    [without(rows, 'Interest on investments'), 'Left out the interest on investments.', 'Income on investments is a line of Schedule 13.'],
    [without(rows, 'Interest on balances with the Reserve Bank and other banks'), 'Left out the interest from other banks.', 'It is paid for the use of money and stands in Schedule 13.'],
  ],
  hint: 'Which of them pay for the use of the bank’s money?',
  explanation: 'Schedule 13 holds interest and discount on advances, income on investments, and interest on balances with other banks.',
});

const otherIncome = scheduleTotal({
  id: 'A78.other-income',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: 'What is the total of Other Income in Schedule 14, in ₹ lakh?',
  title: 'Schedule 14',
  signs: { 'Commission, exchange and brokerage': 1, 'Locker rent': 1, 'Net profit on sale of investments': 1, 'Net loss on sale of buildings': -1, 'Profit on exchange transactions': 1 },
  make: (r) => [
    { label: 'Commission, exchange and brokerage', x: ten(r, 50, 120), sign: 1 },
    { label: 'Locker rent', x: ten(r, 4, 14), sign: 1 },
    { label: 'Net profit on sale of investments', x: ten(r, 15, 50), sign: 1 },
    { label: 'Net loss on sale of buildings', x: ten(r, 5, 13), sign: -1 },
    { label: 'Profit on exchange transactions', x: ten(r, 8, 30), sign: 1 },
    { label: 'Interest on balances with the Reserve Bank', x: ten(r, 16, 48), sign: 0 },
  ],
  slips: (rows) => {
    const loss = rows.find((r) => r.sign === -1)!;
    return [
      [total(rows) + loss.x, 'Left out the loss on buildings.', 'A loss on sale of the bank’s property is deducted in Schedule 14.', true],
      [total(rows) + 2 * loss.x, 'Added the loss on buildings.', 'A loss is deducted.'],
      [withLine(rows, 'Interest on balances with the Reserve Bank'), 'Added the interest.', 'Interest on such balances stands in Schedule 13.'],
      [without(rows, 'Locker rent'), 'Left out the locker rent.', 'It is taken with commission in Schedule 14.'],
    ];
  },
  hint: 'One item is a loss, and one belongs to another schedule.',
  explanation: 'Schedule 14 takes income from services and dealings. A net loss on investments, buildings or exchange is deducted there.',
});

const operating = scheduleTotal({
  id: 'A78.operating-expenses',
  conceptId: 'c4',
  difficulty: 'medium',
  ask: 'What is the total of Operating Expenses in Schedule 16, in ₹ lakh?',
  title: 'Schedule 16',
  signs: { 'Salaries and provident fund contributions': 1, 'Rent, taxes and lighting': 1, 'Depreciation on the bank’s property': 1, 'Fees of directors and auditors': 1, 'Premium for the insurance of deposits': 1 },
  make: (r) => [
    { label: 'Salaries and provident fund contributions', x: ten(r, 90, 250), sign: 1 },
    { label: 'Rent, taxes and lighting', x: ten(r, 20, 60), sign: 1 },
    { label: 'Depreciation on the bank’s property', x: ten(r, 8, 30), sign: 1 },
    { label: 'Fees of directors and auditors', x: ten(r, 2, 7), sign: 1 },
    { label: 'Premium for the insurance of deposits', x: ten(r, 8, 25), sign: 1 },
    { label: 'Provision for bad loans', x: ten(r, 31, 79), sign: 0 },
    { label: 'Interest on borrowings from other banks', x: ten(r, 12, 29), sign: 0 },
  ],
  slips: (rows) => [
    [withLine(rows, 'Provision for bad loans'), 'Added the provision for bad loans.', 'It stands under Provisions and Contingencies.', true],
    [withLine(rows, 'Interest on borrowings from other banks'), 'Added the interest on borrowings.', 'It stands in Schedule 15.'],
    [without(rows, 'Depreciation on the bank’s property'), 'Left out depreciation.', 'It is an operating expense.'],
    [without(rows, 'Premium for the insurance of deposits'), 'Left out the premium for deposits.', 'It is paid for insurance, not as interest on deposits.'],
  ],
  hint: 'Interest has its own schedule, and provisions have a line of their own.',
  explanation: 'Schedule 16 holds the costs of running the bank. Interest is in Schedule 15, and provisions are shown apart.',
});

const demand = scheduleTotal({
  id: 'A78.demand-deposits',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: 'How much belongs under Demand Deposits in Schedule 3, in ₹ lakh?',
  title: 'Demand deposits',
  signs: { 'Current accounts': 1, 'Fixed deposits that have matured and are not renewed': 1, 'Credit balances in cash credit accounts': 1 },
  make: (r) => [
    { label: 'Current accounts', x: ten(r, 300, 700), sign: 1 },
    { label: 'Fixed deposits that have matured and are not renewed', x: ten(r, 40, 120), sign: 1 },
    { label: 'Credit balances in cash credit accounts', x: ten(r, 20, 90), sign: 1 },
    { label: 'Savings accounts', x: ten(r, 400, 900), sign: 0 },
    { label: 'Fixed deposits not yet due', x: ten(r, 910, 1900), sign: 0 },
    { label: 'Interest accrued on fixed deposits not yet due', x: ten(r, 10, 39), sign: 0 },
  ],
  slips: (rows) => [
    [without(rows, 'Fixed deposits that have matured and are not renewed'), 'Left out the deposits that have matured.', 'They can be claimed at any time, so they are payable on demand.', true],
    [without(rows, 'Credit balances in cash credit accounts'), 'Left out the credit balances in cash credit accounts.', 'The bank owes this money, payable on demand.'],
    [withLine(rows, 'Savings accounts'), 'Added the savings accounts.', 'Savings Bank Deposits have a line of their own.'],
    [withLine(rows, 'Interest accrued on fixed deposits not yet due'), 'Added the interest accrued.', 'It is not yet due, so it stands in Schedule 5.'],
    [withLine(rows, 'Fixed deposits not yet due'), 'Added all fixed deposits.', 'Those not yet due are term deposits.'],
  ],
  hint: 'What may a customer claim today, apart from savings accounts?',
  explanation: 'Schedule 3 has three groups: demand deposits, savings bank deposits and term deposits. A term deposit that has matured is payable on demand.',
});

const shortFunds = scheduleTotal({
  id: 'A78.balances-with-banks',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'What is the total of Schedule 7, which holds balances with banks and money lent at short notice, in ₹ lakh?',
  title: 'Schedule 7',
  signs: { 'Current accounts with other banks in India': 1, 'Deposits with banks abroad': 1, 'Money at call and short notice': 1 },
  make: (r) => [
    { label: 'Current accounts with other banks in India', x: ten(r, 60, 180), sign: 1 },
    { label: 'Deposits with banks abroad', x: ten(r, 30, 120), sign: 1 },
    { label: 'Money at call and short notice', x: ten(r, 80, 260), sign: 1 },
    { label: 'Cash in hand', x: ten(r, 20, 59), sign: 0 },
    { label: 'Balance with the Reserve Bank', x: ten(r, 270, 600), sign: 0 },
  ],
  slips: (rows) => [
    [withLine(rows, 'Balance with the Reserve Bank'), 'Added the balance with the Reserve Bank.', 'It stands in Schedule 6 with the cash in hand.', true],
    [withLine(rows, 'Cash in hand'), 'Added the cash in hand.', 'It stands in Schedule 6.'],
    [without(rows, 'Deposits with banks abroad'), 'Left out the deposits abroad.', 'Schedule 7 has a part for balances outside India.'],
    [without(rows, 'Money at call and short notice'), 'Left out the money at call.', 'It is lent to banks for a few days and named in the title of the schedule.'],
  ],
  hint: 'The Reserve Bank and cash in hand have a schedule of their own.',
  explanation: 'Schedule 6 holds cash and the balance with the Reserve Bank. Schedule 7 holds balances with other banks and money lent for a few days.',
});

const netAdvances = scheduleTotal({
  id: 'A78.advances-in-schedule-9',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'At what figure do Advances stand in Schedule 9, in ₹ lakh?',
  title: 'Schedule 9',
  signs: { 'Bills purchased and discounted': 1, 'Cash credits, overdrafts and loans repayable on demand': 1, 'Term loans': 1, 'Provisions for non-performing advances': -1 },
  make: (r) => [
    { label: 'Bills purchased and discounted', x: ten(r, 50, 200), sign: 1 },
    { label: 'Cash credits, overdrafts and loans repayable on demand', x: ten(r, 300, 700), sign: 1 },
    { label: 'Term loans', x: ten(r, 400, 900), sign: 1 },
    { label: 'Provisions for non-performing advances', x: ten(r, 25, 90), sign: -1 },
    { label: 'Provisions on standard advances', x: ten(r, 10, 22), sign: 0 },
  ],
  slips: (rows) => {
    const p = rows.find((r) => r.sign === -1)!.x;
    const s = rows.find((r) => r.sign === 0)!.x;
    return [
      [total(rows) + p, 'Showed the gross amount.', 'Provisions for non-performing advances are deducted.', true],
      [total(rows) - s, 'Deducted the provisions on standard advances too.', 'They stand in Schedule 5.'],
      [total(rows) + p - s, 'Deducted the wrong provisions.', 'Those for non-performing advances come off, the general ones do not.'],
      [without(rows, 'Bills purchased and discounted'), 'Left out the bills.', 'Bills purchased and discounted are the first line of Schedule 9.'],
    ];
  },
  conventions: ['Bills and loans are given before provisions.'],
  hint: 'Two kinds of provisions are listed. Only one is deducted.',
  explanation: 'Advances are shown after provisions for bad loans. General provisions on standard advances are a liability under Others in Schedule 5.',
});

const contingent = scheduleTotal({
  id: 'A78.contingent-liabilities',
  conceptId: 'c8',
  difficulty: 'medium',
  ask: 'What is the total of Contingent Liabilities in Schedule 12, in ₹ lakh?',
  title: 'Schedule 12',
  signs: { 'Claims against the bank not acknowledged as debts': 1, 'Guarantees given for customers': 1, 'Acceptances, endorsements and other obligations': 1, 'Uncalled money on partly paid shares held': 1 },
  make: (r) => [
    { label: 'Claims against the bank not acknowledged as debts', x: ten(r, 10, 50), sign: 1 },
    { label: 'Guarantees given for customers', x: ten(r, 80, 250), sign: 1 },
    { label: 'Acceptances, endorsements and other obligations', x: ten(r, 60, 200), sign: 1 },
    { label: 'Uncalled money on partly paid shares held', x: ten(r, 4, 20), sign: 1 },
    { label: 'Bills for collection', x: ten(r, 51, 79), sign: 0 },
    { label: 'Provision for unpaid salaries', x: ten(r, 21, 48), sign: 0 },
  ],
  slips: (rows) => [
    [withLine(rows, 'Bills for collection'), 'Added the bills for collection.', 'The bank only collects them for customers. They are stated separately below the Balance Sheet.', true],
    [withLine(rows, 'Provision for unpaid salaries'), 'Added the provision for salaries.', 'It is a real liability and stands in Schedule 5.'],
    [without(rows, 'Acceptances, endorsements and other obligations'), 'Left out the acceptances.', 'The bank has to pay them if the customer does not.'],
    [without(rows, 'Claims against the bank not acknowledged as debts'), 'Left out the disputed claims.', 'The bank may lose the dispute, so they are listed.'],
    [without(rows, 'Uncalled money on partly paid shares held'), 'Left out the uncalled money.', 'The company may call it one day.'],
  ],
  hint: 'What might the bank have to pay one day, but does not owe yet?',
  explanation: 'Schedule 12 lists what may become a liability. Bills for collection are shown apart, as they belong to customers.',
});

// ---------------------------------------------------------------- c4, c5: profit and appropriation

const netProfit = figureTemplate({
  id: 'A78.net-profit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const earnedX = 20 * rng.int(300, 700);
    const other = 20 * rng.int(30, 90);
    const paid = 20 * Math.round((earnedX * (0.5 + 0.1 * rng.next())) / 20);
    const oper = 20 * Math.round((earnedX * (0.15 + 0.1 * rng.next())) / 20);
    const bad = 20 * rng.int(8, 40);
    const std = 4 * rng.int(4, 12);
    const before = earnedX + other - paid - oper - bad - std;
    if (before < 600 || before % 4) return null;
    const net = before - at(before, 25);
    return {
      text: `Work out the net profit of ${pickBank(rng)} ${YEAR}, in ₹ lakh.`,
      tables: [lakhs([['Interest earned', earnedX], ['Other income', other], ['Interest expended', paid], ['Operating expenses', oper], ['Provision needed for non-performing advances, none held before', bad], ['Increase needed in the provision on standard advances', std]])],
      conventions: ['Provide for tax at 25% of the profit after both provisions.'],
      hints: ['Tax is itself a part of Provisions and Contingencies.'],
      working: [
        { title: 'Operating profit', text: `${lk(earnedX)} + ${lk(other)} − ${lk(paid)} − ${lk(oper)} = ${lk(before + bad + std)}` },
        { title: 'After provisions for advances', text: `${lk(before + bad + std)} − ${lk(bad)} − ${lk(std)} = ${lk(before)}` },
        { title: 'Tax', text: `${lk(before)} × 25% = ${lk(at(before, 25))}` },
        { title: 'Net profit', text: `${lk(before)} − ${lk(at(before, 25))} = ${lk(net)}` },
      ],
      explanation: 'Provisions and Contingencies include the provisions for bad loans, on standard advances and for tax.',
      answer: net,
      errors: [
        err(before, 'Left out the tax.', 'Tax is a part of Provisions and Contingencies.', true),
        err(before + std - at(before + std, 25), 'Left out the provision on standard advances.', 'It is charged to profit like the other.'),
        err(before - at(before + bad + std, 25), 'Worked out the tax before the provisions.', 'The question takes tax on the profit after both.'),
        err((before + bad + std) * 0.75, 'Left out both provisions for advances.', 'They are charged before tax.'),
      ],
    };
  },
  check: (q) => 0.75 * (val(q, 'Interest earned') + val(q, 'Other income') - val(q, 'Interest expended') - val(q, 'Operating expenses') - val(q, 'Provision needed for non-performing advances, none held before') - val(q, 'Increase needed in the provision on standard advances')),
});

const draft = figureTemplate({
  id: 'A78.profit-after-corrections',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const profit = 10 * rng.int(90, 300);
    const [open, close, held, need, invest] = [rng.int(12, 40), rng.int(45, 80), 10 * rng.int(8, 20), 10 * rng.int(24, 40), 2 * rng.int(8, 30)];
    const ans = profit + open - close - (need - held) + invest;
    if (ans < 300) return null;
    return {
      text: `The draft accounts of ${pickBank(rng)} ${YEAR} show a profit of ${lakh(profit)} before tax. The auditor finds four things. Rebate on Bills Discounted of ${lakh(open)} at the start of the year has not been brought in. The rebate of ${lakh(close)} on 31 March 2026 has not been made. Bad loans need provisions of ${lakh(need)}, but the books still show the ${lakh(held)} of last year. Interest of ${lakh(invest)} that accrued on government securities has been left out. What is the correct profit before tax, in ₹ lakh?`,
      hints: ['Two corrections raise the profit and two lower it.'],
      working: [
        { title: 'Rebates', text: `+ ${lk(open)} − ${lk(close)}` },
        { title: 'Provision to be added', text: `${lk(need)} − ${lk(held)} = ${lk(need - held)}` },
        { title: 'Correct profit', text: `${lk(profit)} + ${lk(open)} − ${lk(close)} − ${lk(need - held)} + ${lk(invest)} = ${lk(ans)}` },
      ],
      explanation: 'The opening rebate is earned this year, the closing one next year. Only the missing part of the provision is charged.',
      answer: ans,
      errors: [
        err(profit - open + close - (need - held) + invest, 'Exchanged the two rebates.', 'The opening rebate is added, the closing one deducted.', true),
        err(ans - held, 'Charged the whole provision needed.', `Provisions of ${lk(held)} are already in the books.`),
        err(ans - 2 * invest, 'Deducted the interest accrued.', 'It is income that was left out.'),
        err(ans - open, 'Overlooked the opening rebate.', 'It is income of this year.'),
        err(ans + close, 'Overlooked the closing rebate.', 'That discount belongs to the next year.'),
        err(ans + need - held, 'Overlooked the provisions that are missing.', 'Bad loans need more than the books show.'),
      ],
    };
  },
  check: (q) => {
    const [profit, open, close, need, held, invest] = all(q) as [number, number, number, number, number, number];
    return profit + open - close - need + held + invest;
  },
});

const reserve = figureTemplate({
  id: 'A78.transfer-to-statutory-reserve',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const net = 20 * rng.int(20, 120);
    const bf = 20 * rng.int(8, 40);
    const div = 20 * rng.int(4, 15);
    if (div >= net * 0.3) return null;
    return {
      text: `${pickBank(rng)} has a net profit of ${lakh(net)} ${YEAR}. The balance of profit brought forward is ${lakh(bf)}. An interim dividend of ${lakh(div)} was paid. What is the least transfer to Statutory Reserve, in ₹ lakh?`,
      conventions: ['The Reserve Bank directs commercial banks to transfer at least 25% of the net profit of the year.'],
      hints: ['On which figure is the percentage worked?'],
      working: [{ title: 'Transfer', text: `${lk(net)} × 25% = ${lk(at(net, 25))}` }],
      explanation: 'The transfer is a percentage of the net profit of the year, before any appropriation.',
      answer: at(net, 25),
      errors: [
        err(at(net + bf, 25), 'Added the profit brought forward.', 'A transfer was made from it in earlier years.', true),
        err(at(net - div, 25), 'Deducted the dividend first.', 'The transfer comes before any appropriation.'),
        err(at(net, 20), 'Used 20%.', 'That is the minimum in the Act. The Reserve Bank asks for 25%.'),
        err(at(net + bf - div, 25), 'Worked it on the balance after the dividend.', 'Neither the old balance nor the dividend counts.'),
        err(at(net, 30), 'Used 30%.', 'The least that the Reserve Bank asks for is 25%.'),
      ],
    };
  },
  check: (q) => all(q)[0]! / 4,
});

const carried = figureTemplate({
  id: 'A78.balance-carried-to-the-balance-sheet',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const net = 20 * rng.int(50, 150);
    const bf = 10 * rng.int(20, 70);
    const cap = 10 * rng.int(4, 15);
    const rev = 10 * rng.int(5, 20);
    const shares = 200 * rng.int(6, 20);
    const pct = rng.pick([5, 6, 8, 10]);
    const div = at(shares, pct);
    const ans = net + bf - at(net, 25) - cap - rev - div;
    if (!Number.isInteger(div) || ans < 100) return null;
    return {
      text: `${pickBank(rng)} has these figures ${YEAR}. It paid an interim dividend of ${pct}% on its paid-up capital. How much profit does it carry to the Balance Sheet, in ₹ lakh?`,
      tables: [lakhs([['Net profit of the year', net], ['Balance of profit brought forward', bf], ['Paid-up share capital', shares], ['Transfer to Capital Reserve', cap], ['Transfer to Revenue Reserve', rev]])],
      conventions: ['Transfer 25% of the net profit of the year to Statutory Reserve.'],
      hints: ['Start from the two profits together. Four appropriations follow.'],
      working: [
        { title: 'Available', text: `${lk(net)} + ${lk(bf)} = ${lk(net + bf)}` },
        { title: 'Statutory Reserve', text: `${lk(net)} × 25% = ${lk(at(net, 25))}` },
        { title: 'Interim dividend', text: `${lk(shares)} × ${pct}% = ${lk(div)}` },
        { title: 'Carried to the Balance Sheet', text: `${lk(net + bf)} − ${lk(at(net, 25))} − ${lk(cap)} − ${lk(rev)} − ${lk(div)} = ${lk(ans)}` },
      ],
      explanation: 'The balance goes to Schedule 2 with the reserves.',
      answer: ans,
      errors: [
        err(ans - at(bf, 25), 'Took 25% of both profits.', 'The transfer is worked on the net profit of the year only.', true),
        err(ans - bf, 'Left out the profit brought forward.', 'It is available for appropriation too.'),
        err(ans + div, 'Left out the interim dividend.', 'It has been paid out of profit.'),
        err(ans + at(net, 25), 'Left out the Statutory Reserve.', 'The transfer has to be made while the bank earns a profit.'),
      ],
    };
  },
  check: (q) => val(q, 'Net profit of the year') * 0.75 + val(q, 'Balance of profit brought forward') - (val(q, 'Paid-up share capital') * grab(q, /dividend of (\d+)%/)) / 100 - val(q, 'Transfer to Capital Reserve') - val(q, 'Transfer to Revenue Reserve'),
});

// ---------------------------------------------------------------- c7, c8

const unsecured = figureTemplate({
  id: 'A78.unsecured-advances',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const a = ten(rng, 30, 90);
    const [b, bs] = [ten(rng, 40, 90), ten(rng, 15, 35)];
    const [c, cs, cg] = [ten(rng, 50, 90), ten(rng, 15, 25), ten(rng, 8, 20)];
    const d = ten(rng, 5, 20);
    const as = a + ten(rng, 5, 30);
    const ans = b - bs + (c - cs - cg) + d;
    return {
      text: `${pickBank(rng)} has four loans on 31 March 2026. How much of them does it show as Unsecured in Schedule 9, in ₹ lakh?`,
      tables: [lakhs([['Loan 1', a, as, 0], ['Loan 2', b, bs, 0], ['Loan 3', c, cs, cg], ['Loan 4', d, 0, 0]], ['Balance', 'Value of property held as security', 'Guaranteed by the Government'], 'Loan')],
      conventions: ['All four loans are standard assets. The guarantee is in addition to the security.'],
      hints: ['A loan can be secured for one part and unsecured for another.', 'Security that is worth more than the loan does not help another borrower.'],
      working: [
        { title: 'Loan 1', text: `fully secured, as ${lk(as)} is more than ${lk(a)}` },
        { title: 'Loan 2', text: `${lk(b)} − ${lk(bs)} = ${lk(b - bs)}` },
        { title: 'Loan 3', text: `${lk(c)} − ${lk(cs)} − ${lk(cg)} = ${lk(c - cs - cg)}` },
        { title: 'Loan 4', text: lk(d) },
        { title: 'Unsecured', text: `${lk(b - bs)} + ${lk(c - cs - cg)} + ${lk(d)} = ${lk(ans)}` },
      ],
      explanation: 'Schedule 9 splits advances into those secured by tangible assets, those covered by a guarantee of a bank or the Government, and the rest.',
      answer: ans,
      errors: [
        err(ans + cg, 'Counted the guaranteed part as unsecured.', 'It has a line of its own: covered by bank or Government guarantees.', true),
        err(d, 'Counted only the loan without any cover.', 'The part of a loan that its security does not cover is unsecured too.'),
        err(ans - (as - a), 'Used the spare security of loan 1 for the other loans.', 'It belongs to another borrower.'),
        err(b + c + d, 'Counted every loan with a shortfall in full.', 'The part that the security covers is secured.'),
        err(ans + cg + cs, 'Counted loan 3 in full.', 'Its security and its guarantee cover a part of it.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map((r) => Math.max(0, readNumber(r[1]) - readNumber(r[2]) - readNumber(r[3])))),
});

const acceptances = figureTemplate({
  id: 'A78.acceptances-outstanding',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const open = ten(rng, 20, 80);
    const fresh = ten(rng, 60, 200);
    const met = ten(rng, 30, 90);
    const forced = ten(rng, 3, 15);
    const ans = open + fresh - met - forced;
    if (ans < 100 || ans === open) return null;
    return {
      text: `On 1 April 2025 ${pickBank(rng)} had accepted bills of ${lakh(open)} for its customers that were not yet due. During the year it accepted bills of ${lakh(fresh)} more. Customers met bills of ${lakh(met)} on the due date. The bank had to pay bills of ${lakh(forced)} itself, as the customers did not. What amount of acceptances stands in Schedule 12 on 31 March 2026, in ₹ lakh?`,
      hints: ['Is the bank still liable on a bill that has been paid, whoever paid it?'],
      working: [{ title: 'Outstanding', text: `${lk(open)} + ${lk(fresh)} − ${lk(met)} − ${lk(forced)} = ${lk(ans)}` }],
      explanation: 'A bill that has been paid is no longer a contingent liability. What the bank paid for customers is now an advance to them.',
      answer: ans,
      errors: [
        err(ans + forced, 'Left the bills paid by the bank in the total.', 'They are paid. The customers now owe the money as an advance.', true),
        err(ans + forced + met, 'Deducted nothing.', 'Bills that have been paid fall away.'),
        err(fresh - met - forced, 'Left out the bills accepted before the year.', 'They were open on 1 April 2025.'),
        err(ans + 2 * forced, 'Added the bills paid by the bank.', 'They have been settled.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]! - all(q)[3]!,
});

export const figureTemplates: Template[] = [oneBill, byDates, earned, fromBills, interestEarned, otherIncome, operating, demand, shortFunds, netAdvances, contingent, netProfit, draft, reserve, carried, unsecured, acceptances].map(twoMarks);

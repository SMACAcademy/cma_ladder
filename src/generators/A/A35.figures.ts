/**
 * A35 figure templates: due dates and discount by days (c1), collection, contingent liability and a customer's account
 * (c2), renewal (c3), retirement (c4), accommodation bills (c5, c6) and insolvency (c7). Each `check` works the answer
 * again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { addDays, addMonths, day, daysBetween, dueDate, forDays, forMonths, renewedBill, secondBill } from '@/engine/accounting/bills';
import type { Template } from '../api';
import { PERCENT, RUPEES, computedTextTemplate, err, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import type { Rng } from '../rng';
import { agents, listOf, plus, twoMarks, whole } from './A36.shared';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const long = (d: Date): string => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const read = (s: string): Date => {
  const m = /(\d+) (\w+) (\d{4})/.exec(s);
  return day(Number(m?.[3]), MONTHS.indexOf(m?.[2] as 'May') + 1, Number(m?.[1]));
};
const nums = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
const cells = (q: McqQuestion, i = 1): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[i] ?? '').replace(/[^\d.]/g, '')));
const two = (rng: Rng) => agents(rng, 2) as [string, string];
const BY_MONTHS = 'Interest and discount are worked by months, without days of grace.';

// ---------------------------------------------------------------- c1: dates and days

const HOLIDAYS = 'Public holidays: 26 January, 15 August and 2 October. No other holiday matters here.';
const isHoliday = (d: Date) => ['1-26', '8-15', '10-2'].includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`);
const TARGETS = [day(2025, 8, 15), day(2025, 10, 2), day(2026, 8, 15), day(2026, 10, 2), day(2027, 1, 26)] as const;

const afterSight = computedTextTemplate({
  id: 'A35.due-date-after-sight',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const months = rng.pick([1, 2, 3, 4]);
    const holiday = rng.bool();
    const accepted = holiday ? addMonths(addDays(rng.pick(TARGETS), -3), -months) : day(2026, rng.int(1, 8), rng.int(2, 25));
    const drawn = addDays(accepted, -rng.int(4, 9));
    const plain = addDays(addMonths(accepted, months), 3);
    const right = dueDate(accepted, { months }, isHoliday);
    if (isHoliday(plain) !== holiday || (!holiday && plain.getUTCDay() === 0)) return null;
    const errors = [
      err(long(addDays(addMonths(drawn, months), 3)), 'Counted from the day on which the bill was drawn.', 'After sight, the time begins when the drawee accepts the bill.', true),
      err(long(addMonths(accepted, months)), 'Left out the days of grace.', 'Three days are added to a bill payable after sight.'),
      holiday
        ? err(long(plain), 'Did not look at the holidays.', 'On a public holiday the bill falls due one business day earlier.')
        : err(long(addDays(plain, -1)), 'Moved the date back without a holiday.', 'The date is a business day, so it stays.'),
      ...(holiday ? [err(long(addDays(plain, 1)), 'Moved the date forward.', 'For a public holiday the law moves the date back, to the business day before it.')] : []),
    ];
    return {
      text: `A bill was drawn on ${long(drawn)} and accepted on ${long(accepted)}. It is payable ${months} month${months > 1 ? 's' : ''} after sight. When does it fall due?`,
      conventions: [HOLIDAYS],
      hints: ['From which of the two dates does the time run?', 'Add the days of grace, and then look at the holidays.'],
      working: [
        { title: 'Time and grace', text: `${long(accepted)} + ${months} month${months > 1 ? 's' : ''} = ${long(addMonths(accepted, months))}; + 3 days = ${long(plain)}` },
        { title: 'Holiday', text: holiday ? `${long(plain)} is a public holiday, so the bill falls due on ${long(right)}` : `${long(plain)} is not a holiday` },
      ],
      explanation: `The bill falls due on ${long(right)}.`,
      correct: long(right),
      errors,
    };
  },
  check: (q) => long(dueDate(read(/accepted on (\d+ \w+ \d{4})/.exec(q.prompt.text)?.[1] ?? ''), { months: grab(q, /payable (\d+) month/) }, isHoliday)),
});

const byDays = figureTemplate({
  id: 'A35.discount-for-the-days-left',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const A = agents(rng, 1)[0] as string;
    const amount = 73_000 * rng.int(1, 3);
    const rate = rng.pick([8, 9, 10, 12]);
    const term = rng.pick([60, 75, 90, 120]);
    const drawn = day(2026, rng.int(1, 6), rng.int(2, 26));
    const wait = rng.int(12, 32);
    const [bank, due] = [addDays(drawn, wait), addDays(drawn, term + 3)];
    const left = daysBetween(bank, due);
    if (due.getUTCDay() === 0 || isHoliday(due)) return null;
    const right = Math.round(forDays(amount, rate, left));
    return {
      text: `${A} holds a bill for ${rupees(amount)}, drawn on ${long(drawn)} and payable ${term} days after date. On ${long(bank)} ${A} discounts it with the bank at ${rate}% a year. How much discount does the bank charge?`,
      conventions: ['The bank counts from the day after discounting up to the due date, with days of grace, in a year of 365 days.', 'No holiday changes the due date.'],
      hints: ['Find the due date first.', 'How many days does the bank have to wait?'],
      working: [
        { title: 'Due date', text: `${long(drawn)} + ${term} days + 3 days = ${long(due)}` },
        { title: 'Days left', text: `${long(bank)} to ${long(due)} = ${left} days` },
        { title: 'Discount', text: `${rupees(amount)} × ${rate}% × ${left} ÷ 365 = ${rupees(right)}` },
      ],
      explanation: `The discount is ${rupees(right)}, for the ${left} days during which the bank waits for its money.`,
      answer: right,
      errors: [
        err(Math.round(forDays(amount, rate, term + 3)), 'Charged for the whole life of the bill.', `${A} had held the bill for ${wait} days before the bank paid for it.`, true),
        err(Math.round(forDays(amount, rate, left - 3)), 'Left out the days of grace.', 'The bank gets its money only after them.'),
        err(Math.round(forDays(amount, rate, term)), 'Charged for the term printed on the bill.', 'What counts is the time from discounting to the due date.'),
        err(Math.round(forDays(amount, rate, wait)), 'Charged for the days that had already passed.', 'The bank lends money for the days still to come.'),
      ],
    };
  },
  check(q) {
    const [, drawn = '', term = '', bank = ''] = /drawn on (\d+ \w+ \d{4}) and payable (\d+) days after date\. On (\d+ \w+ \d{4})/.exec(q.prompt.text) ?? [];
    const days = Number(term) + 3 - daysBetween(read(drawn), read(bank));
    return Math.round((((nums(q)[0] ?? NaN) * grab(q, /at (\d+)% a year/)) / 100) * (days / 365));
  },
});

// ---------------------------------------------------------------- c2: what happens to a bill

const collection = figureTemplate({
  id: 'A35.bank-credit-for-bills-collected',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [x, y, z] = [rng.step(20_000, 60_000, 1000), rng.step(20_000, 60_000, 1000), rng.step(20_000, 60_000, 1000)];
    const [fee, noting] = [rng.step(100, 400, 20), rng.step(120, 300, 20)];
    if (new Set([x, y, z]).size < 3 || fee === noting) return null;
    const right = x + z - fee - noting;
    return {
      text: 'A trader sends three bills to the bank for collection. By how much, net, does the bank raise the balance of the trader when all three have fallen due?',
      tables: [{ head: ['Item', 'Amount'], rows: [['Bill of the first customer, paid', rupees(x)], ['Bill of the second customer, dishonoured', rupees(y)], ['Bill of the third customer, paid', rupees(z)], ['Collection charges of the bank', rupees(fee)], ['Noting charges paid by the bank', rupees(noting)]] }],
      conventions: ['The bank takes both charges from the balance of the trader.'],
      hints: ['Had the bank paid anything to the trader before the due dates?'],
      working: [
        { title: 'Collected', text: `${plus(x, z)} = ${rupees(x + z)}` },
        { title: 'Net', text: `${rupees(x + z)} − ${rupees(fee)} − ${rupees(noting)} = ${rupees(right)}` },
      ],
      explanation: `The balance rises by ${rupees(right)}. The dishonoured bill was never credited, so the bank takes back only the charges.`,
      answer: right,
      errors: [
        err(right - y, 'Deducted the dishonoured bill.', 'That happens to a discounted bill, for which the bank had paid. Here the bank had only tried to collect.'),
        err(right + y, 'Counted the dishonoured bill as collected.', 'The customer did not pay.', true),
        err(x + z, 'Left out both charges.', 'The bank takes them from the balance.'),
        err(x - fee - noting, 'Left out the bill of the third customer.', 'It was paid too, and the bank collected it.'),
        err(z - fee - noting, 'Left out the bill of the first customer.', 'It was paid too, and the bank collected it.'),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, , z = NaN, fee = NaN, noting = NaN] = cells(q);
    return x + z - fee - noting;
  },
});

const contingent = figureTemplate({
  id: 'A35.contingent-liability-for-bills',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = Array.from({ length: 5 }, () => rng.step(12_000, 60_000, 1000));
    if (new Set(a).size < 5) return null;
    const [dis = 0, end = 0, met = 0, held = 0, sent = 0] = a;
    const rows = rng.shuffle([
      ['Discounted with the bank', 'due 18 May 2026', dis],
      ['Endorsed to a supplier', 'due 7 April 2026', end],
      ['Discounted with the bank', 'due and met 20 March 2026', met],
      ['In hand', 'due 2 June 2026', held],
      ['Sent to the bank for collection', 'due 10 April 2026', sent],
    ] as const);
    const right = dis + end;
    return {
      text: 'A firm received these bills from customers. For what amount of them does the firm have a contingent liability on 31 March 2026?',
      tables: [{ head: ['Where the bill is', 'Due date', 'Amount'], rows: rows.map(([w, d, x]) => [w, d, rupees(x)]) }],
      hints: ['Who could come back to the firm if a customer does not pay?', 'Has the bill been met already?'],
      working: [
        { title: 'Passed on and still running', text: `Discounted ${rupees(dis)}; endorsed ${rupees(end)}` },
        { title: 'Contingent liability', text: `${plus(dis, end)} = ${rupees(right)}` },
      ],
      explanation: `The amount is ${rupees(right)}. If a customer fails, the bank or the supplier will ask the firm to pay. Bills in hand or sent for collection still belong to the firm; for these it may lose an asset, but it owes nobody.`,
      answer: right,
      errors: [
        err(dis, 'Left out the endorsed bill.', 'The supplier can also turn to the firm if the customer does not pay.', true),
        err(right + met, 'Included a bill that has been met.', 'It was paid on 20 March, so nobody can claim on it.'),
        err(right + sent, 'Included the bill sent for collection.', 'The bank is only collecting it. The firm has received nothing for it.'),
        err(held + sent, 'Took the bills that the firm still owns.', 'These are assets. The liability is for bills passed on to others.'),
        err(end, 'Left out the discounted bill.', 'The bank will claim the money back if the customer does not pay.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => /Discounted|Endorsed/.test(r[0] ?? '') && !/met/.test(r[1] ?? '')).reduce((s, r) => s + Number((r[2] ?? '').replace(/[₹ ,]/g, '')), 0),
});

const failedInSettlement = figureTemplate({
  id: 'A35.debt-back-after-an-endorsed-bill-fails',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const debt = rng.step(40_000, 90_000, 1000);
    const cheque = rng.step(10_000, 25_000, 1000);
    const off = rng.step(400, 1200, 100);
    const noting = rng.step(120, 320, 20);
    const bill = debt - cheque - off;
    const right = debt - cheque + noting;
    if (bill <= cheque || off === noting) return null;
    return {
      text: `${A} owes ${B} ${rupees(debt)} for goods. ${A} pays ${rupees(cheque)} by cheque and endorses to ${B} a bill of ${rupees(bill)}, accepted by a customer. ${B} takes both in full settlement. The customer does not pay the bill, and ${B} has it noted for ${rupees(noting)}. How much does ${A} now owe ${B}?`,
      conventions: [`${B} gave the discount only on condition that the bill would be met.`],
      hints: ['What had the bill settled, its own amount or more?', 'Who bears the noting charges between these two?'],
      working: [
        { title: 'Discount taken back', text: `${rupees(debt)} − ${rupees(cheque)} − ${rupees(bill)} = ${rupees(off)}` },
        { title: 'Debt again', text: `${plus(bill, off, noting)} = ${rupees(right)}` },
      ],
      explanation: `${A} owes ${rupees(right)}. In the books of ${A} the customer is debited with the bill and the noting charges, and Discount Received with ${rupees(off)}. ${B} is credited with all three.`,
      answer: right,
      errors: [
        err(bill + noting, 'Left out the discount.', 'It was given for a bill that would be met. When the bill fails, the discount is taken back.', true),
        err(right - noting, 'Left out the noting charges.', `${B} paid them and recovers them from ${A}, who recovers them from the customer.`),
        err(debt + noting, 'Forgot the cheque.', 'The cheque was paid. Only the bill has failed.'),
        err(right - 2 * noting, 'Deducted the noting charges.', 'They are a further claim, so they are added.'),
        err(right + off, 'Added the discount to the whole debt.', 'Taking the discount back only brings the old debt back. It does not raise it.'),
        err(bill, 'Took the bill alone.', 'The discount and the noting charges are owed as well.'),
      ],
    };
  },
  check: (q) => {
    const [debt = NaN, cheque = NaN, , noting = NaN] = nums(q);
    return debt - cheque + noting;
  },
});

const C = { open: 'Goods sold on credit in the year', b1: 'First bill, discounted and dishonoured', noting: 'Noting charges on the first bill, paid by the bank', b2: 'Second bill, retired under rebate', rebate: 'Rebate allowed on the second bill', b3: 'Third bill, not yet due on 31 March', cash: 'Cheques received', back: 'Goods returned' } as const;

const owes = figureTemplate({
  id: 'A35.balance-owed-by-a-customer',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = { open: rng.step(1_80_000, 3_00_000, 5000), b1: rng.step(30_000, 50_000, 1000), noting: rng.step(150, 450, 50), b2: rng.step(20_000, 40_000, 1000), rebate: rng.step(200, 800, 50), b3: rng.step(20_000, 40_000, 1000), cash: rng.step(20_000, 50_000, 1000), back: rng.step(2000, 8000, 500) };
    if (new Set([p.b1, p.b2, p.b3]).size < 3) return null;
    const right = p.open - p.b2 - p.b3 - p.cash - p.back + p.noting;
    return {
      text: 'A customer accepted three bills in the year. What balance stands on the account of the customer in the ledger of the seller on 31 March?',
      tables: [listOf(C, p)],
      conventions: ['There was no opening balance. Nothing has been paid or agreed since the first bill was dishonoured.'],
      hints: ['Each accepted bill is credited to the customer. Which one comes back?', 'Who gives the rebate, and is it for the customer’s account?'],
      working: [
        { title: 'Credits that stay', text: `${plus(p.b2, p.b3, p.cash, p.back)} = ${rupees(p.b2 + p.b3 + p.cash + p.back)}` },
        { title: 'First bill', text: `Credited when accepted and debited when dishonoured, with noting of ${rupees(p.noting)}` },
        { title: 'Balance', text: `${rupees(p.open)} − ${rupees(p.b2 + p.b3 + p.cash + p.back)} + ${rupees(p.noting)} = ${rupees(right)}` },
      ],
      explanation: `The customer owes ${rupees(right)}. The rebate is settled between Bills Receivable, Bank and Rebate, and does not touch this account.`,
      answer: right,
      errors: [
        err(right - p.b1 - p.noting, 'Left the dishonoured bill as if it were paid.', 'The debt came back when the bill was dishonoured, with the noting charges.', true),
        err(right - p.noting, 'Left out the noting charges.', 'The customer caused them, and has to bear them.'),
        err(right + p.rebate, 'Charged the rebate to the customer.', 'It is an allowance for early payment, a cost of the seller.'),
        err(right - p.b2 + p.rebate, 'Credited the money for the second bill to the customer again.', 'The full bill was credited when it was accepted. The payment now goes against Bills Receivable.'),
        err(right + p.b3, 'Left the third bill in the account.', 'It was credited on acceptance. It is now in Bills Receivable.'),
        err(right + p.b2, 'Left the retired bill in the account.', 'It was credited on acceptance, and has now been paid.'),
      ],
    };
  },
  check: (q) => val(q, C.open) - val(q, C.b2) - val(q, C.b3) - val(q, C.cash) - val(q, C.back) + val(q, C.noting),
});

// ---------------------------------------------------------------- c3: renewal

const newBill = figureTemplate({
  id: 'A35.new-bill-after-part-payment',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const old = rng.step(20_000, 80_000, 1000);
    const noting = rng.step(100, 400, 50);
    const rest = rng.step(12_000, old - 4000, 1000);
    const paid = old + noting - rest;
    const [rate, months] = [rng.pick([9, 10, 12, 15]), rng.pick([2, 3, 4])];
    const interest = forMonths(rest, rate, months);
    const right = renewedBill(old + noting, paid, rate, months);
    if (!whole(interest) || paid < 3000) return null;
    return {
      text: `${A}’s bill on ${B} for ${rupees(old)} was dishonoured, and ${A} paid noting charges of ${rupees(noting)}. ${B} pays ${rupees(paid)} at once. For the rest ${B} accepts a new bill at ${months} months, which includes interest at ${rate}% a year. What is the amount of the new bill?`,
      conventions: ['Interest is charged on the sum still owed after the payment, noting charges included, by months.'],
      hints: ['What did the debt come to on the day of dishonour?', 'Interest runs only on what is not paid at once.'],
      working: [
        { title: 'Still owed', text: `${plus(old, noting)} − ${rupees(paid)} = ${rupees(rest)}` },
        { title: 'Interest', text: `${rupees(rest)} × ${rate}% × ${months} ÷ 12 = ${rupees(interest)}` },
        { title: 'New bill', text: `${plus(rest, interest)} = ${rupees(right)}` },
      ],
      explanation: `The new bill is for ${rupees(right)}.`,
      answer: right,
      errors: [
        err(rest + forMonths(old + noting, rate, months), 'Charged interest on the whole debt.', 'The part paid at once earns no more interest.', true),
        err(rest - noting + forMonths(rest - noting, rate, months), 'Left out the noting charges.', `They were caused by ${B}, and are a part of the debt.`),
        err(rest, 'Left out the interest.', 'The new bill includes it.'),
        err(rest + (rest * rate) / 100, 'Charged interest for a full year.', `The new bill runs for ${months} months.`),
        err(old + forMonths(old, rate, months), 'Took no notice of the payment.', 'It lowers the debt at once.'),
      ],
    };
  },
  check: (q) => {
    const [old = NaN, noting = NaN, paid = NaN] = nums(q);
    return (old + noting - paid) * (1 + (grab(q, /interest at (\d+)%/) * grab(q, /at (\d+) months/)) / 1200);
  },
});

const instalments = figureTemplate({
  id: 'A35.first-of-two-bills-for-one-debt',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const debt = rng.step(40_000, 1_20_000, 4000);
    const noting = rng.pick([200, 400]);
    const [rate, gap] = [rng.pick([9, 12, 15]), rng.pick([2, 3])];
    const owed = debt + noting;
    const [i1, i2] = [forMonths(owed, rate, gap), forMonths(owed / 2, rate, gap)];
    const right = owed / 2 + i1;
    if (!whole(i1, i2, forMonths(debt, rate, gap))) return null;
    return {
      text: `${B} could not meet a bill for ${rupees(debt)}. ${A}, the drawer, paid noting charges of ${rupees(noting)}. They agree that the debt, noting charges included, is paid in two equal parts, by a bill at ${gap} months and a bill at ${2 * gap} months. Interest at ${rate}% a year on all that is still unpaid is added to each bill. What is the amount of the bill at ${gap} months?`,
      conventions: ['Interest is worked by months and is paid up to the date of each bill.'],
      hints: [`Which sum is unpaid during the first ${gap} months?`],
      working: [
        { title: 'Debt', text: `${plus(debt, noting)} = ${rupees(owed)}; half of it ${rupees(owed / 2)}` },
        { title: `Interest for the first ${gap} months`, text: `${rupees(owed)} × ${rate}% × ${gap} ÷ 12 = ${rupees(i1)}` },
        { title: 'First bill', text: `${plus(owed / 2, i1)} = ${rupees(right)}` },
      ],
      explanation: `The first bill is for ${rupees(right)}. The second is for ${rupees(owed / 2 + i2)}, as only half of the debt is still unpaid by then.`,
      answer: right,
      errors: [
        err(owed / 2 + i2, 'Charged interest only on the part that this bill pays.', `During the first ${gap} months the whole debt is unpaid.`, true),
        err(owed / 2, 'Left out the interest.', 'It is added to each bill.'),
        err(debt / 2 + forMonths(debt, rate, gap), 'Left out the noting charges.', 'They are a part of the debt.'),
        err(owed / 2 + 2 * i1, `Charged interest for ${2 * gap} months.`, 'The first bill carries interest only up to its own date.'),
        err(owed / 2 + i1 + i2, 'Put the interest of both periods into the first bill.', 'The interest of the second period goes into the second bill.'),
      ],
    };
  },
  check: (q) => {
    const owed = (nums(q)[0] ?? NaN) + (nums(q)[1] ?? NaN);
    return owed / 2 + (owed * grab(q, /Interest at (\d+)%/) * grab(q, /by a bill at (\d+) months/)) / 1200;
  },
});

const rateOf = figureTemplate({
  id: 'A35.rate-hidden-in-the-new-bill',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [A, B] = two(rng);
    const old = rng.step(24_000, 72_000, 2000);
    const noting = rng.pick([200, 300, 400]);
    const months = rng.pick([2, 3, 4]);
    const right = rng.pick([9, 10, 12, 15, 18]);
    const rest = rng.step(12_000, 40_000, 2000);
    const paid = old + noting - rest;
    const interest = forMonths(rest, right, months);
    if (!whole(interest) || paid < 5000) return null;
    const fresh = rest + interest;
    return {
      text: `${A} cancelled a dishonoured bill of ${rupees(old)} on ${B}, for which noting charges of ${rupees(noting)} had been paid. ${B} gave a cheque for ${rupees(paid)} and accepted a new bill for ${rupees(fresh)} at ${months} months. Interest was charged on the debt left after the cheque. What rate of interest a year did ${A} charge?`,
      conventions: ['Noting charges are a part of the debt. Interest is simple and is worked by months.'],
      hints: ['How much of the new bill is interest?', `The interest is for ${months} months.`],
      working: [
        { title: 'Debt left', text: `${plus(old, noting)} − ${rupees(paid)} = ${rupees(rest)}` },
        { title: 'Interest', text: `${rupees(fresh)} − ${rupees(rest)} = ${rupees(interest)}` },
        { title: 'Rate', text: `${rupees(interest)} ÷ ${rupees(rest)} × 12 ÷ ${months} = ${right}%` },
      ],
      explanation: `The rate is ${right}% a year.`,
      answer: right,
      errors: [
        err((right * months) / 12, 'Gave the rate for the time of the bill.', `It has to be turned into a rate for a year: × 12 ÷ ${months}.`, true),
        err(((fresh - (rest - noting)) / (rest - noting)) * (1200 / months), 'Left the noting charges out of the debt.', 'They would then look like interest.'),
        err((interest / old) * (1200 / months), 'Divided by the old bill.', 'Interest was charged only on the debt left after the cheque.'),
        err((interest / (old + noting)) * (1200 / months), 'Divided by the whole debt.', 'The part paid by cheque carried no interest.'),
        err((interest / fresh) * (1200 / months), 'Divided by the new bill.', 'The new bill already includes the interest.'),
      ],
    };
  },
  check: (q) => {
    const [old = NaN, noting = NaN, paid = NaN, fresh = NaN] = nums(q);
    const rest = old + noting - paid;
    return ((fresh - rest) / rest) * (1200 / grab(q, /at (\d+) months/));
  },
});

// ---------------------------------------------------------------- c4: retirement

const retired = figureTemplate({
  id: 'A35.paid-to-retire-three-bills',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const rate = rng.pick([6, 8, 9, 12]);
    const bills = [[rng.pick([3, 4]), 2], [rng.pick([4, 5]), 1], [6, rng.pick([2, 3])]].map(([term = 0, run = 0]) => ({ term, run, x: rng.step(15_000, 60_000, 1000) }));
    const sum = bills.reduce((s, b) => s + b.x, 0);
    const off = (f: (b: { term: number; run: number }) => number) => bills.reduce((s, b) => s + forMonths(b.x, rate, f(b)), 0);
    const rebate = off((b) => b.term - b.run);
    if (!bills.every((b) => whole(forMonths(b.x, rate, b.term - b.run), forMonths(b.x, rate, b.run)))) return null;
    const right = sum - rebate;
    return {
      text: `${B} had accepted three bills in favour of ${A}, who still holds them. Today ${B} retires all three under a rebate of ${rate}% a year. How much does ${B} pay?`,
      tables: [{ head: ['Amount of the bill', 'Term', 'Time already passed'], rows: bills.map((b) => [rupees(b.x), `${b.term} months`, `${b.run} month${b.run > 1 ? 's' : ''}`]) }],
      conventions: [BY_MONTHS.replace('discount', 'rebate')],
      hints: ['The rebate is for the time by which each payment comes early.'],
      working: [
        ...bills.map((b, i) => ({ title: `Rebate on bill ${i + 1}`, text: `${rupees(b.x)} × ${rate}% × ${b.term - b.run} ÷ 12 = ${rupees(forMonths(b.x, rate, b.term - b.run))}` })),
        { title: 'Paid', text: `${rupees(sum)} − ${rupees(rebate)} = ${rupees(right)}` },
      ],
      explanation: `${B} pays ${rupees(right)} and saves ${rupees(rebate)}, an income of ${B} and a cost of ${A}.`,
      answer: right,
      errors: [
        err(sum - off((b) => b.run), 'Gave a rebate for the time that has passed.', `${B} saves interest only for the months still to run.`, true),
        err(sum - off((b) => b.term), 'Gave a rebate for the whole term.', 'A part of each term is over.'),
        err(sum + rebate, 'Added the rebate.', 'Early payment is rewarded, so less is paid.'),
        err(sum, 'Left out the rebate.', 'The parties agreed on it.'),
        err(sum - (sum * rate) / 100, 'Took the rate for a full year.', 'No bill has a full year to run.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => {
    const [x, term, run] = r.map((c) => Number(c.replace(/[^\d]/g, ''))) as [number, number, number];
    return s + x * (1 - (grab(q, /rebate of (\d+)%/) * (term - run)) / 1200);
  }, 0),
});

// ---------------------------------------------------------------- c5: accommodation

const SHARES = [['one-half', 1 / 2], ['two-thirds', 2 / 3], ['three-fifths', 3 / 5], ['three-fourths', 3 / 4]] as const;
const shareIn = (q: McqQuestion) => SHARES.find(([w]) => q.prompt.text.includes(w))?.[1] ?? NaN;
const near = (x: number) => Math.round(x * 1e6) / 1e6;

const proceeds = figureTemplate({
  id: 'A35.money-sent-from-the-proceeds',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [word, share] = rng.pick(SHARES.slice(1));
    const amount = rng.step(30_000, 1_20_000, 6000);
    const [rate, months] = [rng.pick([8, 9, 10, 12]), rng.pick([3, 4])];
    const off = forMonths(amount, rate, months);
    const right = near((amount - off) * (1 - share));
    if (!whole(right, near(amount * share), near(off * share))) return null;
    return {
      text: `To help each other with money, ${A} draws a bill for ${rupees(amount)} on ${B} at ${months} months. ${B} accepts it, and ${A} discounts it at ${rate}% a year. ${A} keeps ${word} of the proceeds and sends the rest to ${B}. How much does ${A} send?`,
      conventions: [BY_MONTHS, 'The discount is borne in the same ratio as the proceeds are shared.'],
      hints: ['Only the money received from the bank can be shared.'],
      working: [
        { title: 'Discount', text: `${rupees(amount)} × ${rate}% × ${months} ÷ 12 = ${rupees(off)}` },
        { title: 'Proceeds', text: `${rupees(amount)} − ${rupees(off)} = ${rupees(amount - off)}` },
        { title: `Part of ${B}`, text: `${rupees(amount - off)} − ${rupees(near((amount - off) * share))} = ${rupees(right)}` },
      ],
      explanation: `${A} sends ${rupees(right)}, and also charges ${B} with a part of the discount.`,
      answer: right,
      errors: [
        err(near(amount * (1 - share)), 'Shared the amount of the bill.', 'The bank paid less than that.', true),
        err(near((amount - off) * share), `Sent the part that belongs to ${A}.`, `${A} keeps ${word}, and the rest goes to ${B}.`),
        err(near(amount * (1 - share) - off), `Let ${B} bear the whole discount.`, 'It is borne in the ratio of the proceeds.'),
        err((amount - off) / 2, 'Shared the proceeds equally.', `${A} keeps ${word}.`),
        err(near((amount + off) * (1 - share)), 'Added the discount.', 'The discount is what the bank keeps back.'),
      ],
    };
  },
  check: (q) => near((nums(q)[0] ?? NaN) * (1 - (grab(q, /at (\d+)% a year/) * grab(q, /at (\d+) months/)) / 1200) * (1 - shareIn(q))),
});

const maturity = figureTemplate({
  id: 'A35.money-sent-before-the-due-date',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [word, share] = rng.pick(SHARES);
    const amount = rng.step(30_000, 1_20_000, 6000);
    const off = rng.step(600, 2400, 120);
    const right = near(amount * share);
    if (!whole(right, near(off * share), near((amount - off) * share))) return null;
    return {
      text: `${A} drew a bill for ${rupees(amount)} on ${B} for their mutual accommodation and discounted it for ${rupees(amount - off)}. ${A} kept ${word} of the proceeds and sent the rest to ${B}. ${B} will meet the bill on the due date. How much should ${A} send to ${B} before that date?`,
      conventions: ['Proceeds and discount are shared in the same ratio. No money has passed since the proceeds were shared.'],
      hints: ['How much will the bank collect on the due date?', 'Each party has to find the same fraction of that.'],
      working: [
        { title: 'To be paid to the bank', text: rupees(amount) },
        { title: `Part of ${A}`, text: `${rupees(amount)}, of which ${word} = ${rupees(right)}` },
      ],
      explanation: `${A} sends ${rupees(right)}. That is the money kept, ${rupees(near((amount - off) * share))}, and ${A}’s part of the discount, ${rupees(near(off * share))}.`,
      answer: right,
      errors: [
        err(near((amount - off) * share), 'Returned only the money kept.', `The bank collects the full bill, so ${A} also has to find a part of the discount.`, true),
        err(near((amount - off) * share + off), 'Added the whole discount.', 'The two share the discount.'),
        err(near(amount * (1 - share)), `Took the part of ${B}.`, `${A} had the use of ${word} of the money.`),
        err(amount, 'Sent the whole amount of the bill.', `${B} also had a part of the proceeds.`),
        err(near(amount * share - off), 'Deducted the discount.', 'The discount was a cost. It has to be found, too.'),
      ],
    };
  },
  check: (q) => near((nums(q)[0] ?? NaN) * shareIn(q)),
});

// ---------------------------------------------------------------- c6: two bills

const crossed = figureTemplate({
  id: 'A35.two-bills-drawn-on-each-other',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [x, y] = [rng.step(40_000, 90_000, 5000), rng.step(20_000, 70_000, 5000)];
    const [rate, months] = [rng.pick([6, 9, 12]), rng.pick([2, 3, 4])];
    const [gotA, gotB] = [x - forMonths(x, rate, months), y - forMonths(y, rate, months)];
    const right = gotA - (gotA + gotB) / 2;
    if (x - y < 10_000 || !whole(gotA, gotB, right)) return null;
    return {
      text: `${A} and ${B} need money. ${A} draws a bill for ${rupees(x)} on ${B}, and ${B} draws one for ${rupees(y)} on ${A}. Both bills are accepted and run for ${months} months. Each party discounts the bill drawn at ${rate}% a year. All proceeds are then to be shared equally. How much does ${A} pay to ${B} now?`,
      conventions: [BY_MONTHS],
      hints: ['What does each hold after discounting, and what should each hold?'],
      working: [
        { title: `Held by ${A}`, text: `${rupees(x)} − ${rupees(x - gotA)} = ${rupees(gotA)}` },
        { title: `Held by ${B}`, text: `${rupees(y)} − ${rupees(y - gotB)} = ${rupees(gotB)}` },
        { title: 'Payment', text: `${rupees(gotA)} − (${plus(gotA, gotB)}) ÷ 2 = ${rupees(right)}` },
      ],
      explanation: `${A} pays ${rupees(right)}, and then each holds ${rupees((gotA + gotB) / 2)}.`,
      answer: right,
      errors: [
        err(gotA - gotB, 'Paid the whole difference.', `Then ${B} would hold more than ${A}. Half of the difference makes them equal.`, true),
        err((x - y) / 2, 'Used the amounts of the bills.', 'Only the money received from the bank is shared.'),
        err(gotA / 2, `Shared the bill of ${A} alone.`, `${B} holds money from a bill too.`),
        err((gotA - y) / 2, `Left out the discount on the bill of ${B}.`, 'The bank charged it on both bills.'),
        err((x - gotB) / 2, `Left out the discount on the bill of ${A}.`, 'The bank charged it on both bills.'),
      ],
    };
  },
  check: (q) => (((nums(q)[0] ?? NaN) - (nums(q)[1] ?? NaN)) / 2) * (1 - (grab(q, /at (\d+)% a year/) * grab(q, /run for (\d+) months/)) / 1200),
});

/** A first bill, met out of a second one; amounts that every share divides. */
const pairOfBills = (rng: Rng) => {
  const [word, share] = rng.pick(SHARES);
  const x = rng.step(30_000, 66_000, 6000);
  const y = x + rng.step(12_000, 36_000, 6000);
  return { word, share, x, y, off: rng.step(480, 1800, 60) };
};

const second = figureTemplate({
  id: 'A35.money-sent-out-of-a-second-bill',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const { word, share, x, y, off } = pairOfBills(rng);
    const right = near(secondBill(x, y, off, share).remitted);
    if (!whole(right, near(off * share)) || right < 2000) return null;
    return {
      text: `${A} drew a bill for ${rupees(x)} on ${B} for mutual accommodation. ${A} took ${word} of the proceeds, and ${B} the rest. On the due date ${A} cannot send any money. Instead ${A} accepts a second bill for ${rupees(y)}, which ${B} discounts for ${rupees(y - off)}. With this money ${B} meets the first bill, and the proceeds of the second bill are shared in the same way as those of the first. How much does ${B} send to ${A}?`,
      conventions: [`${A} uses the share in the second bill first to cover the part that ${A} owes on the first bill. Discount is shared in the same ratio.`],
      hints: [`What is the share of ${A} in the proceeds of the second bill?`, `How much of it is already used up by ${A}’s part of the first bill?`],
      working: [
        { title: `Share of ${A} in the second proceeds`, text: `${rupees(y - off)}, of which ${word} = ${rupees(near((y - off) * share))}` },
        { title: `Part of ${A} in the first bill`, text: `${rupees(x)}, of which ${word} = ${rupees(near(x * share))}` },
        { title: `Sent to ${A}`, text: `${rupees(near((y - off) * share))} − ${rupees(near(x * share))} = ${rupees(right)}` },
      ],
      explanation: `${B} sends ${rupees(right)}. ${B} pays the first bill out of the second proceeds and keeps the rest.`,
      answer: right,
      errors: [
        err(near((y - x) * share), 'Used the amount of the second bill.', 'Only the money received from the bank can be shared.', true),
        err(near((y - off) * share), `Sent the whole share, and forgot ${A}’s part of the first bill.`, `${B} has just paid the first bill for both.`),
        err(y - off - x, 'Sent all that was left after the first bill.', `${B} has a share in the second proceeds too.`),
        err(near((y - off - x) * (1 - share)), `Used the share of ${B}.`, `${A} takes ${word}.`),
        err(near((y - x) * share - off), `Let ${A} bear the whole discount.`, 'Both bear it, in the agreed ratio.'),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, , got = NaN] = nums(q);
    return near((got - x) * shareIn(q));
  },
});

// ---------------------------------------------------------------- c7: insolvency

const PAISE = [25, 30, 40, 60, 75] as const;

const badDebt = figureTemplate({
  id: 'A35.bad-debt-after-a-dividend',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const p = rng.pick(PAISE);
    const [x, noting, open] = [rng.step(20_000, 70_000, 1000), rng.step(100, 500, 100), rng.step(3000, 12_000, 500)];
    const claim = x + noting + open;
    const right = (claim * (100 - p)) / 100;
    if (!whole(right, (x * (100 - p)) / 100)) return null;
    return {
      text: `${B}, who had accepted a bill for ${rupees(x)} in favour of ${A}, becomes insolvent. The bill is dishonoured, and ${A} pays noting charges of ${rupees(noting)}. ${B} also owes ${A} ${rupees(open)} for goods. The estate of ${B} pays ${p} paise in the rupee. What is the bad debt of ${A}?`,
      hints: [`List everything that ${B} owes.`, 'What is lost on each rupee?'],
      working: [
        { title: 'Total claim', text: `${plus(x, noting, open)} = ${rupees(claim)}` },
        { title: 'Lost', text: `${rupees(claim)} × ${100 - p}% = ${rupees(right)}` },
      ],
      explanation: `${A} receives ${rupees(claim - right)} and writes off ${rupees(right)}.`,
      answer: right,
      errors: [
        err(claim - right, 'Gave the dividend received.', `The bad debt is what the estate does not pay: ${100 - p} paise in the rupee.`, true),
        err((x * (100 - p)) / 100, 'Worked on the bill alone.', 'Noting charges and the price of the goods are owed as well.'),
        err(((x + open) * (100 - p)) / 100, 'Left out the noting charges.', `${A} can claim them from ${B}.`),
        err(claim, 'Wrote off the whole claim.', `The estate pays ${p} paise in the rupee.`),
        err(((x + noting) * (100 - p)) / 100, 'Left out the debt for goods.', 'All debts share in the dividend.'),
      ],
    };
  },
  check: (q) => nums(q).slice(0, 3).reduce((s, x) => s + x, 0) * (1 - grab(q, /pays (\d+) paise/) / 100),
});

const IN = { dis: 'Bill discounted with the bank, dishonoured today', held: 'Bill in hand, due next month', met: 'Bill endorsed to a supplier, met last month', open: 'Balance on open account', goods: 'Goods returned by the acceptor today, at invoice price' } as const;

const wholeClaim = figureTemplate({
  id: 'A35.dividend-on-the-whole-claim',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const p = rng.pick(PAISE);
    const v = { dis: rng.step(20_000, 50_000, 1000), held: rng.step(15_000, 40_000, 1000), met: rng.step(15_000, 40_000, 1000), open: rng.step(4000, 15_000, 1000), goods: rng.step(2000, 8000, 1000) };
    if (new Set([v.dis, v.held, v.met]).size < 3) return null;
    const claim = v.dis + v.held + v.open - v.goods;
    const right = (claim * p) / 100;
    return {
      text: `${B} becomes insolvent and will pay ${p} paise in the rupee. ${A} has drawn three bills on ${B}. How much does ${A} receive from the estate?`,
      tables: [listOf(IN, v)],
      conventions: ['All that is owed, due now or later, may be claimed. No interest or noting charges arise.'],
      hints: ['Which bills have not been paid by the acceptor?', 'Who has to pay the bank for the discounted bill?'],
      working: [
        { title: 'Claim', text: `${plus(v.dis, v.held, v.open)} − ${rupees(v.goods)} = ${rupees(claim)}` },
        { title: 'Dividend', text: `${rupees(claim)} × ${p}% = ${rupees(right)}` },
      ],
      explanation: `${A} receives ${rupees(right)}. ${A} has to repay the bank for the discounted bill, and can then claim it.`,
      answer: right,
      errors: [
        err((((claim - v.dis) * p) / 100), 'Left out the discounted bill.', `The bank takes the money back from ${A}, so ${A} claims it from the estate.`, true),
        err((((claim - v.held) * p) / 100), 'Left out the bill not yet due.', 'It will never be paid in full, so it is claimed now.'),
        err((((claim + v.met) * p) / 100), 'Included the bill that has been met.', 'The acceptor paid it last month.'),
        err((((claim + v.goods) * p) / 100), 'Did not deduct the goods returned.', 'They lower what is owed.'),
        err((claim * (100 - p)) / 100, 'Gave the part that is lost.', `The estate pays ${p} paise in the rupee.`),
      ],
    };
  },
  check: (q) => ((val(q, IN.dis) + val(q, IN.held) + val(q, IN.open) - val(q, IN.goods)) * grab(q, /pay (\d+) paise/)) / 100,
});

const insolventFriend = figureTemplate({
  id: 'A35.loss-when-an-accommodated-party-fails',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const p = rng.pick(PAISE);
    const { word, share, x, y, off } = pairOfBills(rng);
    const s = secondBill(x, y, off, share);
    const lost = (z: number) => near((z * (100 - p)) / 100);
    const right = lost(s.owed);
    if (!whole(near(s.remitted), near(off * share), right, lost(y)) || s.remitted < 2000) return null;
    return {
      text: `${A} and ${B} raise money on bills for each other. ${A} takes ${word} of all proceeds and bears the same part of all discount. ${B} met the first bill, for ${rupees(x)}, out of a second bill for ${rupees(y)}, which ${A} had accepted and ${B} had discounted for ${rupees(y - off)}. ${B} then sent ${A} the ${rupees(near(s.remitted))} due to ${A}. Before the second bill falls due, ${A} becomes insolvent and pays ${p} paise in the rupee. How much does ${B} lose?`,
      conventions: [`Before this, ${A} had sent no money for the first bill.`],
      hints: [`${A} fails to pay the second bill, but has ${A} had the use of all of it?`, 'Each party has to bear the agreed fraction of the bill still unpaid.'],
      working: [
        { title: `Owed by ${A}`, text: `First bill ${rupees(near(s.ownPartOfFirst))} + money sent ${rupees(near(s.remitted))} + discount ${rupees(near(off * share))} = ${rupees(near(s.owed))}` },
        { title: 'Check', text: `${rupees(y)}, of which ${word} = ${rupees(near(s.owed))}` },
        { title: `Loss of ${B}`, text: `${rupees(near(s.owed))} × ${100 - p}% = ${rupees(right)}` },
      ],
      explanation: `${B} must pay the bank the whole ${rupees(y)}, but only ${rupees(near(s.owed))} of it was for ${A}. ${B} loses ${rupees(right)}.`,
      answer: right,
      errors: [
        err(lost(y), 'Took the whole second bill as the debt.', `${B} had the use of the rest of the money.`, true),
        err(near((s.owed * p) / 100), 'Gave the dividend received.', `The loss is ${100 - p} paise in the rupee.`),
        err(lost(s.remitted + off * share), `Left out ${A}’s part of the first bill.`, `${B} had paid it for ${A}.`),
        err(lost((y - off) * share), 'Left out the discount.', `${A} bears ${word} of it.`),
        err(lost(x * share), 'Took only the first bill.', `${A} got money from the second bill as well.`),
        err(lost(x + y), 'Added the two bills.', 'The first bill was paid out of the second.'),
      ],
    };
  },
  check: (q) => near(((nums(q)[1] ?? NaN) * shareIn(q) * (100 - grab(q, /pays (\d+) paise/))) / 100),
});

export const figureTemplates: Template[] = [
  afterSight, collection, proceeds, badDebt, byDays, contingent, failedInSettlement, newBill, retired, maturity, crossed, wholeClaim, owes, instalments, rateOf, second, insolventFriend,
].map((t) => twoMarks(t as Template));

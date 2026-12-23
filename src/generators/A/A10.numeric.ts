/**
 * A10 numeric templates: discount on a bill (c3), interest on renewal (c5) and rebate on
 * retirement (c6). Each `verify` reads the printed facts back and recomputes the answer by its own route (dates by route B).
 */
import type { NumericQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  DISCOUNT_MONTHS,
  GRACE,
  MONTH_END,
  NO_HOLIDAY,
  WHOLE_ANSWER,
  addDays,
  addMonths,
  detail,
  detailAmount,
  details,
  err,
  fmt,
  fromOrdinal,
  meta,
  months,
  monthsLaterB,
  numericBody,
  numericOk,
  ordinal,
  parseDate,
  parties,
  randomDate,
  rebateMonths,
  renewalInterest,
  rupees,
  weekday,
  weekdayB,
  type Body,
} from './A10.shared';

const perYear = (rate: number) => `${rate}% a year`;

// ---------------------------------------------------------------- c3: discount on a bill

export const discountTemplate: Template<NumericQuestion> = {
  ...meta('A10.discount-on-bill', 'c3', 'numeric', 'easy', 2, 3),
  generate(rng): Body<NumericQuestion> | null {
    const [drawer, drawee] = parties(rng, 2) as [string, string];
    const amount = rng.step(12000, 300000, 6000);
    const rate = rng.pick([9, 10, 12, 15, 18]);
    const n = rng.int(3, 6);
    const k = rng.int(1, n - 2);
    const drawn = randomDate(rng);
    const discounted = addMonths(drawn, k);
    const left = n - k;
    const discount = (amount * rate * left) / 1200;
    return numericBody({
      prompt: rich(
        rng.pick([
          `${drawer} holds a bill accepted by ${drawee} and discounts it with the bank on the date shown. Find the discount charged by the bank.`,
          `On the date given below, ${drawer} gets the bill accepted by ${drawee} discounted with the bank. How much discount does the bank deduct?`,
        ]),
        [
          details([
            ['Amount of the bill', rupees(amount)],
            ['Date of the bill', fmt(drawn)],
            ['Term', `${n} months after date`],
            ['Date of discounting', fmt(discounted)],
            ['Rate of discount', perYear(rate)],
          ]),
        ],
      ),
      conventions: [DISCOUNT_MONTHS, WHOLE_ANSWER],
      hints: ['How many months of the term are still to run on the date of discounting?', 'Discount = amount × rate × months left ÷ 12.'],
      working: [
        { title: 'Months still to run', text: `${months(n)} − ${months(k)} already run = ${months(left)}` },
        { title: 'Discount', text: `${rupees(amount)} × ${rate}% × ${left}/12 = ${rupees(discount)}` },
      ],
      explanation: `The bank charges discount only for the ${months(left)} the bill still has to run: ${rupees(discount)}. ${drawer} receives ${rupees(amount - discount)}.`,
      answer: discount,
      errors: [
        err((amount * rate * n) / 1200, 'Charged discount for the whole term of the bill.', `${months(k)} of the term had already run when the bill was discounted; only ${months(left)} ${left === 1 ? 'remains' : 'remain'}.`, true),
        err(amount - discount, 'Gave the amount received from the bank.', 'That is the amount of the bill less the discount; the question asks for the discount itself.'),
        err((amount * rate * k) / 1200, 'Charged discount for the months already run.', 'The bank is paid for the months it waits for its money, which are the months still to run.'),
        err((amount * rate) / 100, 'Charged discount for a full year.', `The rate is a yearly rate; the bill has only ${months(left)} to run.`),
        err((amount * rate * (left > 2 ? left - 1 : left + 1)) / 1200, `Counted one month too ${left > 2 ? 'few' : 'many'}.`, `From ${fmt(discounted)} the bill has ${months(left)} to run.`),
      ],
    });
  },
  verify(q) {
    const amount = detailAmount(q, 'Amount of the bill');
    const rate = detailAmount(q, 'Rate of discount');
    const n = detailAmount(q, 'Term');
    const drawn = parseDate(detail(q, 'Date of the bill'));
    const disc = parseDate(detail(q, 'Date of discounting'));
    if (drawn === undefined || disc === undefined || drawn.d !== disc.d) return false;
    const run = disc.y * 12 + disc.m - (drawn.y * 12 + drawn.m);
    return run > 0 && run < n && numericOk(q, (amount * rate * (n - run)) / 1200);
  },
};

// ---------------------------------------------------------------- c5: renewal

function renewalFacts(q: NumericQuestion) {
  return {
    amount: detailAmount(q, 'Amount of the old bill'),
    noting: detail(q, 'Noting charges') === undefined ? 0 : detailAmount(q, 'Noting charges'),
    cash: detailAmount(q, 'Cash paid by the acceptor'),
    rate: detailAmount(q, 'Rate of interest'),
    m: detailAmount(q, 'Term of the new bill'),
  };
}

export const renewalInterestTemplate: Template<NumericQuestion> = {
  ...meta('A10.renewal-interest', 'c5', 'numeric', 'easy', 2, 2),
  generate(rng) {
    const [drawer, drawee] = parties(rng, 2) as [string, string];
    const amount = rng.step(18000, 300000, 6000);
    const cash = rng.step(6000, Math.floor(amount / 12000) * 6000, 6000);
    const rate = rng.pick([6, 9, 10, 12, 15, 18]);
    const m = rng.int(1, 4);
    const due = randomDate(rng);
    const renewed = amount - cash;
    const interest = (renewed * rate * m) / 1200;
    return numericBody({
      prompt: rich(
        rng.pick([
          `A bill drawn by ${drawer} and accepted by ${drawee} falls due on ${fmt(due)}. ${drawee} cannot meet it in full, pays part in cash, and accepts a new bill for the balance with interest. Find the interest charged.`,
          `On ${fmt(due)}, ${drawee} asks ${drawer} to renew a bill. ${drawee} pays the cash below and accepts a new bill for the rest plus interest. How much interest is included in the new bill?`,
        ]),
        [
          details([
            ['Amount of the old bill', rupees(amount)],
            ['Cash paid by the acceptor', rupees(cash)],
            ['Rate of interest', perYear(rate)],
            ['Term of the new bill', months(m)],
          ]),
        ],
      ),
      conventions: [renewalInterest(rate), WHOLE_ANSWER],
      hints: ['Interest is charged only on the amount that is renewed.', 'Interest = amount renewed × rate × months ÷ 12.'],
      working: [
        { title: 'Amount renewed', text: `${rupees(amount)} − ${rupees(cash)} = ${rupees(renewed)}` },
        { title: 'Interest', text: `${rupees(renewed)} × ${rate}% × ${m}/12 = ${rupees(interest)}` },
      ],
      explanation: `Only ${rupees(renewed)} is renewed, so the interest for ${months(m)} is ${rupees(interest)}.`,
      answer: interest,
      errors: [
        err((amount * rate * m) / 1200, 'Charged interest on the full amount of the old bill.', `${drawee} paid ${rupees(cash)} in cash, so interest runs only on the ${rupees(renewed)} renewed.`, true),
        err((renewed * rate) / 100, 'Charged interest for a full year.', `The new bill runs for ${months(m)} only.`),
        err((cash * rate * m) / 1200, 'Charged interest on the cash paid.', 'The cash is settled at once. Interest runs on the part still owed.'),
        err((renewed * rate * (m + 1)) / 1200, 'Charged a month more than the term of the new bill.', `The new bill runs for ${months(m)}.`),
        err(renewed + interest, 'Gave the amount of the new bill.', 'The new bill is the amount renewed plus interest; the question asks for the interest alone.'),
      ],
    });
  },
  verify(q) {
    const f = renewalFacts(q);
    return numericOk(q, ((f.amount + f.noting - f.cash) * f.rate * f.m) / 1200);
  },
};

export const renewalNewBillTemplate: Template<NumericQuestion> = {
  ...meta('A10.renewal-new-bill', 'c5', 'numeric', 'medium', 3, 3),
  generate(rng) {
    const [drawer, drawee] = parties(rng, 2) as [string, string];
    const amount = rng.step(18000, 300000, 6000);
    const cash = rng.step(Math.ceil((amount * 0.3) / 6000) * 6000, Math.floor(amount / 12000) * 6000, 6000);
    const noted = rng.bool();
    const noting = noted ? rng.step(100, 500, 100) : 0;
    const rate = noted ? 12 : rng.pick([10, 12, 15, 18]);
    const m = rng.int(2, 4);
    const renewed = amount + noting - cash;
    const interest = (renewed * rate * m) / 1200;
    const fresh = renewed + interest;
    const rows: [string, string][] = [
      ['Amount of the old bill', rupees(amount)],
      ...(noted ? [['Noting charges', rupees(noting)] as [string, string]] : []),
      ['Cash paid by the acceptor', rupees(cash)],
      ['Rate of interest', perYear(rate)],
      ['Term of the new bill', months(m)],
    ];
    const story = noted
      ? `A bill drawn by ${drawer} on ${drawee} was dishonoured on its due date and noted; ${drawer} paid the noting charges. ${drawee} then paid part of the amount due in cash and accepted a new bill for the balance with interest.`
      : `${drawee} could not meet a bill drawn by ${drawer} on its due date and asked for it to be renewed. ${drawee} paid part in cash and accepted a new bill for the balance with interest.`;
    return numericBody({
      prompt: rich(`${story} Find the amount of the new bill.`, [details(rows)]),
      conventions: [
        renewalInterest(rate),
        ...(noted ? ['The noting charges are recovered from the acceptor and form part of the amount due.'] : []),
        WHOLE_ANSWER,
      ],
      hints: [
        noted ? 'Amount due = old bill + noting charges.' : 'Amount due = the old bill.',
        'Take off the cash paid, then add interest on what is left.',
      ],
      working: [
        { title: 'Amount renewed', text: noted ? `${rupees(amount)} + ${rupees(noting)} − ${rupees(cash)} = ${rupees(renewed)}` : `${rupees(amount)} − ${rupees(cash)} = ${rupees(renewed)}` },
        { title: 'Interest', text: `${rupees(renewed)} × ${rate}% × ${m}/12 = ${rupees(interest)}` },
        { title: 'New bill', text: `${rupees(renewed)} + ${rupees(interest)} = ${rupees(fresh)}` },
      ],
      explanation: `The new bill covers the ${rupees(renewed)} still due plus interest of ${rupees(interest)} for ${months(m)}: ${rupees(fresh)}.`,
      answer: fresh,
      errors: [
        err(renewed + ((amount + noting) * rate * m) / 1200, 'Charged interest on the amount due before the cash payment.', `Interest runs only on the ${rupees(renewed)} left after the cash paid.`, true),
        err(renewed * (1 + rate / 100), 'Charged interest for a full year.', `The new bill runs for ${months(m)} only.`),
        err(renewed, 'Left out the interest.', `The new bill includes interest for its ${m}-month term.`),
        err(amount + noting + ((amount + noting) * rate * m) / 1200, 'Did not deduct the cash paid.', `${drawee} paid ${rupees(cash)} in cash, which reduces the amount renewed.`),
        ...(noted ? [err(amount - cash + ((amount - cash) * rate * m) / 1200, 'Left out the noting charges.', 'The noting charges paid by the drawer are recovered from the acceptor, so they are part of the amount renewed.')] : []),
      ],
    });
  },
  verify(q) {
    const f = renewalFacts(q);
    const renewed = f.amount + f.noting - f.cash;
    return numericOk(q, renewed * (1 + (f.rate * f.m) / 1200));
  },
};

// ---------------------------------------------------------------- c6: retirement with rebate

export const rebateMonthsTemplate: Template<NumericQuestion> = {
  ...meta('A10.rebate-months', 'c6', 'numeric', 'easy', 2, 2),
  generate(rng) {
    const [drawer, drawee] = parties(rng, 2) as [string, string];
    const amount = rng.step(12000, 300000, 6000);
    const rate = rng.pick([6, 9, 10, 12, 15, 18]);
    const term = rng.int(3, 6);
    const early = rng.int(1, term - 1);
    const rebate = (amount * rate * early) / 1200;
    return numericBody({
      prompt: rich(
        rng.pick([
          `${drawee} accepted a bill drawn by ${drawer}, payable ${term} months after date. Having funds to spare, ${drawee} retires the bill ${months(early)} before its due date, and ${drawer} allows a rebate. Find the rebate.`,
          `${drawer} agrees to let ${drawee} pay a bill early, with a rebate. Using the details below, find the rebate allowed.`,
        ]),
        [
          details([
            ['Amount of the bill', rupees(amount)],
            ['Term', `${term} months after date`],
            ['Paid before the due date by', months(early)],
            ['Rate of rebate', perYear(rate)],
          ]),
        ],
      ),
      conventions: [rebateMonths(rate), WHOLE_ANSWER],
      hints: ['The rebate is for the time saved, not for the whole term.', 'Rebate = amount × rate × months early ÷ 12.'],
      working: [{ title: 'Rebate', text: `${rupees(amount)} × ${rate}% × ${early}/12 = ${rupees(rebate)}` }],
      explanation: `The bill is paid ${months(early)} early, so the rebate is ${rupees(rebate)} and ${drawee} pays ${rupees(amount - rebate)}.`,
      answer: rebate,
      errors: [
        err((amount * rate * term) / 1200, 'Allowed rebate for the whole term of the bill.', `The bill is paid only ${months(early)} early; rebate is for that time alone.`, true),
        err((amount * rate * (early + 1)) / 1200, 'Counted one month too many.', `The bill is paid ${months(early)} before its due date.`),
        err(amount - rebate, 'Gave the amount paid by the acceptor.', 'That is the bill less the rebate; the question asks for the rebate.'),
        err((amount * rate) / 100, 'Allowed rebate for a full year.', `The rate is yearly, and the bill is paid only ${months(early)} early.`),
        err((amount * rate * (term - early)) / 1200, 'Allowed rebate for the months the bill had already run.', 'Rebate rewards paying early, so it is for the months saved before the due date.'),
      ],
    });
  },
  verify(q) {
    return numericOk(q, (detailAmount(q, 'Amount of the bill') * detailAmount(q, 'Rate of rebate') * detailAmount(q, 'Paid before the due date by')) / 1200);
  },
};

export const rebateDaysTemplate: Template<NumericQuestion> = {
  ...meta('A10.rebate-days', 'c6', 'numeric', 'complex', 3),
  generate(rng) {
    const [drawer, drawee] = parties(rng, 2) as [string, string];
    const amount = rng.step(20000, 500000, 1000);
    const rate = rng.pick([6, 9, 10, 12, 15]);
    const n = rng.int(2, 4);
    const drawn = randomDate(rng);
    const end = addMonths(drawn, n);
    const due = addDays(end, 3);
    if (weekday(due) === 0) return null;
    const u = rng.int(15, 60);
    const retired = addDays(due, -u);
    const at = (days: number, base = 36500) => Math.round((amount * rate * days) / base);
    const rebate = at(u);
    return numericBody({
      prompt: rich(
        rng.pick([
          `${drawee} accepted a bill drawn by ${drawer} and retires it on the date given below. ${drawer} allows a rebate for the days saved. Find the rebate.`,
          `Using the details below, find the rebate ${drawer} allows when ${drawee} retires the bill before it matures.`,
        ]),
        [
          details([
            ['Amount of the bill', rupees(amount)],
            ['Date of the bill', fmt(drawn)],
            ['Term', `${n} months after date`],
            ['Date of retirement', fmt(retired)],
            ['Rate of rebate', perYear(rate)],
          ]),
        ],
      ),
      conventions: [
        GRACE,
        MONTH_END,
        NO_HOLIDAY,
        `Rebate is allowed at ${rate}% a year for the exact number of days from the date of retirement to the due date (excluding the date of retirement), on a 365-day year.`,
        'Round the rebate to the nearest rupee.',
      ],
      hints: ['Find the due date first, with the three days of grace.', 'Count the days from the day after retirement up to and including the due date.', 'Rebate = amount × rate × days ÷ 365.'],
      working: [
        { title: 'Due date', text: `${fmt(drawn)} + ${months(n)} = ${fmt(end)}; + 3 days of grace = ${fmt(due)}` },
        { title: 'Days saved', text: `${fmt(retired)} to ${fmt(due)} = ${u} days` },
        { title: 'Rebate', text: `${rupees(amount)} × ${rate}% × ${u}/365 = ${rupees(rebate)} (to the nearest rupee)` },
      ],
      explanation: `The bill is due on ${fmt(due)}, so retiring it on ${fmt(retired)} saves ${u} days, and the rebate is ${rupees(rebate)}.`,
      answer: rebate,
      errors: [
        err(at(u - 3), 'Left out the days of grace in finding the due date.', `The bill is due on ${fmt(due)}, three days after its term ends, so ${u} days are saved, not ${u - 3}.`, true),
        err(at(u + 1), 'Counted the date of retirement as a day saved.', 'The days are counted from the day after retirement up to and including the due date.'),
        err(at(u, 36000), 'Used a 360-day year.', 'The rebate is worked on a 365-day year.'),
        err(amount - rebate, 'Gave the amount paid by the acceptor.', 'That is the bill less the rebate; the question asks for the rebate.'),
      ],
    });
  },
  verify(q) {
    const amount = detailAmount(q, 'Amount of the bill');
    const rate = detailAmount(q, 'Rate of rebate');
    const n = detailAmount(q, 'Term');
    const drawn = parseDate(detail(q, 'Date of the bill'));
    const retired = parseDate(detail(q, 'Date of retirement'));
    if (drawn === undefined || retired === undefined) return false;
    const due = fromOrdinal(ordinal(monthsLaterB(drawn, n)) + 3);
    const days = ordinal(due) - ordinal(retired);
    return days > 0 && weekdayB(due) !== 0 && numericOk(q, Math.round((amount * rate * days) / 36500));
  },
};

export const numericTemplates: Template[] = [
  discountTemplate,
  renewalInterestTemplate,
  renewalNewBillTemplate,
  rebateMonthsTemplate,
  rebateDaysTemplate,
] as Template[];

/**
 * A10 multiple choice added for the Foundation paper: a bill endorsed against a debt of a different amount, two bills
 * discounted on one day (c3), and a renewed bill whose amount and due date are both asked (c5).
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, answerText, numericMcq, rupeesIn, shows, textMcq, withRetries } from '../shared/objective';
import {
  GRACE,
  NO_HOLIDAY,
  WHOLE,
  addDays,
  addMonths,
  datesIn,
  err,
  fmt,
  fromOrdinal,
  meta,
  months,
  monthsLaterB,
  ordinal,
  parties,
  randomDate,
  renewalInterest,
  rupees,
} from './A10.shared';

const twelfths = (amount: number, rate: number, m: number) => (amount * rate * m) / 1200;

// ---------------------------------------------------------------- c3: endorsed in full settlement

export const mcqEndorsedInSettlementTemplate: Template<McqQuestion> = {
  ...meta('A10.mcq-endorsed-in-settlement', 'c3', 'mcq', 'medium', 1),
  generate: withRetries((rng) => {
    const [holder = '', acceptor = '', supplier = ''] = parties(rng, 3);
    const bill = rng.step(20000, 150000, 1000);
    const gap = rng.step(500, 3000, 100);
    const debt = bill + gap;
    const [S, B] = [`${supplier} A/c`, 'Bills Receivable A/c'];
    return textMcq(rng, {
      prompt: rich(`${holder} owes ${supplier} ${rupees(debt)} and holds a bill of ${rupees(bill)} accepted by ${acceptor}. ${supplier} takes the bill in full settlement. Which entry is right in the books of ${holder}?`),
      conventions: [WHOLE],
      hints: ['How much of the debt is cleared, and how much does the bill in hand stand at?', 'The part of the debt that need not be paid is a gain.'],
      working: [
        { title: 'Debt cleared', text: `${rupees(debt)}, all of it` },
        { title: 'Given up', text: `The bill of ${rupees(bill)}` },
        { title: 'Gain', text: `${rupees(debt)} - ${rupees(bill)} = ${rupees(gap)}` },
      ],
      explanation: `The whole debt of ${rupees(debt)} is settled by a bill of ${rupees(bill)}, so ${rupees(gap)} is discount received.`,
      correct: `Dr ${S} ${rupees(debt)}; Cr ${B} ${rupees(bill)}; Cr Discount Received A/c ${rupees(gap)}`,
      errors: [
        err(`Dr ${S} ${rupees(debt)}; Cr ${acceptor} A/c ${rupees(bill)}; Cr Discount Received A/c ${rupees(gap)}`, `Credited ${acceptor} A/c.`, `That account was settled when the bill was accepted. What ${holder} gives up now is the bill.`, true),
        err(`Dr ${S} ${rupees(bill)}; Dr Discount Received A/c ${rupees(gap)}; Cr ${B} ${rupees(debt)}`, 'Treated the discount as a loss.', 'The bill given up is smaller than the debt it settles, which is a gain. The bill leaves the books at its own amount.'),
        err(`Dr ${S} ${rupees(debt)}; Cr ${B} ${rupees(bill)}; Cr Discount on Bills A/c ${rupees(gap)}`, 'Used the account for the bank’s discount.', 'Discount on Bills A/c is for the charge a bank makes. This discount comes from a creditor.'),
      ],
    });
  }),
  verify(q) {
    const [debt = NaN, bill = NaN] = rupeesIn(q.prompt.text);
    const supplier = /owes (.+?) ₹/.exec(q.prompt.text)?.[1] ?? '';
    return debt > bill && answerText(q) === `Dr ${supplier} A/c ${rupees(debt)}; Cr Bills Receivable A/c ${rupees(bill)}; Cr Discount Received A/c ${rupees(debt - bill)}`;
  },
};

// ---------------------------------------------------------------- c3: two bills discounted on one day

export const mcqTwoBillsDiscountedTemplate: Template<McqQuestion> = {
  ...meta('A10.mcq-two-bills-discounted', 'c3', 'mcq', 'complex', 2),
  generate: withRetries((rng) => {
    const [holder = '', a = '', b = ''] = parties(rng, 3);
    const rate = rng.pick([9, 12, 15]);
    const [x, y] = [rng.step(20000, 120000, 4000), rng.step(20000, 120000, 4000)];
    const day = rng.int(1, 28);
    const on = { y: rng.int(2024, 2026), m: rng.int(5, 10), d: day };
    const [gone1, gone2] = rng.shuffle([1, 2]) as [number, number];
    const [left1, left2] = rng.shuffle([1, 2, 3]).slice(0, 2) as [number, number];
    if (gone1 + left1 === gone2 + left2) return null;
    const bills = [
      { who: a, amount: x, gone: gone1, left: left1 },
      { who: b, amount: y, gone: gone2, left: left2 },
    ];
    const d = bills.map((t) => twelfths(t.amount, rate, t.left));
    const full = bills.map((t) => twelfths(t.amount, rate, t.left + t.gone));
    const past = bills.map((t) => twelfths(t.amount, rate, t.gone));
    const sum = (n: number[]) => n.reduce((s, v) => s + v, 0);
    if (![...d, ...full, ...past].every(Number.isInteger)) return null;
    const total = x + y;
    return numericMcq(rng, {
      prompt: rich(`On ${fmt(on)} ${holder} discounts both the bills below with the bank at ${rate}% a year. How much does the bank pay in all?`, [
        table(['Accepted by', 'Date of the bill', 'Term', 'Amount'], bills.map((t) => [t.who, fmt(addMonths(on, -t.gone)), months(t.gone + t.left), rupees(t.amount)])),
      ]),
      conventions: ['Discount is charged on the amount of each bill for the months it still has to run, ignoring days of grace.', WHOLE],
      hints: ['For each bill, take off the months already gone from its term.', 'Take both discounts off the total of the two bills.'],
      working: [
        ...bills.map((t, i) => ({ title: `Discount on the bill of ${t.who}`, text: `${rupees(t.amount)} × ${rate}% × ${t.left}/12 = ${rupees(d[i] ?? 0)}` })),
        { title: 'Received', text: `${rupees(total)} - ${rupees(sum(d))} = ${rupees(total - sum(d))}` },
      ],
      explanation: `The bills have ${months(left1)} and ${months(left2)} still to run. The discounts come to ${rupees(sum(d))}, and the bank pays the rest.`,
      answer: total - sum(d),
      errors: [
        err(total - sum(full), 'Charged discount for the whole term of each bill.', 'The bank charges only for the months it has to wait.', true),
        err(total - sum(past), 'Charged discount for the months already gone.', 'Those months are over. The bank waits for the months that are left.'),
        err(total + sum(d), 'Added the discount.', 'Discount is what the bank keeps back, so less than the amount of the bills is received.'),
        err(total - (d[0] ?? 0), 'Took off the discount on the first bill only.', 'The second bill has a discount of its own.'),
      ],
      format: RUPEES,
      minGap: 60,
    });
  }),
  verify(q) {
    const on = datesIn(q.prompt.text)[0];
    const rate = Number(/at (\d+)%/.exec(q.prompt.text)?.[1] ?? NaN);
    if (!on) return false;
    let got = 0;
    for (const [, dated = '', term = '', amount = ''] of q.prompt.tables?.[0]?.rows ?? []) {
      const from = datesIn(dated)[0];
      if (!from) return false;
      const gone = on.y * 12 + on.m - (from.y * 12 + from.m);
      const n = rupeesIn(amount)[0] ?? NaN;
      got += n - (n * (rate / 100) * (parseInt(term, 10) - gone)) / 12;
    }
    return shows(q, Math.round(got));
  },
};

// ---------------------------------------------------------------- c5: amount and due date of the new bill

const newBill = (amount: number, due: string) => `${rupees(amount)}, due on ${due}`;

export const mcqRenewedBillTemplate: Template<McqQuestion> = {
  ...meta('A10.mcq-renewed-bill', 'c5', 'mcq', 'complex', 2),
  generate: withRetries((rng) => {
    const [drawer = '', acceptor = ''] = parties(rng, 2);
    const rate = rng.pick([9, 12, 15, 18]);
    const m = rng.int(2, 4);
    const bill = rng.step(30000, 150000, 2000);
    const cash = rng.step(Math.ceil((bill * 0.2) / 2000) * 2000, Math.floor((bill * 0.6) / 2000) * 2000, 2000);
    const left = bill - cash;
    const interest = twelfths(left, rate, m);
    const onAll = twelfths(bill, rate, m);
    if (![interest, onAll].every(Number.isInteger)) return null;
    const on = randomDate(rng);
    const end = addMonths(on, m);
    const due = addDays(end, 3);
    return textMcq(rng, {
      prompt: rich(`On ${fmt(on)} ${acceptor} cannot meet a bill of ${rupees(bill)} drawn by ${drawer}. ${acceptor} pays ${rupees(cash)} in cash and accepts a new bill, dated the same day and payable ${months(m)} after date, for the rest with interest. What are the amount and the due date of the new bill?`),
      conventions: [renewalInterest(rate), GRACE, NO_HOLIDAY],
      hints: ['Take off the cash before working out the interest.', 'The new bill is a fresh bill payable after date, so it has its own days of grace.'],
      working: [
        { title: 'Amount renewed', text: `${rupees(bill)} - ${rupees(cash)} = ${rupees(left)}` },
        { title: 'Interest', text: `${rupees(left)} × ${rate}% × ${m}/12 = ${rupees(interest)}` },
        { title: 'New bill', text: `${rupees(left)} + ${rupees(interest)} = ${rupees(left + interest)}` },
        { title: 'Due date', text: `${fmt(end)} + 3 days = ${fmt(due)}` },
      ],
      explanation: `Interest runs on the ${rupees(left)} still owed, which makes the new bill ${rupees(left + interest)}. Its term ends on ${fmt(end)} and three days of grace take it to ${fmt(due)}.`,
      correct: newBill(left + interest, fmt(due)),
      errors: [
        err(newBill(left + interest, fmt(end)), 'Left out the days of grace.', 'The new bill is payable after date, so three days are added to the end of its term.', true),
        err(newBill(left + onAll, fmt(due)), 'Charged interest on the whole of the old bill.', `${rupees(cash)} was paid at once, so interest runs only on the rest.`),
        err(newBill(left + onAll, fmt(end)), 'Charged interest on the whole of the old bill and left out the days of grace.', `Interest runs on ${rupees(left)}, and three days are added to the end of the term.`),
      ],
    });
  }),
  verify(q) {
    const on = datesIn(q.prompt.text)[0];
    const [bill = NaN, cash = NaN] = rupeesIn(q.prompt.text);
    const m = Number(/payable (\d+) months? after date/.exec(q.prompt.text)?.[1] ?? NaN);
    const rate = Number(/at (\d+)%/.exec(q.conventions[0] ?? '')?.[1] ?? NaN);
    if (!on) return false;
    const due = fromOrdinal(ordinal(monthsLaterB(on, m)) + 3);
    return answerText(q) === newBill((bill - cash) * (1 + (rate * m) / 1200), fmt(due));
  },
};

export const examOnlyTemplates: Template[] = [mcqEndorsedInSettlementTemplate, mcqTwoBillsDiscountedTemplate, mcqRenewedBillTemplate];

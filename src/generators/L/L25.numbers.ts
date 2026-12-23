/** L25 questions worked from printed facts: dates, the step that failed, sums of money, and who answers for a company. */
import type { CommonError } from '@/content/types';
import { rich, table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import { FIRMS, PEOPLE, err, numbersIn } from './L21.kit';
import {
  CAUSE_DAY, COUNTING, DEPOSIT_PCT, FINE_TIMES, INTERIM_PCT, NOTICE_DAYS, PAY_DAYS, PERIODS, VALIDITY_MONTHS, VALIDITY_TEXT,
  addDays, addMonths, custom, fmt, isAfter, parseDay, walkDays, walkMonths, type Ymd,
} from './L25.shared';

const rs = (n: number) => formatRupees(n);

const EVENT = {
  cheque: 'Date on the cheque',
  presented: 'Cheque presented to the bank',
  info: 'Payee told by the bank that the cheque was returned',
  sent: 'Written notice of demand sent',
  received: 'Notice received by the drawer',
  filed: 'Complaint filed',
} as const;
type Key = keyof typeof EVENT;
type Line = Record<Exclude<Key, 'filed'>, Ymd>;

function makeLine(rng: Rng): Line {
  const cheque: Ymd = { y: 2026, m: rng.int(1, 9), d: rng.int(1, 28) };
  const presented = addDays(cheque, rng.int(5, 40));
  const info = addDays(presented, rng.int(1, 5));
  const sent = addDays(info, rng.int(3, 20));
  const received = addDays(sent, rng.int(2, 6));
  return { cheque, presented, info, sent, received };
}

const rowsOf = (t: Partial<Record<Key, Ymd>>, keys: Key[]) => keys.map((k) => [EVENT[k], fmt(t[k] as Ymd)]);
const readLine = (rows: string[][], k: Key) => parseDay(rows.find((r) => r[0] === EVENT[k])?.[1]);

// ---------------------------------------------------------------- c2: one date

type Ask = 'present' | 'notice' | 'pay' | 'complaint';
const ASK: Record<Ask, { q: string; keys: Key[] }> = {
  present: { q: 'What is the last date on which the cheque can be presented?', keys: ['cheque'] },
  notice: { q: 'What is the last date for making the demand by a written notice?', keys: ['cheque', 'presented', 'info'] },
  pay: { q: 'What is the last date on which the drawer can pay and avoid the offence?', keys: ['info', 'sent', 'received'] },
  complaint: { q: 'What is the last date for filing the complaint?', keys: ['info', 'sent', 'received'] },
};

export const lastDate = custom(
  'mcq-last-date',
  'c2',
  'complex',
  (rng) => {
    const t = makeLine(rng);
    const ask = rng.pick<Ask>(['present', 'notice', 'pay', 'complaint', 'complaint']);
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const lastPay = addDays(t.received, PAY_DAYS);
    const cause = addDays(lastPay, 1);
    const answer = { present: addMonths(t.cheque, VALIDITY_MONTHS), notice: addDays(t.info, NOTICE_DAYS), pay: lastPay, complaint: addMonths(cause, 1) }[ask];
    const count = {
      present: `${fmt(t.cheque)} and ${VALIDITY_TEXT} give ${fmt(answer)}`,
      notice: `${fmt(t.info)}, when the bank’s information came, and ${NOTICE_DAYS} days give ${fmt(answer)}`,
      pay: `${fmt(t.received)}, when the notice was received, and ${PAY_DAYS} days give ${fmt(answer)}`,
      complaint: `The ${PAY_DAYS} days for payment end on ${fmt(lastPay)}, so the cause of action arises on ${fmt(cause)}, and one month more gives ${fmt(answer)}`,
    }[ask];
    const slips: Record<Ask, CommonError<string>[]> = {
      present: [
        err(fmt(addDays(t.cheque, NOTICE_DAYS)), 'Used the 30 days for the notice.', `Presentation depends on the validity of the cheque, ${VALIDITY_TEXT}.`, true),
        err(fmt(addDays(answer, -1)), 'Counted the date of the cheque as the first day.', 'The day a period starts from is left out.'),
        err(fmt(addMonths(t.cheque, VALIDITY_MONTHS - 1)), 'Counted the month of the cheque as the first month.', `${VALIDITY_TEXT} must pass after the date of the cheque.`),
      ],
      notice: [
        err(fmt(addDays(t.presented, NOTICE_DAYS)), 'Counted from the day of presentation.', 'The 30 days run from the bank’s information to the payee.', true),
        err(fmt(addDays(t.cheque, NOTICE_DAYS)), 'Counted from the date of the cheque.', 'The 30 days run from the bank’s information to the payee.'),
        err(fmt(addDays(answer, -1)), 'Counted the day of the information as the first day.', 'The day a period starts from is left out.'),
      ],
      pay: [
        err(fmt(addDays(t.sent, PAY_DAYS)), 'Counted from the day the notice was sent.', 'The 15 days run from the day it is received.', true),
        err(fmt(addDays(t.info, PAY_DAYS)), 'Counted from the bank’s information.', 'The 15 days run from receipt of the notice.'),
        err(fmt(addDays(t.received, NOTICE_DAYS)), 'Used the 30 days for the notice.', 'The drawer has 15 days to pay.'),
        err(fmt(addDays(answer, -1)), 'Counted the day of receipt as the first day.', 'The day a period starts from is left out.'),
      ],
      complaint: [
        err(fmt(addMonths(t.received, 1)), 'Counted the month from receipt of the notice.', 'The month starts only when the cause of action arises, after the 15 days.', true),
        err(fmt(lastPay), 'Stopped at the last day for payment.', 'The time for the complaint begins after that day.'),
        err(fmt(addMonths(addDays(addDays(t.sent, PAY_DAYS), 1), 1)), 'Counted the 15 days from the day the notice was sent.', 'They run from the day it is received.'),
        err(fmt(addMonths(t.info, 1)), 'Counted the month from the bank’s information.', 'The month starts only when the cause of action arises.'),
      ],
    };
    return {
      prompt: rich(`${p} gave ${q} a cheque for a debt.${ask === 'present' ? '' : ' It was returned for insufficient funds.'} ${ASK[ask].q}`, [table(['Event', 'Date'], rowsOf(t, ASK[ask].keys))]),
      conventions: [PERIODS, COUNTING, CAUSE_DAY],
      hints: ['Find the event from which the period runs.', 'Leave out that day when you count.'],
      working: [{ title: 'Count the period', text: `${count}.` }],
      explanation: `${count}.`,
      correct: fmt(answer),
      errors: slips[ask],
    };
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const ask = (Object.keys(ASK) as Ask[]).find((a) => q.prompt.text.endsWith(ASK[a].q));
    const from = readLine(rows, ask === 'present' ? 'cheque' : ask === 'notice' ? 'info' : 'received');
    if (ask === undefined || from === undefined) return undefined;
    if (ask === 'present') return fmt(walkMonths(from, VALIDITY_MONTHS));
    if (ask === 'notice') return fmt(walkDays(from, NOTICE_DAYS));
    return fmt(ask === 'pay' ? walkDays(from, PAY_DAYS) : walkMonths(walkDays(from, PAY_DAYS + 1), 1));
  },
);

// ---------------------------------------------------------------- c2: which step was out of time?

const STEP = {
  present: 'The cheque was presented too late',
  notice: 'The notice was sent too late',
  early: 'The complaint was filed too early',
  late: 'The complaint was filed too late',
  none: 'Every step was taken in time',
} as const;
type Step = keyof typeof STEP;

export const stepFailed = custom(
  'mcq-which-step-failed',
  'c2',
  'complex',
  (rng) => {
    const fault = rng.pick<Step>(['present', 'notice', 'early', 'late', 'none']);
    const t = makeLine(rng);
    if (fault === 'present') t.presented = addDays(addMonths(t.cheque, VALIDITY_MONTHS), rng.int(2, 15));
    t.info = addDays(t.presented, rng.int(1, 5));
    t.sent = addDays(t.info, fault === 'notice' ? NOTICE_DAYS + rng.int(2, 9) : rng.int(8, 28));
    t.received = addDays(t.sent, rng.int(2, 6));
    const lastPay = addDays(t.received, PAY_DAYS);
    const cause = addDays(lastPay, 1);
    const lastFile = addMonths(cause, 1);
    const filed = fault === 'early' ? addDays(t.received, rng.int(6, 13)) : fault === 'late' ? addDays(lastFile, rng.int(2, 12)) : addDays(cause, rng.int(4, 24));
    const lastPresent = addMonths(t.cheque, VALIDITY_MONTHS);
    const lastNotice = addDays(t.info, NOTICE_DAYS);
    const facts: Record<Exclude<Step, 'none'>, string> = {
      present: `The cheque could be presented up to ${fmt(lastPresent)}; it was presented on ${fmt(t.presented)}.`,
      notice: `The notice could be sent up to ${fmt(lastNotice)}; it was sent on ${fmt(t.sent)}.`,
      early: `The drawer had up to ${fmt(lastPay)} to pay, so a complaint could be filed from ${fmt(cause)}; it was filed on ${fmt(filed)}.`,
      late: `The complaint could be filed up to ${fmt(lastFile)}; it was filed on ${fmt(filed)}.`,
    };
    const slipOf: Record<Step, string> = {
      present: 'Took a presentation within the validity of the cheque for a late one.',
      notice: 'Counted the 30 days from a day before the bank’s information.',
      early: 'Gave the drawer more than 15 days, or counted from a later day.',
      late: 'Counted the month from receipt of the notice.',
      none: 'Missed the step that was out of time.',
    };
    const others = (Object.keys(STEP) as Step[]).filter((s) => s !== fault);
    const key: Step = fault === 'none' ? 'late' : 'none';
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const all = { ...t, filed };
    return {
      prompt: rich(`${p}’s cheque to ${q}, given for a debt, was returned unpaid. ${p} has not paid. Which step, if any, was out of time?`, [table(['Event', 'Date'], rowsOf(all, ['cheque', 'presented', 'info', 'sent', 'received', 'filed']))]),
      conventions: [PERIODS, COUNTING, CAUSE_DAY, 'The demand is made on the day the notice is sent. Nobody has asked the court to excuse any delay.'],
      hints: ['Check the steps in order: presentation, notice, complaint.', 'A complaint can be too early as well as too late.'],
      working: [
        { title: 'Presentation', text: facts.present },
        { title: 'Notice', text: facts.notice },
        { title: 'Complaint', text: `${facts.early} The last day for it was ${fmt(lastFile)}.` },
      ],
      explanation: `${STEP[fault]}. ${fault === 'none' ? `${facts.present} ${facts.notice} ${facts.late}` : facts[fault]}`,
      correct: STEP[fault],
      errors: [key, ...rng.shuffle(others.filter((s) => s !== key))].map((s) => err<string>(STEP[s], slipOf[s], s === 'none' ? facts[fault as Exclude<Step, 'none'>] : facts[s], s === key ? true : undefined)),
    };
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [cheque, presented, info, sent, received, filed] = (Object.keys(EVENT) as Key[]).map((k) => readLine(rows, k));
    if (!cheque || !presented || !info || !sent || !received || !filed) return undefined;
    const cause = walkDays(received, PAY_DAYS + 1);
    const bad: Step[] = [];
    if (isAfter(presented, walkMonths(cheque, VALIDITY_MONTHS))) bad.push('present');
    if (isAfter(sent, walkDays(info, NOTICE_DAYS))) bad.push('notice');
    if (isAfter(cause, filed)) bad.push('early');
    if (isAfter(filed, walkMonths(cause, 1))) bad.push('late');
    return bad.length > 1 ? undefined : STEP[bad[0] ?? 'none'];
  },
);

// ---------------------------------------------------------------- c3: limits

const FINE_ASK = 'What is the highest fine that Section 138 allows for this cheque?';
const INTERIM_ASK = 'What is the highest interim compensation that Section 143A allows?';

export const limitAmount = custom(
  'mcq-limit-amount',
  'c3',
  'medium',
  (rng) => {
    const cheque = rng.step(40000, 600000, 5000);
    const debt = cheque + rng.step(50000, 400000, 10000);
    const fine = rng.bool();
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const answer = fine ? FINE_TIMES * cheque : (cheque * INTERIM_PCT) / 100;
    const errors = fine
      ? [
          err(rs(FINE_TIMES * debt), 'Worked on the debt instead of the cheque.', 'The limit is twice the amount of the cheque.', true),
          err(rs(cheque), 'Took the amount of the cheque as the limit.', 'The fine may go up to twice that amount.'),
          err(rs((cheque * INTERIM_PCT) / 100), 'Used the limit for interim compensation.', '20% is the limit under Section 143A, not of the fine.'),
          err(rs(debt), 'Took the debt as the limit.', 'The limit is twice the amount of the cheque.'),
        ]
      : [
          err(rs((debt * INTERIM_PCT) / 100), 'Worked on the debt instead of the cheque.', 'The limit is 20% of the amount of the cheque.', true),
          err(rs((cheque * INTERIM_PCT * FINE_TIMES) / 100), 'Took 20% of the highest fine.', 'The limit is 20% of the amount of the cheque.'),
          err(rs(cheque), 'Took the whole amount of the cheque.', 'Interim compensation is limited to 20% of it.'),
        ];
    return {
      prompt: { text: `${p} owes ${q} ${rs(debt)} and gives a cheque for ${rs(cheque)} in part payment. The cheque is dishonoured and ${q} files a complaint in time. ${fine ? FINE_ASK : INTERIM_ASK}` },
      hints: ['Which amount does the section speak of: the debt or the cheque?'],
      working: [{ title: 'The limit', text: fine ? `Twice the amount of the cheque: 2 × ${rs(cheque)} = ${rs(answer)}.` : `20% of the amount of the cheque: 20% of ${rs(cheque)} = ${rs(answer)}.` }],
      explanation: `${rs(answer)}. The limit is measured by the cheque of ${rs(cheque)} and not by the debt of ${rs(debt)}.`,
      correct: rs(answer),
      errors,
    };
  },
  (q) => {
    const cheque = numbersIn(/a cheque for (₹ [\d,]+)/.exec(q.prompt.text)?.[1] ?? '')[0];
    if (cheque === undefined) return undefined;
    return q.prompt.text.endsWith(FINE_ASK) ? rs(cheque + cheque) : rs(cheque / 5);
  },
);

// ---------------------------------------------------------------- c3: interim compensation, award and deposit

const SUM_ASK = {
  balance: 'How much of the compensation is still payable after allowing for what has been paid?',
  deposit: 'The drawer appeals, and the appeal court orders a deposit under Section 148. What is the least it can order?',
  total: 'The drawer appeals and deposits the least amount that the appeal court can order under Section 148. How much will the drawer have paid and deposited in all?',
} as const;
type SumAsk = keyof typeof SUM_ASK;

export const awardSums = custom(
  'mcq-award-sums',
  'c3',
  'complex',
  (rng) => {
    const cheque = rng.step(50000, 800000, 10000);
    const award = (cheque * rng.pick([110, 120, 125, 130, 140, 150, 160])) / 100;
    const ask = rng.pick<SumAsk>(['balance', 'deposit', 'total']);
    const interim = (cheque * INTERIM_PCT) / 100;
    const deposit = (award * DEPOSIT_PCT) / 100;
    const answer = { balance: award - interim, deposit, total: interim + deposit }[ask];
    const slips: Record<SumAsk, CommonError<string>[]> = {
      balance: [
        err(rs(award), 'Forgot to take away the interim compensation.', 'What was paid as interim compensation is set against the award.', true),
        err(rs(award + interim), 'Added what should be taken away.', 'Interim compensation reduces what is payable.'),
        err(rs(award - deposit), 'Took 20% of the award as the sum already paid.', 'The interim compensation was 20% of the cheque.'),
        err(rs(cheque - interim), 'Worked on the cheque instead of the award.', 'The compensation awarded is the starting point.'),
      ],
      deposit: [
        err(rs(interim), 'Took 20% of the cheque.', 'Section 148 speaks of the fine or compensation awarded by the trial court.', true),
        err(rs(interim + deposit), 'Added the interim compensation to the deposit.', 'The question asks for the deposit alone.'),
        err(rs(((award - interim) * DEPOSIT_PCT) / 100), 'Took 20% of the balance.', 'The deposit is at least 20% of the whole award, in addition to the interim compensation.'),
        err(rs(award), 'Took the whole award.', 'The least that can be ordered is 20% of it.'),
      ],
      total: [
        err(rs(deposit), 'Left out the interim compensation.', 'The deposit is in addition to the interim compensation already paid.', true),
        err(rs(2 * interim), 'Took 20% of the cheque for the deposit also.', 'The deposit is at least 20% of the award.'),
        err(rs(award), 'Took the whole award.', 'Only 20% of the award need be deposited at this stage.'),
        err(rs(interim), 'Left out the deposit.', 'Both sums have been paid or deposited.'),
      ],
    };
    const working = {
      balance: `${rs(award)} − ${rs(interim)} = ${rs(answer)}`,
      deposit: `20% of ${rs(award)} = ${rs(answer)}`,
      total: `20% of ${rs(award)} = ${rs(deposit)}; ${rs(interim)} + ${rs(deposit)} = ${rs(answer)}`,
    }[ask];
    return {
      prompt: { text: `In a case under Section 138 on a cheque for ${rs(cheque)}, the court ordered the highest interim compensation that Section 143A allows, and the drawer paid it. The drawer was later convicted and ordered to pay compensation of ${rs(award)}. ${SUM_ASK[ask]}` },
      conventions: [`Section 143A: up to ${INTERIM_PCT}% of the amount of the cheque. Section 148: at least ${DEPOSIT_PCT}% of the fine or compensation awarded, in addition to any interim compensation paid. No fine was imposed. Ignore interest.`],
      hints: ['First work out the interim compensation from the cheque.', 'Then see whether the next figure rests on the cheque or on the award.'],
      working: [{ title: 'Interim compensation', text: `20% of ${rs(cheque)} = ${rs(interim)}.` }, { title: 'Next step', text: `${working}.` }],
      explanation: `${rs(answer)}. Interim compensation was 20% of ${rs(cheque)} = ${rs(interim)}. ${working}.`,
      correct: rs(answer),
      errors: slips[ask],
    };
  },
  (q) => {
    const ask = (Object.keys(SUM_ASK) as SumAsk[]).find((a) => q.prompt.text.endsWith(SUM_ASK[a]));
    const [cheque, award] = [...q.prompt.text.matchAll(/₹ [\d,]+/g)].map((m) => numbersIn(m[0])[0] ?? NaN);
    if (ask === undefined || cheque === undefined || award === undefined) return undefined;
    return rs(ask === 'balance' ? award - cheque / 5 : ask === 'deposit' ? award / 5 : (award + cheque) / 5);
  },
);

// ---------------------------------------------------------------- c5: which of four persons?

interface Person {
  cells: readonly [string, string];
  ok: boolean;
  why: string;
  slip: string;
}

const PERSONS: Person[] = [
  { cells: ['Managing director', 'Ran the business when the offence was committed; offers no defence'], ok: true, why: 'was in charge of and responsible for the business.', slip: 'Thought only the company can be liable.' },
  { cells: ['Finance director', 'In charge of the business with the others; says only “I was busy”'], ok: true, why: 'was in charge and proved neither lack of knowledge nor due care.', slip: 'Took an excuse for the defence of due care.' },
  { cells: ['Company secretary', 'Not in charge, but knew the account was empty and agreed to the cheque'], ok: true, why: 'consented to or connived at the offence.', slip: 'Looked only at those in charge.' },
  { cells: ['Accounts manager', 'Not in charge, but the offence is proved to have come from this officer’s neglect'], ok: true, why: 'is an officer to whose neglect the offence is due.', slip: 'Looked only at directors.' },
  { cells: ['Shareholder', 'Holds 35% of the shares; takes no part in the business'], ok: false, why: 'was not in charge of the business.', slip: 'Took an owner of shares for a manager.' },
  { cells: ['Director', 'Attends board meetings only; not in charge and had no part in the matter'], ok: false, why: 'is not liable merely for being a director.', slip: 'Took the title for the responsibility.' },
  { cells: ['Former director', 'Resigned seven months before the cheque was issued'], ok: false, why: 'was not in charge when the offence was committed.', slip: 'Overlooked the time of the offence.' },
  { cells: ['Works director', 'In charge, but proves that the offence took place without knowledge of it'], ok: false, why: 'is protected by the proviso to Section 141.', slip: 'Forgot the proviso.' },
  { cells: ['Nominee director', 'A Central Government officer nominated to the board because of that office'], ok: false, why: 'is exempt as a nominee of the Government.', slip: 'Treated a Government nominee like any other director.' },
  { cells: ['Accounts clerk', 'Typed the cheque on orders; no say in the business and no fault'], ok: false, why: 'was neither in charge nor at fault.', slip: 'Took the person who wrote the cheque for the person responsible.' },
];

const NOS = ['1', '2', '3', '4'] as const;
const setText = (flags: readonly boolean[]) => {
  const on = NOS.filter((_, i) => flags[i]);
  if (on.length === 0) return 'None of the four';
  if (on.length === 4) return 'All four';
  return on.length === 1 ? `${on[0]} only` : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]} only`;
};

export const whoAnswers = custom(
  'mcq-who-answers',
  'c5',
  'complex',
  (rng) => {
    const yes = rng.pick([1, 2, 2, 3]);
    const four = rng.shuffle([...rng.shuffle(PERSONS.filter((x) => x.ok)).slice(0, yes), ...rng.shuffle(PERSONS.filter((x) => !x.ok)).slice(0, 4 - yes)]);
    const flags = four.map((x) => x.ok);
    const slip = (at: number[]): CommonError<string> => ({
      value: setText(flags.map((f, i) => (at.includes(i) ? !f : f))),
      mistake: at.map((i) => `Person ${NOS[i]}: ${four[i]?.slip}`).join(' '),
      why: at.map((i) => `Person ${NOS[i]} ${four[i]?.why}`).join(' '),
    });
    const [key, next] = rng.shuffle([[0], [1], [2], [3]]) as [number[], number[]];
    const pairs = rng.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]);
    return {
      prompt: rich(`A cheque of ${rng.pick(FIRMS)} Limited was dishonoured, and the company did not pay after a proper notice. Besides the company, which of these persons can be held liable under Section 141?`, [table(['Person', 'Position', 'Facts proved'], four.map((x, i) => [NOS[i] ?? '', ...x.cells]))]),
      conventions: ['Every step under Sections 138 and 142 was taken in time, and all the persons named are parties to the complaint.'],
      hints: ['First ask who was in charge at the time.', 'Then look for consent, connivance or neglect, and last for a defence.'],
      working: four.map((x, i) => ({ title: `Person ${NOS[i]}: ${x.ok ? 'can be liable' : 'not liable'}`, text: `This person ${x.why}` })),
      explanation: `${setText(flags)}. ${four.map((x, i) => `Person ${NOS[i]} ${x.why}`).join(' ')}`,
      correct: setText(flags),
      errors: [{ ...slip(key), key: true as const }, slip(next), ...pairs.map(slip)],
    };
  },
  (q) => {
    const shown = (q.prompt.tables?.[0]?.rows ?? []).map((r) => PERSONS.find((x) => x.cells[0] === r[1] && x.cells[1] === r[2]));
    return shown.length === 4 && shown.every((x) => x !== undefined) ? setText(shown.map((x) => x?.ok === true)) : undefined;
  },
);

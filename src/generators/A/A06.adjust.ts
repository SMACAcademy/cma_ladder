/**
 * A06 adjustment entries (c8): telling an adjustment from a rectification, the entry for each kind of year-end
 * adjustment, and the profit after several of them; and the side as well as the amount of the Suspense Account (c4).
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, withRetries } from '../shared/objective';
import { buildErrors, suspenseIn } from './A06.errors';
import { trialBalanceGap } from './A06.check';
import { ONLY_ERRORS, SIMPLE_ONE_SIDED, TWO_SIDED, WRONG_SIDE, errorTable, readTable } from './A06.numeric';
import { FY_END, err, mcqBody, mcqOk, meta, near, partLabel, pickFirm, pickYear, rupees, rupeesIn, sumOf, yearEnd } from './A06.shared';

// ---------------------------------------------------------------- c8: which kind of entry

const ADJUST: [text: string, why: string][] = [
  ['Recording salaries for March that are still unpaid', 'The salaries belong to this year although no cash has been paid.'],
  ['Carrying forward insurance paid for next year', 'Part of what was paid is an expense of the next year.'],
  ['Charging depreciation on the furniture', 'The year has to bear its share of the cost, although no cash moves.'],
  ['Bringing the value of closing stock into the books', 'The value is found by a count at the year end, not from an invoice.'],
  ['Recording interest earned but not yet received', 'The income belongs to this year although it has not come in.'],
  ['Carrying forward rent received for next year', 'Part of what came in is income of the next year.'],
];
const RECTIFY: [text: string, why: string][] = [
  ['Moving a repair bill out of Machinery A/c', 'A repair bill was debited to the wrong account.'],
  ['Making good a sales book that was added short', 'The total posted to Sales A/c was wrong.'],
  ['Crediting the right customer for a receipt posted to another', 'The receipt was posted to the wrong account.'],
  ['Recording a credit purchase that was left out of the books', 'A transaction was omitted.'],
  ['Reversing a payment posted twice to Rent A/c', 'One of the two postings should not be there.'],
];
const OTHER: [text: string, why: string][] = [
  ['Closing Sales A/c to the Trading Account', 'That is a closing entry.'],
  ['Starting the new year with last year’s balances', 'That is an opening entry.'],
  ['Recording furniture bought on credit today', 'That is the first record of a new transaction.'],
];
const kindOf = (t: string) => (ADJUST.some(([x]) => x === t) ? 'adjustment' : RECTIFY.some(([x]) => x === t) ? 'rectification' : 'other');

export const mcqAdjustOrRectifyTemplate: Template<McqQuestion> = {
  ...meta('A06.mcq-adjust-or-rectify', 'c8', 'mcq', 'easy', 1),
  generate(rng) {
    const kind = rng.pick(['adjustment', 'rectification'] as const);
    const [own, rival] = kind === 'adjustment' ? [ADJUST, RECTIFY] : [RECTIFY, ADJUST];
    const [text, why] = rng.pick(own);
    const [r1, r2] = rng.shuffle(rival) as [[string, string], [string, string]];
    const o = rng.pick(OTHER);
    const goal = kind === 'adjustment' ? 'An adjustment entry brings correct ledger balances up to the true figures for the year.' : 'A rectification entry puts right a mistake made in recording, totalling or posting.';
    const wrongWhy = (w: string) => (kind === 'adjustment' ? `${w} Putting that right is a rectification.` : `Nothing was recorded wrongly. ${w}`);
    return mcqBody(rng, {
      prompt: rich(`The accountant of ${pickFirm(rng).firm} is getting the books ready on 31 March. Which of these calls for ${kind === 'adjustment' ? 'an adjustment entry' : 'a rectification entry'}?`),
      conventions: [FY_END],
      hints: ['Has a mistake been made, or do correct books need to be brought up to date?'],
      working: [{ title: 'Test', text: goal }],
      explanation: `${goal} ${why}`,
      correct: text,
      errors: [
        err(r1[0], kind === 'adjustment' ? 'Took the correction of a mistake for an adjustment.' : 'Took a year-end adjustment for the correction of a mistake.', wrongWhy(r1[1]), true),
        err(r2[0], kind === 'adjustment' ? 'Took the correction of a mistake for an adjustment.' : 'Took a year-end adjustment for the correction of a mistake.', wrongWhy(r2[1])),
        err(o[0], 'Took another kind of journal entry.', o[1]),
      ],
    });
  },
  verify(q) {
    const want = /an adjustment entry/.test(q.prompt.text) ? 'adjustment' : 'rectification';
    const hits = q.options.filter((o) => kindOf(o.text) === want);
    return hits.length === 1 && mcqOk(q, hits[0]?.text ?? '');
  },
};

// ---------------------------------------------------------------- c8: the adjusting entry

type Kind = 'outstanding' | 'prepaid' | 'accrued' | 'advance';
const KINDS: Kind[] = ['outstanding', 'prepaid', 'accrued', 'advance'];
const entry = (dr: string, cr: string, n: number) => `Dr ${dr} ${rupees(n)}; Cr ${cr} ${rupees(n)}`;
const months = (n: number) => `${n} month${n === 1 ? '' : 's'}`;
/** Months of a twelve-month payment made on the first day of these months that fall in the next year. */
const STARTS: [string, number][] = [
  ['1 July', 3],
  ['1 October', 6],
  ['1 January', 9],
];

interface Fact {
  kind: Kind;
  text: string;
  /** The amount carried forward or still to come. */
  amount: number;
  total: number;
  next: number;
}

function fact(rng: Rng, kind: Kind, y: number): Fact {
  if (kind === 'outstanding' || kind === 'accrued') {
    const amount = rng.step(3000, 24000, 500);
    return { kind, amount, total: amount, next: 0, text: kind === 'outstanding' ? `Salaries of ${rupees(amount)} for March were unpaid on ${yearEnd(y)}` : `Rent of ${rupees(amount)} for March, due from a tenant, had not been received by ${yearEnd(y)}` };
  }
  const [start, next] = rng.pick(STARTS);
  const total = rng.step(12000, 48000, 2400);
  const date = `${start} ${start === '1 January' ? y + 1 : y}`;
  return { kind, total, next, amount: (total * next) / 12, text: kind === 'prepaid' ? `Insurance of ${rupees(total)} for one year was paid on ${date}` : `Rent of ${rupees(total)} for one year was received from a tenant on ${date}` };
}

function readFact(t: string): { kind: Kind; amount: number } | null {
  const n = rupeesIn(t)[0] ?? NaN;
  if (/were unpaid/.test(t)) return { kind: 'outstanding', amount: n };
  if (/had not been received/.test(t)) return { kind: 'accrued', amount: n };
  const next = STARTS.find(([s]) => t.includes(s))?.[1];
  if (next === undefined) return null;
  return { kind: /^Insurance/.test(t) ? 'prepaid' : 'advance', amount: (n * next) / 12 };
}

const ACCOUNTS: Record<Kind, { dr: string; cr: string; near: string; why: string }> = {
  outstanding: { dr: 'Salaries A/c', cr: 'Outstanding Salaries A/c', near: 'Prepaid Salaries A/c', why: 'The expense belongs to this year, so it is debited, and the amount still owed is a liability.' },
  prepaid: { dr: 'Prepaid Insurance A/c', cr: 'Insurance A/c', near: 'Outstanding Insurance A/c', why: 'The part for the next year leaves the expense and is an asset at the year end.' },
  accrued: { dr: 'Accrued Rent A/c', cr: 'Rent Received A/c', near: 'Rent Received in Advance A/c', why: 'The income belongs to this year, so it is credited, and the amount still to come is an asset.' },
  advance: { dr: 'Rent Received A/c', cr: 'Rent Received in Advance A/c', near: 'Accrued Rent A/c', why: 'The part for the next year is not yet earned, so it leaves the income and is a liability at the year end.' },
};

export const mcqAdjustingEntryTemplate: Template<McqQuestion> = {
  ...meta('A06.mcq-adjusting-entry', 'c8', 'mcq', 'medium', 1),
  generate: withRetries((rng) => {
    const y = pickYear(rng);
    const f = fact(rng, rng.pick(KINDS), y);
    const a = ACCOUNTS[f.kind];
    const right = entry(a.dr, a.cr, f.amount);
    const timed = f.next > 0;
    const spent = f.total - f.amount;
    /** The commonest slip, written either way round. */
    const slip = (reverse: boolean) => {
      const [dr, cr, amount] = timed && spent !== f.amount ? [a.dr, a.cr, spent] : f.kind === 'outstanding' ? [a.near, a.dr, f.amount] : [a.dr, a.near, f.amount];
      return reverse ? entry(cr, dr, amount) : entry(dr, cr, amount);
    };
    const [mistake, why] = timed && spent !== f.amount
      ? ['Moved the part that belongs to this year.', `Only the ${months(f.next)} after 31 March are carried forward.`] as const
      : ['Mixed up amounts still due with amounts paid or received early.', a.why] as const;
    const key = err(slip(false), mistake, why, true);
    const keyReversed = err(slip(true), timed && spent !== f.amount ? 'Made two slips: moved the part that belongs to this year, then exchanged the debit and the credit.' : mistake, why);
    const reversal = err(entry(a.cr, a.dr, f.amount), 'Reversed the entry.', a.why);
    const third = timed
      ? err(entry(a.dr, a.cr, f.total), 'Carried forward the whole amount.', `Only the ${months(f.next)} after 31 March belong to the next year.`)
      : err(f.kind === 'outstanding' ? entry(a.dr, 'Cash A/c', f.amount) : entry('Cash A/c', a.cr, f.amount), 'Recorded cash that has not moved.', 'Nothing had been paid or received by the year end.');
    // An entry and its reversal stand together in every question, but the right entry is not always one of the two.
    const errors = rng.pick([[key, reversal, third], [key, keyReversed, third], [key, keyReversed, reversal]]);
    return mcqBody(rng, {
      prompt: rich(`${f.text}. Which adjustment entry does ${pickFirm(rng).firm} pass on ${yearEnd(y)}?`),
      conventions: [FY_END],
      hints: timed ? ['Count the months that fall after 31 March.', 'Only that part is moved out of this year.'] : ['To which year does the amount belong?', 'No cash has moved, so Cash A/c is not in the entry.'],
      working: [
        ...(timed ? [{ title: 'Part for the next year', text: `${rupees(f.total)} × ${f.next}/12 = ${rupees(f.amount)} (${months(f.next)})` }] : []),
        { title: 'Entry', text: right },
      ],
      explanation: `${a.why} The entry is ${right}.`,
      correct: right,
      errors,
    });
  }),
  verify(q) {
    const f = readFact(q.prompt.text);
    return f !== null && mcqOk(q, entry(ACCOUNTS[f.kind].dr, ACCOUNTS[f.kind].cr, f.amount));
  },
};

/** Effect of an adjustment on the draft profit. */
const effect = (f: { kind: Kind; amount: number }) => (f.kind === 'prepaid' || f.kind === 'accrued' ? f.amount : -f.amount);
const signed = (n: number) => `${n < 0 ? '−' : '+'} ${rupees(Math.abs(n))}`;

export const mcqAdjustedProfitTemplate: Template<McqQuestion> = {
  ...meta('A06.mcq-adjusted-profit', 'c8', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const y = pickYear(rng);
    const facts = rng.shuffle(KINDS).slice(0, 3).map((k) => fact(rng, k, y));
    const timed = facts.find((f) => f.next > 0);
    if (!timed) return null;
    const draft = rng.step(120000, 400000, 1000);
    const answer = draft + sumOf(facts.map(effect));
    const [first] = facts as [Fact];
    return numericMcq(rng, {
      prompt: rich(`The draft profit of ${pickFirm(rng).firm} for the year ended ${yearEnd(y)} is ${rupees(draft)}. The items below have not been adjusted. What is the profit after the adjustment entries are passed?`, [
        table(['No.', 'Item'], facts.map((f, i) => [partLabel(i), `${f.text}.`])),
      ]),
      conventions: [FY_END, 'What was paid or received has been taken into this year’s expense or income in full.'],
      hints: ['Does each item raise or lower this year’s profit?', 'For a payment or receipt covering a year, only the months after 31 March are moved.'],
      working: [
        ...facts.map((f, i) => ({ title: `Item ${partLabel(i)}`, text: `${f.next > 0 ? `${rupees(f.total)} × ${f.next}/12 = ${rupees(f.amount)}; ` : ''}profit ${signed(effect(f))}` })),
        { title: 'Profit', text: `${rupees(draft)} ${facts.map((f) => signed(effect(f))).join(' ')} = ${rupees(answer)}` },
      ],
      explanation: `Unpaid expenses and income received early lower the profit; expenses paid early and income still due raise it. The profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - effect(timed) + (effect(timed) > 0 ? 1 : -1) * timed.total, 'Moved the whole of an amount that covers two years.', `Only ${months(timed.next)} of it fall in the next year.`, true),
        err(answer - 2 * effect(timed), 'Moved the item for next year the wrong way.', timed.kind === 'prepaid' ? 'An expense paid for next year is taken out of this year’s expenses, so the profit rises.' : 'Income received for next year is taken out of this year’s income, so the profit falls.'),
        err(answer - 2 * effect(first), `Took item ${partLabel(0)} the wrong way round.`, ACCOUNTS[first.kind].why),
        err(2 * draft - answer, 'Took every item the wrong way round.', 'An unpaid expense lowers the profit, and income still due raises it.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const draft = rupeesIn(q.prompt.text)[0] ?? NaN;
    const facts = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readFact(r[1] ?? ''));
    return facts.length === 3 && facts.every((f) => f !== null) && shows(q, draft + sumOf(facts.map((f) => (f === null ? NaN : effect(f)))));
  },
};

// ---------------------------------------------------------------- c4: side and amount of the Suspense Account

/** A debit balance means the debit total of the trial balance was short. */
const balanceText = (n: number) => `${n > 0 ? 'Debit' : 'Credit'} balance of ${rupees(Math.abs(n))}`;

export const mcqSuspenseSideTemplate: Template<McqQuestion> = {
  ...meta('A06.mcq-suspense-side', 'c4', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = pickFirm(rng);
    const errors = buildErrors(rng, rng.shuffle([WRONG_SIDE, SIMPLE_ONE_SIDED, TWO_SIDED]), f.owner);
    if (errors === null) return null;
    const u = errors.map((e) => suspenseIn(e.rectify));
    const opening = -sumOf(u);
    const wrong = u[errors.findIndex((e) => WRONG_SIDE.includes(e.key))] ?? 0;
    const once = opening + wrong / 2;
    if (opening === 0 || once === 0 || near(Math.abs(once), Math.abs(opening))) return null;
    const added = sumOf(u.map(Math.abs));
    return mcqBody(rng, {
      prompt: rich(`The trial balance of ${f.firm} on ${yearEnd(pickYear(rng))} did not agree, and the difference was placed in a Suspense Account. It was caused by the errors below. What balance did the Suspense Account open with?`, [errorTable(errors)]),
      conventions: [FY_END, ONLY_ERRORS],
      hints: ['Which of the errors upset the trial balance?', 'The Suspense Account opens on the side that was short.'],
      working: [
        { title: 'Effect on the totals', text: u.map((x, i) => `${partLabel(i)} ${x === 0 ? 'none' : `${x > 0 ? 'credit' : 'debit'} side short by ${rupees(Math.abs(x))}`}`).join('; ') },
        { title: 'Suspense Account', text: balanceText(opening) },
      ],
      explanation: `Taken together, the errors left the ${opening > 0 ? 'debit' : 'credit'} total short by ${rupees(Math.abs(opening))}, so the Suspense Account opened with that balance on the ${opening > 0 ? 'debit' : 'credit'} side.`,
      correct: balanceText(opening),
      errors: [
        err(balanceText(once), 'Counted the posting on the wrong side once.', 'The right posting is missing and a wrong one is there, so the gap is twice the amount.', true),
        err(balanceText(-opening), 'Placed the difference on the bigger side.', 'The Suspense Account makes up the side that is short.'),
        ...(near(added, Math.abs(opening)) ? [] : [err(balanceText(Math.sign(opening) * added), 'Added the amounts whatever their sides.', 'Errors on opposite sides offset each other.')]),
        err(balanceText(-once), 'Counted the wrong posting once and used the bigger side.', 'The gap is twice the amount, and the balance goes on the side that is short.'),
      ],
    });
  }),
  verify(q) {
    const rs = readTable(q.prompt.tables?.[0]);
    if (rs === null) return false;
    const opening = sumOf(rs.map(trialBalanceGap));
    return opening !== 0 && mcqOk(q, balanceText(opening));
  },
};

export const adjustTemplates: Template[] = [mcqAdjustOrRectifyTemplate, mcqAdjustingEntryTemplate, mcqAdjustedProfitTemplate, mcqSuspenseSideTemplate] as Template[];

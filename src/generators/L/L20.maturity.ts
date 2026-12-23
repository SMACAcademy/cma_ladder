/**
 * L20 presentment and maturity (c6). `generate` works dates with UTC dates; `verify` reads the printed
 * facts back and recomputes by walking the calendar (route B in L20.shared.ts). The rules match the A10
 * topic: three days of grace after the term, months by the calendar with a last-day cap, days excluding
 * the first, and a public holiday (Sundays included) moving the due date to the preceding business day.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  ACT, addDays, addMonths, err, fmt, mcqBody, mcqOk, meta, monthLength, monthsText, parseDay, pickVars, plusDaysB, plusMonthsB, rupees, weekday, weekdayB, type Body, type Ymd
} from './L20.shared';

export const SUNDAYS = 'Sundays are public holidays. Every other day is a business day unless the question says otherwise.';
export const NO_HOLIDAY = 'No public holiday affects the due date in this question.';

type Unit = 'months' | 'days';
type Basis = 'date' | 'sight';
type Instrument = 'bill' | 'note';

const NAMES: Record<Instrument, string> = { bill: 'bill of exchange', note: 'promissory note' };

const termText = (n: number, unit: Unit, basis: Basis) => `${unit === 'months' ? monthsText(n) : `${n} days`} after ${basis}`;

function randomDay(rng: Rng): Ymd {
  const y = rng.pick([2025, 2026]);
  const m = rng.int(1, 12);
  return { y, m, d: rng.int(1, 28) };
}

const LABEL = { dated: 'Date of the instrument', term: 'Term', amount: 'Amount', holiday: 'Public holiday declared' };

const sightLabel = (kind: Instrument) => (kind === 'bill' ? 'Date of acceptance' : 'Date of presentment for sight');

function detail(q: { prompt: { tables?: { rows: string[][] }[] } }, label: string): string | undefined {
  return q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1];
}

function readTerm(cell: string | undefined): { n: number; unit: Unit; basis: Basis } | null {
  const m = /^(\d+) (months?|days) after (date|sight)$/.exec(cell ?? '');
  return m ? { n: Number(m[1]), unit: m[2]?.startsWith('month') ? 'months' : 'days', basis: m[3] as Basis } : null;
}

/** Route B: the due date before any holiday, from the printed facts. */
export function dueOf(q: { prompt: { tables?: { rows: string[][] }[] } }): Ymd | null {
  const term = readTerm(detail(q, LABEL.term));
  const start = parseDay(term?.basis === 'sight' ? (detail(q, sightLabel('bill')) ?? detail(q, sightLabel('note'))) : detail(q, LABEL.dated));
  if (term === null || start === undefined) return null;
  const end = term.unit === 'months' ? plusMonthsB(start, term.n) : plusDaysB(start, term.n);
  return plusDaysB(end, 3);
}

/** Route B: the day a due date moves to, back over Sundays and any printed public holiday. */
export function payableOn(due: Ymd, holiday: Ymd | undefined): Ymd {
  let d = due;
  const closed = (x: Ymd) => weekdayB(x) === 0 || (holiday !== undefined && x.y === holiday.y && x.m === holiday.m && x.d === holiday.d);
  while (closed(d)) d = plusDaysB(d, -1);
  return d;
}

function factRows(kind: Instrument, amount: number, dated: Ymd, sight: Ymd | null, term: string, holiday: Ymd | null): string[][] {
  return [
    ['Instrument', NAMES[kind]],
    [LABEL.amount, rupees(amount)],
    [LABEL.dated, fmt(dated)],
    ...(sight === null ? [] : [[sightLabel(kind), fmt(sight)]]),
    [LABEL.term, term],
    ...(holiday === null ? [] : [[LABEL.holiday, fmt(holiday)]]),
  ];
}

const HINTS = ['Find the day the term ends: months by the calendar, days one by one, leaving out the first day.', 'Then add the three days of grace.'];

interface Spec {
  id: string;
  difficulty: McqQuestion['difficulty'];
  units: Unit[];
  bases: Basis[];
}

function dueTemplate(spec: Spec): Template<McqQuestion> {
  return {
    ...meta(spec.id, 'c6', 'mcq', spec.difficulty, 1),
    generate(rng): Body<McqQuestion> | null {
      const v = pickVars(rng);
      const kind = rng.pick<Instrument>(['bill', 'note']);
      const unit = rng.pick(spec.units);
      const basis = rng.pick(spec.bases);
      const n = unit === 'months' ? rng.int(1, 6) : rng.pick([30, 45, 60, 75, 90]);
      const dated = randomDay(rng);
      if (unit === 'months' && spec.difficulty === 'easy' && rng.bool(0.3)) dated.d = rng.int(29, 31);
      if (dated.d > monthLength(dated.y, dated.m)) return null;
      const sight = basis === 'sight' ? addDays(dated, rng.int(2, 6)) : null;
      const start = sight ?? dated;
      const later = (from: Ymd, k: number) => (unit === 'months' ? addMonths(from, k) : addDays(from, k));
      const end = later(start, n);
      const due = addDays(end, 3);
      if (weekday(due) === 0) return null;
      const amount = rng.step(25000, 400000, 5000);
      const term = termText(n, unit, basis);
      const otherStart = sight === null ? null : dated;
      const errors: CommonError<string>[] = [
        err(fmt(end), 'Left out the three days of grace.', `An instrument with a term gets three days of grace, so the term ending on ${fmt(end)} gives ${fmt(due)}.`, true),
        err(fmt(addDays(end, 2)), 'Counted the day the term ends as the first day of grace.', `The three days follow the end of the term: the third day after ${fmt(end)} is ${fmt(due)}.`),
        unit === 'months'
          ? err(fmt(addDays(start, 30 * n + 3)), 'Counted every month as 30 days.', 'A term in months runs by the calendar under Section 23.')
          : err(fmt(addDays(start, n + 2)), 'Counted the starting day as the first day of the term.', 'Section 24 leaves out the starting day.'),
        ...(otherStart !== null
          ? [err(fmt(addDays(later(otherStart, n), 3)), 'Counted the term from the date of the instrument.', `After sight runs from ${kind === 'bill' ? 'acceptance' : 'presentment for sight'} under Section 21, here ${fmt(start)}.`)]
          : [err(fmt(addDays(end, 4)), 'Added the days of grace and then one more day.', 'Grace is exactly three days after the term ends.')]),
      ];
      return mcqBody(rng, {
        prompt: rich(`The ${NAMES[kind]} below was ${kind === 'bill' ? `drawn by ${v.p} on ${v.q}` : `made by ${v.p} in favour of ${v.q}`}. On what date does it mature?`, [table(['Item', 'Detail'], factRows(kind, amount, dated, sight, term, null))]),
        conventions: [ACT, NO_HOLIDAY],
        hints: HINTS,
        working: [
          { title: 'Term starts', text: `The term runs from ${fmt(start)}.` },
          { title: 'Term ends', text: `${fmt(start)} + ${term.replace(/ after .*$/, '')} = ${fmt(end)}` },
          { title: 'Days of grace', text: `${fmt(end)} + 3 days = ${fmt(due)}` },
        ],
        explanation: `The term ends on ${fmt(end)}, and Section 22 adds three days of grace, so it matures on ${fmt(due)}.`,
        correct: fmt(due),
        errors,
      });
    },
    verify(q) {
      const due = dueOf(q);
      return due !== null && weekdayB(due) !== 0 && q.conventions[0] === ACT && mcqOk(q, fmt(due));
    },
  };
}

export const mcqMaturityMonthsTemplate = dueTemplate({ id: 'L20.mcq-maturity-months', difficulty: 'easy', units: ['months'], bases: ['date'] });
export const mcqMaturityDaysTemplate = dueTemplate({ id: 'L20.mcq-maturity-term', difficulty: 'medium', units: ['days', 'months'], bases: ['date', 'sight'] });

// ---------------------------------------------------------------- holidays

type HolidayCase = 'sunday' | 'weekday' | 'monday';

export const mcqMaturityHolidayTemplate: Template<McqQuestion> = {
  ...meta('L20.mcq-maturity-holiday', 'c6', 'mcq', 'complex', 1),
  generate(rng): Body<McqQuestion> | null {
    const v = pickVars(rng);
    const kind = rng.pick<Instrument>(['bill', 'note']);
    const c = rng.pick<HolidayCase>(['sunday', 'weekday', 'monday']);
    const n = rng.int(1, 5);
    const first = randomDay(rng);
    const wanted = c === 'sunday' ? 0 : c === 'monday' ? 1 : rng.int(2, 6);
    // Move the date forward, day by day, until the due date falls on the weekday wanted.
    let dated = first;
    let tries = 0;
    while (weekday(addDays(addMonths(dated, n), 3)) !== wanted && tries < 14) {
      dated = addDays(dated, 1);
      tries++;
    }
    if (dated.d > 28) return null;
    const end = addMonths(dated, n);
    const due = addDays(end, 3);
    if (weekday(due) !== wanted) return null;
    const holiday = c === 'sunday' ? null : due;
    const back = c === 'monday' ? 2 : 1;
    const payable = addDays(due, -back);
    const next = addDays(due, 1);
    const amount = rng.step(25000, 400000, 5000);
    const errors: CommonError<string>[] = [
      err(fmt(next), 'Moved the due date forward.', 'Section 25 moves it to the next preceding business day, not to the next day.', true),
      err(fmt(due), 'Ignored the holiday.', `${fmt(due)} is a public holiday, so the instrument is due on the preceding business day.`),
      err(fmt(end), 'Left out the days of grace.', 'Add the three days of grace first, and only then apply the holiday rule.'),
      ...(c === 'monday' ? [err(fmt(addDays(due, -1)), 'Stopped on the Sunday.', 'Sunday is a public holiday too, so the date moves back to Saturday.')] : [err(fmt(addDays(due, -2)), 'Moved the date back too far.', 'The date moves back only to the first business day before it.')]),
    ];
    return mcqBody(rng, {
      prompt: rich(`The ${NAMES[kind]} below was ${kind === 'bill' ? `drawn by ${v.p} on ${v.q}` : `made by ${v.p} in favour of ${v.q}`}. On what date is it due for payment?`, [table(['Item', 'Detail'], factRows(kind, amount, dated, null, termText(n, 'months', 'date'), holiday))]),
      conventions: [ACT, SUNDAYS],
      hints: ['Add the term and the three days of grace first.', 'A public holiday moves the date to the next preceding business day.'],
      working: [
        { title: 'Term ends', text: `${fmt(dated)} + ${monthsText(n)} = ${fmt(end)}` },
        { title: 'Days of grace', text: `${fmt(end)} + 3 days = ${fmt(due)}` },
        { title: 'Holiday', text: `${fmt(due)} is a public holiday, so under Section 25 the date moves back to ${fmt(payable)}.` },
      ],
      explanation: `The term and the days of grace give ${fmt(due)}, a public holiday, so the instrument is due on the next preceding business day, ${fmt(payable)}.`,
      correct: fmt(payable),
      errors,
    });
  },
  verify(q) {
    const due = dueOf(q);
    if (due === null || q.conventions[0] !== ACT || !q.conventions.includes(SUNDAYS)) return false;
    const holiday = parseDay(detail(q, LABEL.holiday));
    return mcqOk(q, fmt(payableOn(due, holiday)));
  },
};

// ---------------------------------------------------------------- presentment: when, where and to whom

export const maturityTemplates: Template[] = [mcqMaturityMonthsTemplate, mcqMaturityDaysTemplate, mcqMaturityHolidayTemplate,];

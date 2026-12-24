import { makeRng } from '@/generators/rng';
import type { StoredEvent } from '@/storage';
import type { Checkpoint, DeskSheet, DeskUnit } from './types';

/** A unit that turns down six tries in seven would run out of 40 for one seed in 500; 400 leaves no such seed. */
const MAX_TRIES = 400;

/** The unit's question for `seed`; the same seed always gives the same figures. */
export function deskSheet(unit: DeskUnit, seed: number): DeskSheet {
  for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
    const sheet = unit.build(makeRng(`${unit.id}:${unit.version}:${seed}:${attempt}`));
    if (sheet) return sheet;
  }
  throw new Error(`Desk unit ${unit.id} rejected seed ${seed} on every attempt`);
}

/** A unit with the work of a whole exam question: 14 marks in 25 minutes. Its guide is written in halves and ones that add to 7, and each step counts double. */
export const wholeQuestion = (unit: DeskUnit): DeskUnit => ({
  ...unit,
  marks: 14,
  minutes: 25,
  build(rng) {
    const sheet = unit.build(rng);
    return sheet && { ...sheet, guide: sheet.guide.map((step) => ({ ...step, marks: step.marks === 0.5 ? 1 : 2 })) };
  },
  // The unit's own check reads the guide as it was written.
  verify: (sheet) => unit.verify({ ...sheet, guide: sheet.guide.map((step) => ({ ...step, marks: step.marks === 1 ? 0.5 : 1 })) }),
});

/**
 * `right`: the figure is correct. `follows`: it differs, but is worked correctly from an earlier wrong figure, so the
 * method here is sound. `wrong`: neither. `blank`: nothing was typed.
 */
export type FigureVerdict = 'right' | 'follows' | 'wrong' | 'blank';

export interface FigureCheck {
  verdicts: Record<string, FigureVerdict>;
  /** The first figure that is wrong in itself: where to start looking. */
  firstWrong: Checkpoint | null;
}

const close = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance + 1e-9;

/** Compares the learner's figures with the sheet's, in working order. */
export function checkFigures(checkpoints: readonly Checkpoint[], typed: Readonly<Record<string, number | null>>): FigureCheck {
  const own: Record<string, number> = {};
  const verdicts: Record<string, FigureVerdict> = {};
  let firstWrong: Checkpoint | null = null;
  for (const c of checkpoints) {
    const value = typed[c.id] ?? null;
    if (value === null) verdicts[c.id] = 'blank';
    else if (close(value, c.value, c.tolerance)) verdicts[c.id] = 'right';
    else if (firstWrong && c.fromOwn && close(value, c.fromOwn(own), c.tolerance)) verdicts[c.id] = 'follows';
    else {
      verdicts[c.id] = 'wrong';
      firstWrong ??= c;
    }
    own[c.id] = value ?? c.value;
  }
  return { verdicts, firstWrong };
}

/** The marks of the guide steps ticked (by position). */
export function deskMarks(sheet: DeskSheet, ticked: ReadonlySet<number>): number {
  return sheet.guide.reduce((sum, step, i) => (ticked.has(i) ? sum + step.marks : sum), 0);
}

const DAY_MS = 86_400_000;
/** A second try counts as remembering only after this long. */
export const RETRY_DAYS = 7;

export interface DeskRecord {
  times: number;
  last: { at: number; earned: number; outOf: number };
  /** When it is worth writing again; null once a try after the wait has reached 60% of the marks. */
  retryAt: number | null;
}

/** What the learner has done at the desk, by unit id. */
export function deskRecords(events: readonly StoredEvent[], learnerId: string): Map<string, DeskRecord> {
  const records = new Map<string, DeskRecord>();
  for (const e of events) {
    if (e.type !== 'desk_marked' || e.learnerId !== learnerId) continue;
    const { unitId, earned, outOf } = (e as StoredEvent<'desk_marked'>).payload;
    const before = records.get(unitId);
    const kept = before !== undefined && e.at - before.last.at >= RETRY_DAYS * DAY_MS && earned >= 0.6 * outOf;
    records.set(unitId, { times: (before?.times ?? 0) + 1, last: { at: e.at, earned, outOf }, retryAt: kept ? null : e.at + RETRY_DAYS * DAY_MS });
  }
  return records;
}

/**
 * C40 to C43 shared pieces: templates whose answer is an amount with a direction (for costs and for
 * sales), and the conventions printed with overhead and sales variances.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { computedTextTemplate, rupees, type FigureParts, type Head } from './costing.shared';
import { signedErrors, type Flip } from './C22.shared';
import { FLIP, way } from './C25.shared';

export { twoMarks } from './C22.shared';
export { side, signedAmount, signedIn, way } from './C25.shared';

export const COST_FLIP: Flip = FLIP;
export const HOURS_FLIP: Flip = { mistake: 'Read the direction the wrong way round.', why: 'More output or more hours than planned recover more fixed overheads, which is favourable. Fewer is adverse.' };
export const SALES_FLIP: Flip = { mistake: 'Read the direction the wrong way round.', why: 'For sales, more than budgeted is favourable and less is adverse: the opposite of a cost.' };

/** A question whose answer is an amount with its direction; favourable is above zero. */
export function signedTemplate(
  h: Head & {
    flip?: Flip;
    build: (rng: Rng) => (Omit<FigureParts, 'errors'> & { slips: CommonError<number>[] }) | null;
    check: (q: McqQuestion) => number;
  },
): Template<McqQuestion> {
  return computedTextTemplate({
    ...h,
    build(rng) {
      const p = h.build(rng);
      if (p === null) return null;
      const errors = signedErrors(rng, p.answer, p.slips, way, h.flip ?? COST_FLIP);
      return errors === null ? null : { ...p, correct: way(p.answer), errors };
    },
    check: (q) => way(Math.round(h.check(q) * 1e6) / 1e6),
  });
}

/** 'plus ₹ 400' or 'less ₹ 400', for a sum of directed amounts in a working line. */
export const plusMinus = (n: number): string => `${n < 0 ? '−' : '+'} ${rupees(Math.abs(n))}`;
/** '₹ 5,000 − ₹ 400' */
export const chain = (first: number, ...rest: number[]): string => [rupees(first), ...rest.filter((x) => x !== 0).map(plusMinus)].join(' ');
export const signOf = (rng: Rng): 1 | -1 => (rng.bool() ? 1 : -1);

// ---------------------------------------------------------------- variable overheads

export const VO_BASIS = 'Variable overheads are absorbed on direct labour hours, at a standard rate an hour.';
export const VO_EXPENDITURE = 'The expenditure variance is worked on the hours worked.';
export const VO_IDLE = 'Variable overheads arise only while work is going on, so both variances use the hours worked.';

// ---------------------------------------------------------------- fixed overheads

export const FO_BASIS = 'Fixed overheads are absorbed on standard hours for the output, at budgeted overheads ÷ budgeted hours.';
export const FO_UNITS = 'Fixed overheads are absorbed on units, at budgeted overheads ÷ budgeted units.';
export const FO_CAPACITY = 'The capacity variance compares the hours worked with the budgeted hours of the period.';
export const FO_REVISED = 'The calendar variance is shown apart. The capacity variance compares the hours worked with the hours budgeted for the days really worked.';

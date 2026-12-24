/** A73 to A77 shared pieces: questions that add up the right lines of a list, tables of figures, and readers. */
import { rich, table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, err, figureTemplate, grab, rupees as r, val, type Head } from '../C/costing.shared';
import { pickCompany, twoMarks } from './company.shared';

export { pickCompany, twoMarks, whole } from './company.shared';

export const rows = (head: string, xs: readonly (readonly [string, number])[], caption?: string): Table[] => [table([head, 'Amount'], xs.map(([l, n]) => [l, r(n)]), caption)];
/** The amount after a phrase of the question. */
export const after = (q: McqQuestion, phrase: string): number => grab(q, new RegExp(`${phrase} ₹ ([\\d,]+)`));
/** An amount in one of two directions: 'A gain of ₹ 500' or 'A loss of ₹ 500'. */
export const either = (n: number, up: string, down: string): string => `${n > 0 ? up : down} ${r(Math.abs(n))}`;

export interface Line {
  label: string;
  /** Least, most and step of the amount. */
  range: readonly [number, number, number];
  /** 1 is added, −1 deducted, and 0 does not belong. */
  take: 1 | -1 | 0;
  /** The slip on this line: leaving it out, or for a line that does not belong, adding it (`wrongly: -1` deducts it). */
  mistake: string;
  why: string;
  wrongly?: -1;
  /** May be the main mistake of the question. */
  key?: true;
  /** Printed in every question. */
  always?: true;
}

export const line = (label: string, range: Line['range'], take: Line['take'], mistake: string, why: string, more: Pick<Line, 'wrongly' | 'key' | 'always'> = {}): Line => ({ label, range, take, mistake, why, ...more });

/** “Add up what belongs here”: a list drawn from a pool of lines, some of which do not belong. */
export function listTemplate(
  h: Head & { ask: (who: string) => string; head?: string; pool: readonly Line[]; show: number; result: string; hints: string[]; explanation: string; conventions?: string[] },
): Template<McqQuestion> {
  const draw = (rng: Rng): Line[] => {
    const fixed = h.pool.filter((l) => l.always);
    const chosen = new Set([...fixed, ...rng.shuffle(h.pool.filter((l) => !l.always)).slice(0, h.show - fixed.length)]);
    return h.pool.filter((l) => chosen.has(l));
  };
  return twoMarks(
    figureTemplate({
      ...h,
      format: RUPEES,
      build(rng) {
        const lines = draw(rng).map((l) => ({ ...l, x: rng.step(...(l.range as [number, number, number])) }));
        const taken = lines.filter((l) => l.take !== 0);
        const left = lines.filter((l) => l.take === 0);
        const keys = lines.filter((l) => l.key);
        const main = keys.length > 0 ? rng.pick(keys) : undefined;
        if (main === undefined) return null;
        const answer = taken.reduce((s, l) => s + l.take * l.x, 0);
        const [first, ...rest] = [...taken].sort((a, b) => b.take - a.take) as [(typeof lines)[number], ...typeof lines];
        return {
          text: h.ask(pickCompany(rng)),
          tables: rows(h.head ?? 'Particulars', lines.map((l) => [l.label, l.x])),
          conventions: h.conventions ?? [],
          hints: h.hints,
          working: [
            { title: h.result, text: `${r(first.x)}${rest.map((l) => ` ${l.take > 0 ? '+' : '-'} ${r(l.x)}`).join('')} = ${r(answer)}` },
            ...left.map((l) => ({ title: `Left out: ${l.label}`, text: l.why })),
          ],
          explanation: h.explanation,
          answer,
          errors: lines.map((l) => err(l.take === 0 ? answer + (l.wrongly ?? 1) * l.x : answer - l.take * l.x, l.mistake, l.why, l === main ? true : undefined)),
        };
      },
      check: (q) => h.pool.reduce((s, l) => (l.take !== 0 && (q.prompt.tables?.[0]?.rows ?? []).some((x) => x[0] === l.label) ? s + l.take * val(q, l.label) : s), 0),
    }),
  );
}

export { rich };

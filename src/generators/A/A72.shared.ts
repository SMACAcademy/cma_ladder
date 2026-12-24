/** A72 shared pieces: underwriters, issues shared by three of them, and the conventions that the questions print. */
import { table } from '@/content/rich';
import type { Table } from '@/content/types';
import type { UnderwriterTerms } from '@/engine/accounting/underwriting';
import { count, sum } from '../C/costing.shared';
import type { Rng } from '../rng';

export { pickCompany, twoMarks, whole } from './A60.shared';

const NAMES = ['Asmita Capital', 'Bimal Securities', 'Chandra Finance', 'Deepti Capital', 'Falguni Securities', 'Girish Finance', 'Jaya Capital', 'Kiran Securities', 'Lata Finance'] as const;
export const pickUnderwriters = (rng: Rng, n = 3): string[] => rng.shuffle(NAMES).slice(0, n).sort();

export const BY_GROSS = 'Unmarked applications are shared by the underwriters in the ratio of the shares underwritten.';
export const BY_LEFT = 'Unmarked applications are shared by the underwriters in the ratio of the shares underwritten less marked applications.';
export const EXCESS = 'An underwriter’s excess credit is passed to the others in the ratio of the shares they underwrote.';
export const FIRM_OWN = 'Shares taken firm are credited to the underwriter who takes them, like marked applications.';
export const FIRM_ALL = 'Shares taken firm are credited to all the underwriters, like unmarked applications.';
export const COMPANY_FIRST = 'Unmarked applications are credited first to the part of the issue that is not underwritten.';

export const H = { gross: 'Shares underwritten', marked: 'Marked applications', firm: 'Shares taken firm' } as const;
export interface Joint {
  names: string[];
  us: Required<UnderwriterTerms>[];
  issue: number;
  received: number;
  pool: number;
}

const RATIOS = [[5, 3, 2], [4, 3, 3], [5, 2, 3], [4, 4, 2], [6, 2, 2], [3, 4, 3], [2, 5, 3]] as const;
/**
 * An issue underwritten in full by three. `over`: one of them brings in more marked applications than it underwrote.
 * `firm`: each takes some shares firm.
 */
export function pickJoint(rng: Rng, o: { over?: boolean; firm?: boolean } = {}): Joint {
  const ratio = rng.pick(RATIOS);
  const unit = rng.step(5000, 15_000, 1000);
  const star = o.over ? rng.int(0, 2) : -1;
  const us = ratio.map((r, i) => {
    const gross = r * unit;
    const share = i === star ? 1.02 + 0.1 * rng.next() : 0.3 + 0.35 * rng.next();
    return { gross, marked: 500 * Math.round((gross * share) / 500), firm: o.firm ? 500 * Math.max(1, Math.round((gross * (0.03 + 0.12 * rng.next())) / 500)) : 0 };
  });
  const pool = 1500 * rng.int(2, Math.max(4, Math.round((unit * 1.4) / 1500)));
  return { names: pickUnderwriters(rng), us, issue: 10 * unit, pool, received: sum(us.map((u) => u.marked + u.firm)) + pool };
}

/** The same, with applications that can be shared exactly by what each has left after marked ones. */
export function pickJointByLeft(rng: Rng): Joint {
  const j = pickJoint(rng);
  const us = j.us.map((u) => ({ ...u, marked: 1000 * Math.round(u.marked / 1000) }));
  const pool = Math.round(sum(us.map((u) => u.gross - u.marked)) * rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]));
  return { ...j, us, pool, received: sum(us.map((u) => u.marked)) + pool };
}

export const jointTable = (j: Joint): Table => {
  const firm = j.us.some((u) => u.firm > 0);
  return table(['Underwriter', H.gross, H.marked, ...(firm ? [H.firm] : [])], j.us.map((u, i) => [j.names[i] as string, count(u.gross), count(u.marked), ...(firm ? [count(u.firm)] : [])]));
};

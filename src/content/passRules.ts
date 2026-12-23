/**
 * The institute's standard of pass, as the prospectus for Syllabus 2022 prints it:
 * - 40 marks in each paper, and half of the total marks of the group (Foundation: of the four papers).
 * - Intermediate and Final, a group not passed: a paper with 60 or more is not sat again for three terms. If every other
 *   paper of the group reached 40, its actual marks carry forward; if not, it counts as 50.
 * - Someone who sits both groups together also passes the level on 40 in each paper and half the marks of the two groups.
 */

export type PaperMark =
  /** Sat now. */
  | { kind: 'sat'; marks: number }
  /** Exempted earlier (or by a qualification): counts as 50. */
  | { kind: 'exempt' }
  /** Carried forward from an earlier term: counts at its actual marks. */
  | { kind: 'carried'; marks: number };

export const PASS_EACH = 40;
export const EXEMPT_FROM = 60;
export const EXEMPT_COUNTS_AS = 50;

export type PaperOutcome = 'passed' | 'carry-forward' | 'exempted' | 'sit-again';

export interface GroupResult {
  passed: boolean;
  /** Marks counted towards the total, exempted papers at 50. */
  total: number;
  /** The total the group needs. */
  needed: number;
  /** Papers (by position) under 40. */
  below: number[];
  papers: PaperOutcome[];
}

export const counted = (p: PaperMark): number => (p.kind === 'exempt' ? EXEMPT_COUNTS_AS : p.marks);

/** The result of one group. `exemptions` is false for Foundation, which has none. */
export function groupResult(papers: readonly PaperMark[], exemptions = true): GroupResult {
  const total = papers.reduce((sum, p) => sum + counted(p), 0);
  const needed = papers.length * 50;
  const below = papers.flatMap((p, i) => (p.kind === 'sat' && p.marks < PASS_EACH ? [i] : []));
  const passed = below.length === 0 && total >= needed;
  return {
    passed,
    total,
    needed,
    below,
    papers: papers.map((p, i): PaperOutcome => {
      if (passed) return 'passed';
      if (p.kind === 'exempt') return 'exempted';
      if (p.kind === 'carried') return 'carry-forward';
      if (!exemptions || p.marks < EXEMPT_FROM) return 'sit-again';
      return below.some((b) => b !== i) ? 'exempted' : 'carry-forward';
    }),
  };
}

/** Both groups sat together: each on its own, or the two on their joint total. */
export function bothGroupsResult(first: readonly PaperMark[], second: readonly PaperMark[]): { passed: boolean; onJointTotal: boolean; groups: [GroupResult, GroupResult]; total: number; needed: number } {
  const groups: [GroupResult, GroupResult] = [groupResult(first), groupResult(second)];
  const total = groups[0].total + groups[1].total;
  const needed = groups[0].needed + groups[1].needed;
  const separately = groups[0].passed && groups[1].passed;
  const jointly = groups[0].below.length + groups[1].below.length === 0 && total >= needed;
  return { passed: separately || jointly, onJointTotal: jointly && !separately, groups, total, needed };
}

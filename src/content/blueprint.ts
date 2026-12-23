import { PAPERS } from './courseMap';
import { modulesOf } from './syllabus';
import type { CourseId } from './types';

/** One module of an objective paper: how many of the paper's questions it sets, and its topics. */
export interface BlueprintChapter {
  /** The module's id, e.g. "P02-M1". */
  id: string;
  title: string;
  /** The section of the paper the module is in. */
  part: string;
  questions: number;
  topicIds: readonly string[];
}

/** A Foundation paper: 50 multiple-choice questions of 2 marks in one hour, with no negative marking. */
export const OBJECTIVE_PAPER = { questions: 50, marksEach: 2, minutes: 60 } as const;

/** The papers that are wholly multiple choice, so that a mock of one can be set and marked here. */
export const OBJECTIVE_PAPERS: readonly CourseId[] = PAPERS.filter((p) => p.level === 'foundation').map((p) => p.id);

export const isObjectivePaper = (courseId: CourseId): boolean => OBJECTIVE_PAPERS.includes(courseId);

/** Below this, two shares of a remainder count as equal (so float noise never decides a tie). */
const EPSILON = 1e-9;

/**
 * `total` shared out in whole numbers in proportion to `values` (each zero or more), by largest
 * remainder: each gets the whole part of its exact share, and what is left goes one each to the
 * largest fractional parts, the earlier index first among equal ones. The result adds up to `total`
 * (a whole number, zero or more). With nothing to share by (every value zero) every share is zero.
 */
export function largestRemainder(values: readonly number[], total: number): number[] {
  const weight = values.reduce((a, b) => a + b, 0);
  if (weight <= 0 || total <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v * total) / weight);
  const shares = exact.map((x) => Math.floor(x + EPSILON));
  let left = total - shares.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, rest: x - (shares[i] as number) }))
    .sort((a, b) => (Math.abs(a.rest - b.rest) < EPSILON ? a.i - b.i : b.rest - a.rest));
  for (const { i } of order) {
    if (left <= 0) break;
    shares[i] = (shares[i] as number) + 1;
    left -= 1;
  }
  return shares;
}

const BLUEPRINT = new Map<CourseId, readonly BlueprintChapter[]>(
  OBJECTIVE_PAPERS.map((id) => {
    const modules = modulesOf(id);
    const counts = largestRemainder(modules.map((m) => m.blockWeight / m.sharedBy), OBJECTIVE_PAPER.questions);
    return [
      id,
      modules.map((m, i) => ({ id: m.id, title: m.title, part: m.sectionId, questions: counts[i] as number, topicIds: m.topics.map((t) => t.id) })),
    ] as const;
  }),
);

/**
 * The question count of each module of an objective paper, in paper order: the paper's 50 questions shared by the
 * syllabus weights (largest remainder, so 2.5 questions become 2 or 3). Empty for a paper that is not wholly objective.
 */
export function blueprintOf(courseId: CourseId): readonly BlueprintChapter[] {
  return BLUEPRINT.get(courseId) ?? [];
}

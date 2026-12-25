import { PAPERS } from './courseMap';
import { modulesOf } from './syllabus';
import type { CourseId } from './types';

/** One module of a paper: how many of the paper's multiple-choice questions it sets, and its topics. */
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

/**
 * An Intermediate or Final paper, in three hours: 15 multiple-choice questions of 2 marks, then five written answers
 * out of seven questions of 14 marks each.
 */
export const WRITTEN_PAPER = { mcqs: 15, marksEach: 2, questions: 7, answer: 5, marks: 14, minutes: 180 } as const;

/**
 * The Intermediate and Final papers a whole mock can be set for: every planned topic written, each with questions at
 * the Answer Desk. A test holds this list to the catalogue.
 */
export const WRITTEN_MOCKS: readonly CourseId[] = ['P06', 'P08', 'P09', 'P10', 'P11', 'P12', 'P14', 'P16'];

/** The papers that are wholly multiple choice, so that a mock of one can be set and marked here. */
export const OBJECTIVE_PAPERS: readonly CourseId[] = PAPERS.filter((p) => p.level === 'foundation').map((p) => p.id);

export const isObjectivePaper = (courseId: CourseId): boolean => OBJECTIVE_PAPERS.includes(courseId);

/** The papers with mocks: a learner's written papers first when they are at Intermediate or Final (`written`), else only the objective ones. */
export const mockPapers = (written = true): readonly CourseId[] => (written ? ALL_MOCKS : OBJECTIVE_PAPERS);
const ALL_MOCKS: readonly CourseId[] = [...WRITTEN_MOCKS, ...OBJECTIVE_PAPERS];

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
  PAPERS.map(({ id }) => {
    const modules = modulesOf(id);
    const total = isObjectivePaper(id) ? OBJECTIVE_PAPER.questions : WRITTEN_PAPER.mcqs;
    const counts = largestRemainder(modules.map((m) => m.blockWeight / m.sharedBy), total);
    return [
      id,
      modules.map((m, i) => ({ id: m.id, title: m.title, part: m.sectionId, questions: counts[i] as number, topicIds: m.topics.map((t) => t.id) })),
    ] as const;
  }),
);

/**
 * The multiple-choice question count of each module of a paper, in paper order: the 50 questions of a Foundation
 * paper, or the 15 of another, shared by the syllabus weights (largest remainder, so 2.5 questions become 2 or 3).
 */
export function blueprintOf(courseId: CourseId): readonly BlueprintChapter[] {
  return BLUEPRINT.get(courseId) ?? [];
}

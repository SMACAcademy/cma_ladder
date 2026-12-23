import { PAPERS, type GroupId, type LevelId } from './courseMap';
import type { CourseId } from './types';

/** A group is taken as a whole: its papers are sat, and passed, together. */
export interface ExamGroup {
  id: GroupId;
  title: string;
  /** In paper order, without the electives. */
  papers: readonly CourseId[];
}

export interface ExamLevel {
  id: LevelId;
  title: string;
  groups: readonly ExamGroup[];
}

const papersIn = (group: GroupId): CourseId[] => PAPERS.filter((p) => p.group === group && !p.elective).map((p) => p.id);
const group = (id: GroupId, title: string): ExamGroup => ({ id, title, papers: papersIn(id) });

/** The three levels, in the order a student meets them. */
export const LEVELS: readonly ExamLevel[] = [
  { id: 'foundation', title: 'Foundation', groups: [group('F', 'All four papers')] },
  { id: 'intermediate', title: 'Intermediate', groups: [group('I', 'Group I'), group('II', 'Group II')] },
  { id: 'final', title: 'Final', groups: [group('III', 'Group III'), group('IV', 'Group IV')] },
];

/** The papers of which a Final student in Group IV takes one. */
export const ELECTIVES: readonly CourseId[] = PAPERS.filter((p) => p.elective).map((p) => p.id);

/** What a student is studying for: one level, one or both of its groups, and for Group IV the elective. */
export interface StudyChoice {
  groups: readonly GroupId[];
  elective?: CourseId | undefined;
}

export const FOUNDATION_CHOICE: StudyChoice = { groups: ['F'] };

export function levelOfGroup(id: GroupId): ExamLevel {
  return LEVELS.find((l) => l.groups.some((g) => g.id === id)) as ExamLevel;
}

export function levelOf(choice: StudyChoice): ExamLevel {
  const first = choice.groups[0];
  return first ? levelOfGroup(first) : (LEVELS[0] as ExamLevel);
}

/** The papers of a choice, in paper order. Group IV without an elective chosen yet has its three fixed papers. */
export function papersOf(choice: StudyChoice): CourseId[] {
  const { elective } = choice;
  const fixed = new Set(choice.groups.flatMap(papersIn));
  return PAPERS.filter((p) => fixed.has(p.id) || (p.id === elective && choice.groups.includes(p.group))).map((p) => p.id);
}

export const groupOfPaper = (courseId: CourseId): GroupId => (PAPERS.find((p) => p.id === courseId) as (typeof PAPERS)[number]).group;

export function levelOfPaper(courseId: CourseId): ExamLevel {
  return LEVELS.find((l) => l.id === PAPERS.find((p) => p.id === courseId)?.level) as ExamLevel;
}

/** The paper's number as printed: "1", "20A". */
export function paperNumber(courseId: CourseId): string {
  return PAPERS.find((p) => p.id === courseId)?.number ?? courseId;
}

/** An exam term: its year, and 06 for June or 12 for December. */
export type ExamSitting = `${number}-06` | `${number}-12`;

export const isExamSitting = (value: string): value is ExamSitting => /^20\d{2}-(06|12)$/.test(value);

/** The dates of a term's first and last papers ('YYYY-MM-DD'), once the institute has announced them. */
const ANNOUNCED: Partial<Record<ExamSitting, { firstPaper: string; lastPaper: string }>> = {};

/** The terms offered to choose from, the next one first. */
export const EXAM_TERMS: readonly ExamSitting[] = ['2027-06', '2027-12', '2028-06', '2028-12'];

/** "June 2027". */
export function sittingLabel(sitting: ExamSitting): string {
  const [year, month] = sitting.split('-');
  return `${month === '06' ? 'June' : 'December'} ${year}`;
}

/**
 * The two dates that decide whether a student can sit at all, as the prospectus gives them: the last day to register for
 * the course and the last day to apply for the exam without a late fee. The institute has often extended the first by some
 * days, so the pages that show them say to check.
 */
export function sittingDeadlines(sitting: ExamSitting): { register: string; apply: string } {
  const [year, month] = sitting.split('-');
  return month === '06' ? { register: `${year}-01-31`, apply: `${year}-04-10` } : { register: `${year}-07-31`, apply: `${year}-10-10` };
}

const DAY_MS = 86_400_000;

/** Whole calendar days from `from` to `to`, both 'YYYY-MM-DD'; NaN if either is not a date. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/**
 * How far off the term is on `today` ('YYYY-MM-DD', the learner's local day): days to its first
 * paper, 'now' from the first paper to the last, 'over' after the last paper, and 'tba' while its
 * dates are not announced or `today` is not a date. A term with no dates is over once its month has passed.
 */
export function sittingCountdown(
  sitting: ExamSitting,
  today: string,
  dates: { firstPaper: string; lastPaper: string } | undefined = ANNOUNCED[sitting],
): { kind: 'days'; days: number } | { kind: 'now' } | { kind: 'tba' } | { kind: 'over' } {
  if (!dates) return /^\d{4}-\d{2}-\d{2}$/.test(today) && today.slice(0, 7) > sitting ? { kind: 'over' } : { kind: 'tba' };
  const toFirst = daysBetween(today, dates.firstPaper);
  const toLast = daysBetween(today, dates.lastPaper);
  if (Number.isNaN(toFirst) || Number.isNaN(toLast)) return { kind: 'tba' };
  if (toLast < 0) return { kind: 'over' };
  if (toFirst <= 0) return { kind: 'now' };
  return { kind: 'days', days: toFirst };
}

/** True for Intermediate and Final, whose papers are mostly written answers. */
export const hasWrittenPapers = (choice: StudyChoice): boolean => levelOf(choice).id !== 'foundation';

/** "CMA Foundation", "CMA Intermediate · Group I", "CMA Final · Groups III and IV". */
export function choiceTitle(choice: StudyChoice): string {
  const level = levelOf(choice);
  const name = `CMA ${level.title}`;
  if (level.groups.length === 1) return name;
  const groups = level.groups.filter((g) => choice.groups.includes(g.id)).map((g) => g.id);
  return `${name} · ${groups.length > 1 ? `Groups ${groups.join(' and ')}` : `Group ${groups[0]}`}`;
}

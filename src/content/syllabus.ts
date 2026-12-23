import { PAPERS, type Paper, type PaperId } from './courseMap';
import { PLACEMENT } from './placement';
import type { CourseId } from './types';

/** One planned topic, whether or not its pack is written yet. */
export interface SyllabusTopic {
  id: string;
  courseId: CourseId;
  /** The module's id, e.g. "P02-M1". */
  unitId: string;
  unitTitle: string;
  title: string;
  /** Exam weight as shown to the learner, e.g. "30% of the paper, shared by 10 topics". */
  weight: string;
}

/** A module of a paper with its own share of the weight and its planned topics. */
export interface Module {
  id: string;
  paperId: PaperId;
  no: number;
  title: string;
  sectionId: string;
  sectionTitle: string;
  /** The weight the syllabus prints, in percent, for this module or for the group of modules it is in. */
  blockWeight: number;
  /** How many modules share `blockWeight` (1 when it is the module's own). */
  sharedBy: number;
  topics: readonly { id: string; title: string }[];
}

export const moduleId = (paperId: PaperId, no: number): string => `${paperId}-M${no}`;

const modulesIn = (paper: Paper): Module[] =>
  paper.sections.flatMap((section) =>
    section.blocks.flatMap((block) =>
      block.modules.map(([no, title]) => ({
        id: moduleId(paper.id, no),
        paperId: paper.id,
        no,
        title,
        sectionId: section.id,
        sectionTitle: section.title,
        blockWeight: block.weight,
        sharedBy: block.modules.length,
        topics: (PLACEMENT[paper.id]?.[no] ?? []).map(([id, topicTitle]) => ({ id, title: topicTitle })),
      })),
    ),
  );

export const MODULES: readonly Module[] = PAPERS.flatMap(modulesIn);

const byPaper = new Map(PAPERS.map((p) => [p.id, MODULES.filter((m) => m.paperId === p.id)]));

/** True for a paper with topics in some modules and none in others: its topics are a first taste, not the whole paper. */
export function isPartPlanned(paperId: PaperId): boolean {
  const modules = modulesOf(paperId);
  return modules.some((m) => m.topics.length > 0) && modules.some((m) => m.topics.length === 0);
}

export function modulesOf(paperId: PaperId): readonly Module[] {
  return byPaper.get(paperId) ?? [];
}

/** "30% of the paper", with who shares it. */
function weightText(m: Module): string {
  const base = `${m.blockWeight}% of the paper`;
  if (isPartPlanned(m.paperId)) return `part of a module worth ${base}`;
  if (m.sharedBy > 1) return `${base}, shared by ${m.sharedBy} modules`;
  return m.topics.length > 1 ? `${base}, shared by ${m.topics.length} topics` : base;
}

export const SYLLABUS: readonly SyllabusTopic[] = MODULES.flatMap((m) =>
  m.topics.map(({ id, title }) => ({ id, courseId: m.paperId, unitId: m.id, unitTitle: m.title, title, weight: weightText(m) })),
);

/** The planned topics of a paper, in syllabus order. */
export function syllabusOf(courseId: CourseId): SyllabusTopic[] {
  return SYLLABUS.filter((t) => t.courseId === courseId);
}

import { largestRemainder, WRITTEN_PAPER } from '@/content/blueprint';
import { modulesOf } from '@/content/syllabus';
import type { CourseId } from '@/content/types';
import type { DeskUnit } from '@/desk/types';
import { makeRng, type Rng } from '@/generators/rng';
import type { WrittenPart, WrittenQuestion } from '@/storage/types';
import type { LoadedTopic } from './load';
import { planMock, type MockPlan } from './mock';

/** Each written question is two parts of 7 marks, as an Answer Desk unit is. */
const PARTS = 2;

/** `count` units of one module, going round its topics so that no topic is asked twice before the others are asked once. */
function drawUnits(units: readonly DeskUnit[], count: number, rng: Rng): DeskUnit[] {
  const topics = rng.shuffle([...new Set(units.map((u) => u.topicId))]).map((id) => rng.shuffle(units.filter((u) => u.topicId === id)));
  const drawn: DeskUnit[] = [];
  for (let round = 0; drawn.length < count; round += 1) {
    for (const own of topics) {
      const unit = own[round];
      if (unit && drawn.length < count) drawn.push(unit);
    }
  }
  // Parts of one topic stand together, as they do in the exam.
  return drawn.sort((a, b) => a.topicId.localeCompare(b.topicId));
}

/**
 * The seven written questions of a paper: fourteen parts shared among the modules by syllabus weight, in the order of
 * the syllabus, two to a question. A module with too few written units gives its places to those with some to spare.
 */
function planWritten(courseId: CourseId, units: readonly DeskUnit[], rng: Rng): WrittenQuestion[] {
  const modules = modulesOf(courseId);
  const places = WRITTEN_PAPER.questions * PARTS;
  const own = modules.map((m) => units.filter((u) => m.topics.some((t) => t.id === u.topicId)));
  if (own.reduce((n, list) => n + list.length, 0) < places) throw new Error(`Paper ${courseId} needs ${places} written units for a mock`);

  const counts = modules.map(() => 0);
  for (let left = places; left > 0; left = places - counts.reduce((a, b) => a + b, 0)) {
    const room = modules.map((m, i) => ((counts[i] as number) < (own[i] as DeskUnit[]).length ? m.blockWeight / m.sharedBy : 0));
    largestRemainder(room, left).forEach((n, i) => {
      counts[i] = Math.min((counts[i] as number) + n, (own[i] as DeskUnit[]).length);
    });
  }
  const parts: WrittenPart[] = own
    .flatMap((list, i) => drawUnits(list, counts[i] as number, rng))
    .map((u) => ({ unitId: u.id, version: u.version, seed: rng.int(1, 1_000_000) }));
  return Array.from({ length: WRITTEN_PAPER.questions }, (_, q) => ({ parts: parts.slice(q * PARTS, (q + 1) * PARTS) }));
}

/** A full Intermediate or Final paper: Section A as `planMock` draws it, Section B from the Answer Desk, three hours for both. */
export function planWrittenMock(input: { courseId: CourseId; liveTopics: readonly LoadedTopic[]; units: readonly DeskUnit[]; seed: string }): MockPlan {
  const { courseId, liveTopics, units, seed } = input;
  const sectionA = planMock({ kind: 'full', courseId, liveTopics, seed });
  return { ...sectionA, durationMs: WRITTEN_PAPER.minutes * 60_000, written: planWritten(courseId, units, makeRng(`${seed}:written`)) };
}

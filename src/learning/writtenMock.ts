import { largestRemainder, WRITTEN_PAPER } from '@/content/blueprint';
import { modulesOf } from '@/content/syllabus';
import type { CourseId } from '@/content/types';
import type { DeskUnit } from '@/desk/types';
import { makeRng, type Rng } from '@/generators/rng';
import type { WrittenPart, WrittenQuestion } from '@/storage/types';
import type { LoadedTopic } from './load';
import { planMock, type MockPlan } from './mock';

/** Each written question is two units of 7 marks from the Answer Desk, or one of 14: so a unit takes one or two of these halves. */
const HALVES = 2;
const halves = (u: DeskUnit): number => (u.marks * HALVES) / WRITTEN_PAPER.marks;
const sumHalves = (units: readonly DeskUnit[]): number => units.reduce((n, u) => n + halves(u), 0);

/** Units of one module worth `count` halves (one short when only whole questions are left), going round its topics so that no topic is asked twice before the others are asked once. */
function drawUnits(units: readonly DeskUnit[], count: number, rng: Rng): DeskUnit[] {
  const topics = rng.shuffle([...new Set(units.map((u) => u.topicId))]).map((id) => rng.shuffle(units.filter((u) => u.topicId === id)));
  const drawn: DeskUnit[] = [];
  let left = count;
  for (let round = 0; left > 0 && topics.some((own) => round < own.length); round += 1) {
    for (const own of topics) {
      const unit = own[round];
      if (unit && halves(unit) <= left) {
        drawn.push(unit);
        left -= halves(unit);
      }
    }
  }
  return drawn;
}

/** Units in the order of the paper as questions: a whole question stands alone, and halves go in pairs as they come. */
function pair(units: readonly DeskUnit[]): DeskUnit[][] {
  const questions: DeskUnit[][] = [];
  let open: DeskUnit[] | null = null;
  for (const u of units) {
    if (halves(u) === HALVES) questions.push([u]);
    else if (open) {
      open.push(u);
      open = null;
    } else questions.push((open = [u]));
  }
  return questions;
}

/**
 * The seven written questions of a paper: fourteen halves shared among the modules by syllabus weight, in the order of
 * the syllabus. A module with too few written units gives its places to those with some to spare.
 */
function planWritten(courseId: CourseId, units: readonly DeskUnit[], rng: Rng): WrittenQuestion[] {
  const modules = modulesOf(courseId);
  const places = WRITTEN_PAPER.questions * HALVES;
  const own = modules.map((m) => units.filter((u) => m.topics.some((t) => t.id === u.topicId)));
  const room = own.map(sumHalves);
  if (room.reduce((a, b) => a + b, 0) < places) throw new Error(`Paper ${courseId} needs ${places} written units of 7 marks, or half as many of 14, for a mock`);

  const counts = modules.map(() => 0);
  for (let left = places; left > 0; left = places - counts.reduce((a, b) => a + b, 0)) {
    const weights = modules.map((m, i) => ((counts[i] as number) < (room[i] as number) ? m.blockWeight / m.sharedBy : 0));
    largestRemainder(weights, left).forEach((n, i) => {
      counts[i] = Math.min((counts[i] as number) + n, room[i] as number);
    });
  }
  const drawn = own.map((list, i) => drawUnits(list, counts[i] as number, rng));
  // A half that a module could not use, having only whole questions left, goes to any other half still unused.
  for (let short = places - sumHalves(drawn.flat()); short > 0; short -= 1) {
    const at = rng.shuffle(own.map((_, i) => i)).find((i) => own[i]?.some((u) => halves(u) === 1 && !drawn[i]?.includes(u)));
    if (at === undefined) throw new Error(`Paper ${courseId} needs more written units of 7 marks for a mock`);
    drawn[at]?.push(rng.pick((own[at] as DeskUnit[]).filter((u) => halves(u) === 1 && !drawn[at]?.includes(u))));
  }
  // Parts of one topic stand together, as they do in the exam.
  const inOrder = drawn.flatMap((list) => list.sort((a, b) => a.topicId.localeCompare(b.topicId)));
  return pair(inOrder).map((question) => ({ parts: question.map((u): WrittenPart => ({ unitId: u.id, version: u.version, seed: rng.int(1, 1_000_000) })) }));
}

/** A full Intermediate or Final paper: Section A as `planMock` draws it, Section B from the Answer Desk, three hours for both. */
export function planWrittenMock(input: { courseId: CourseId; liveTopics: readonly LoadedTopic[]; units: readonly DeskUnit[]; seed: string }): MockPlan {
  const { courseId, liveTopics, units, seed } = input;
  const sectionA = planMock({ kind: 'full', courseId, liveTopics, seed });
  return { ...sectionA, durationMs: WRITTEN_PAPER.minutes * 60_000, written: planWritten(courseId, units, makeRng(`${seed}:written`)) };
}

import { isObjectivePaper, OBJECTIVE_PAPER } from '@/content/blueprint';
import { examWeight } from '@/content/examWeight';
import { syllabusOf } from '@/content/syllabus';
import type { Concept, CourseId } from '@/content/types';
import type { StoredEvent } from '@/storage/types';
import { CONFIG } from './config';
import { DAY_MS, topicMastery } from './mastery';
import { countedEvents } from './mockLog';
import { marksFor, mockStates } from './mockState';
import { isMockLevel } from './practiceId';
import type { Progress } from './progress';

export type ReadinessStatus = 'below' | 'borderline' | 'on-track';

/** How ready the learner is for one paper, as a band of marks out of 100 (never a single mark). */
export interface Readiness {
  courseId: CourseId;
  /** The band's ends, whole marks of 100. */
  low: number;
  high: number;
  /** The share (0 to 1) of the paper's marks whose topics are live. */
  coverage: number;
  /**
   * The full or practice mock of the paper (at least `CONFIG.readiness.minMockQuestions` questions)
   * handed in within the last `CONFIG.readiness.mockDays` days that moved the centre, if any.
   */
  lastMock: { earned: number; outOf: number; at: number } | null;
  status: ReadinessStatus;
}

/** A live topic (in the outline) with its concepts, for its mastery. */
export interface LiveTopic {
  id: string;
  concepts: readonly Pick<Concept, 'id'>[];
}

/** Each planned topic's share of the paper's marks, scaled so that the paper's topics add up to 100. */
function paperWeights(courseId: CourseId): Map<string, number> {
  const topics = syllabusOf(courseId);
  const total = topics.reduce((sum, t) => sum + examWeight(t.id), 0);
  return new Map(topics.map((t) => [t.id, total > 0 ? (examWeight(t.id) * 100) / total : 0]));
}

/** The status of a band: below the pass line when even its top is under it, on track when its bottom reaches it. */
export function readinessStatus(low: number, high: number): ReadinessStatus {
  const { passMark } = CONFIG.readiness;
  if (high < passMark) return 'below';
  return low >= passMark ? 'on-track' : 'borderline';
}

/**
 * The newest started full or practice mock (kind 'full', any coverage) of the paper with at least
 * `CONFIG.readiness.minMockQuestions` questions, handed in within the window, with its marks from
 * the attempts written at its hand-in: no topic code is loaded. `outOf` is the
 * marks of all the paper's questions; one not answered counts 0.
 */
function recentMock(courseId: CourseId, events: readonly StoredEvent[], now: number): Readiness['lastMock'] {
  if (!isObjectivePaper(courseId)) return null;
  const counted = countedEvents(events);
  const { mockDays, minMockQuestions } = CONFIG.readiness;
  const windowMs = mockDays * DAY_MS;
  // mockStates lists the newest started first.
  const mock = mockStates(counted).find(
    (m) =>
      m.started.courseId === courseId &&
      m.started.kind === 'full' &&
      m.started.questionIds.length >= minMockQuestions &&
      m.submitted !== null &&
      now - m.submitted.at <= windowMs,
  );
  if (!mock?.submitted) return null;
  const { mockId, questionIds } = mock.started;
  let right = 0;
  for (const e of counted) {
    if (e.type !== 'attempt') continue;
    const { sessionId, levelId, result } = (e as StoredEvent<'attempt'>).payload;
    if (sessionId !== mockId || !isMockLevel(levelId)) continue;
    if (result.correct) right += 1;
  }
  return { earned: marksFor(right), outOf: questionIds.length * OBJECTIVE_PAPER.marksEach, at: mock.submitted.at };
}

/**
 * The learner's readiness for a paper at `now`. The projection is each topic's share of the marks
 * times its mastery (0 to 100), where a topic not in `liveTopics` counts 0 (and one listed twice counts
 * once). A full or practice mock of at least `minMockQuestions` questions from the last `mockDays` days
 * moves the centre to `mockShare` of its percentage
 * plus the rest of the projection. The band is the centre, rounded to a whole mark, less and plus
 * `halfWidth`, kept within 0 to 100.
 */
export function readiness(courseId: CourseId, progress: Progress, liveTopics: readonly LiveTopic[], events: readonly StoredEvent[], now: number): Readiness {
  const weights = paperWeights(courseId);
  let coverage = 0;
  let projection = 0;
  const seen = new Set<string>();
  for (const topic of liveTopics) {
    const weight = weights.get(topic.id);
    if (weight === undefined || seen.has(topic.id)) continue;
    seen.add(topic.id);
    coverage += weight;
    projection += (weight * topicMastery(topic.id, topic.concepts, progress)) / 100;
  }
  const { halfWidth, mockShare } = CONFIG.readiness;
  const lastMock = recentMock(courseId, events, now);
  const mockPercent = lastMock && lastMock.outOf > 0 ? (lastMock.earned / lastMock.outOf) * 100 : null;
  const centre = Math.round(mockPercent === null ? projection : mockShare * mockPercent + (1 - mockShare) * projection);
  const low = Math.max(0, centre - halfWidth);
  const high = Math.min(100, centre + halfWidth);
  return { courseId, low, high, coverage: coverage / 100, lastMock, status: readinessStatus(low, high) };
}

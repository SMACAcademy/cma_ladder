'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { lazy, Suspense, useEffect, useId, useState, type ReactNode } from 'react';
import { mockPapers, WRITTEN_MOCKS, WRITTEN_PAPER } from '@/content/blueprint';
import { hasWrittenPapers, paperNumber } from '@/content/exams';
import type { CourseId } from '@/content/types';
import { CONFIG } from '@/learning/config';
import type { LoadedTopic } from '@/learning/load';
import { paperCoverage, type MockKind } from '@/learning/mock';
import { mockClock } from '@/learning/mockClock';
import { openMock, remainingMs, type MockState } from '@/learning/mockState';
import type { Learner } from '@/storage';
import { Button, ButtonLink } from '@/ui/components/Button';
import { courseById, courseTitle, topicsOf, type OutlineTopic } from '@/ui/outline';
import { routes } from '@/ui/routes';
import { usePageTitle } from '@/ui/shell/TopBar';
import { LoadingState } from '@/ui/store/StoreGate';
import { useRefresh, useSnapshot, useStore } from '@/ui/store/StoreProvider';
import { useRequiredLearner } from '@/ui/store/useRequiredLearner';
import { mockKindTitle, paperTimeText } from './mockTitles';

/** The past papers and their trend: loaded apart, after the hub. */
const MockHistory = lazy(() => import('./MockHistory'));

/** What every rehearsal states before it starts. */
const RULES = '2 marks a question, nothing taken off for a wrong answer; the clock cannot be paused.';

const WRITTEN_RULES = '2 marks a choice and 14 a written question, 100 in all; nothing taken off for a wrong answer; the clock cannot be paused.';

/** Each paper alone, as the history takes it: the same array every render. */
const ONLY = new Map(mockPapers().map((id) => [id, [id] as const]));

/** The paper the hub opens on: the one in the link, else the learner's own when it has mocks, else the first that has. */
function firstPaper(paper: string | null, learner: Learner): CourseId {
  const papers = mockPapers(hasWrittenPapers(learner));
  return papers.find((c) => c === paper) ?? papers.find((c) => c === learner.courseId) ?? (papers[0] as CourseId);
}

/** The time now, by the mock clock, again every few seconds, for the time left on an open paper. */
function useMockNow(): number {
  const [now, setNow] = useState(() => mockClock.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(mockClock.now()), 5_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/**
 * The mock papers hub: choose a paper, see how much of it is ready, and start a full or practice
 * paper, a half paper, an MCQ sprint or a topic test, or resume the paper still open. Below, the
 * paper's past mocks and their trend.
 */
export function MockHub({ paper }: { paper: string | null }) {
  const active = useRequiredLearner();
  if (!active) return <LoadingState label="Getting things ready…" />;
  return <Hub learner={active.learner} initial={firstPaper(paper, active.learner)} />;
}

function Hub({ learner, initial }: { learner: Learner; initial: CourseId }) {
  usePageTitle('Mock papers');
  const id = useId();
  const [paper, setPaper] = useState<CourseId>(initial);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[960px] flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold">Mock papers</h1>
        <p className="mt-1 text-muted">Exam-style papers: the real clock, the exam’s marks, and a result that tells you what to practise.</p>
        {hasWrittenPapers(learner) ? (
          <p className="mt-1">
            To practise one written answer at a time, go to the{' '}
            <Link href={routes.desk} className="font-medium text-accent underline underline-offset-4">
              Answer Desk
            </Link>
            .
          </p>
        ) : null}
      </header>

      <section aria-labelledby={`${id}-paper`} className="flex flex-col gap-2">
        <h2 id={`${id}-paper`} className="text-lg font-semibold">
          Paper
        </h2>
        <div role="radiogroup" aria-labelledby={`${id}-paper`} className="flex flex-wrap gap-2">
          {mockPapers(hasWrittenPapers(learner)).map((c) => (
            <PaperChip key={c} name={`${id}-papers`} checked={paper === c} onSelect={() => setPaper(c)}>
              Paper {paperNumber(c)} · {courseTitle(c)}
            </PaperChip>
          ))}
        </div>
      </section>

      <PaperMocks key={paper} learner={learner} courseId={paper} />
    </div>
  );
}

/** A choice of paper: a real radio button drawn as a chip, so the row is one tab stop and the arrows move the choice. */
function PaperChip({ name, checked, onSelect, children }: { name: string; checked: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <label className="relative inline-flex max-w-full cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="fl-chip max-w-full py-2 text-left break-words peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
        {children}
      </span>
    </label>
  );
}

/** One of the rehearsals as the hub offers it. */
interface Rehearsal {
  kind: MockKind;
  title: string;
  questions: number;
  description: string;
  /** True for a whole paper with written answers, which has its own size and time. */
  written?: boolean;
}

function PaperMocks({ learner, courseId }: { learner: Learner; courseId: CourseId }) {
  const { events } = useSnapshot();
  const historyId = useId();
  const outlined = courseById(courseId);
  const topics = outlined ? topicsOf(outlined) : [];
  const coverage = paperCoverage(
    courseId,
    topics.map((t) => t.id),
  );
  const open = openMock(events, courseId);

  const { mock } = CONFIG;
  const short: Rehearsal[] = [
    { kind: 'sprint', title: 'MCQ sprint', questions: mock.sprintCount, description: 'A short run across the modules ready, weighted as the exam weights them.' },
    { kind: 'topic', title: 'Topic test', questions: mock.topicCount, description: 'Questions from one topic you choose.' },
  ];
  const whole: Rehearsal[] = WRITTEN_MOCKS.includes(courseId) ? [
    {
      kind: 'full',
      title: 'Full paper',
      questions: WRITTEN_PAPER.mcqs,
      description: 'Every module by its weight. You write on paper, then mark your written answers with our step guide.',
      written: true,
    },
  ] : [
    {
      kind: 'full',
      title: coverage.chaptersLive === coverage.chaptersTotal ? 'Full paper' : `Practice paper (${coverage.fullCount} questions)`,
      questions: coverage.fullCount,
      description:
        coverage.chaptersLive === coverage.chaptersTotal
          ? 'The whole paper, module by module as the exam sets it.'
          : 'Every module ready so far, with as many questions as the exam gives each.',
    },
    { kind: 'half', title: 'Half paper', questions: coverage.halfCount, description: 'Half the questions of each module ready, in half the time.' },
  ];
  const rehearsals = [...whole, ...short];

  return (
    <>
      <p className="font-semibold">
        {coverage.chaptersLive} of {coverage.chaptersTotal} modules ready
      </p>
      {coverage.chaptersLive === 0 ? (
        <p className="fl-card border-dashed border-control p-4 text-muted">No topics of this paper are ready yet.</p>
      ) : (
        <section aria-label="Rehearsals">
          <ul className="grid gap-3 sm:grid-cols-2">
            {rehearsals.map((r) => (
              <RehearsalCard key={r.kind} rehearsal={r} learner={learner} courseId={courseId} topics={topics} open={open} />
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby={historyId} className="flex flex-col gap-2">
        <h2 id={historyId} className="text-lg font-semibold">
          Your mock papers
        </h2>
        <Suspense fallback={<LoadingState label="Getting your papers ready…" />}>
          <MockHistory courseIds={ONLY.get(courseId) ?? []} />
        </Suspense>
      </section>
    </>
  );
}

/** A rehearsal: what it is, its size and time, the rules, and a way to start it (or to resume the paper open). */
function RehearsalCard({
  rehearsal,
  learner,
  courseId,
  topics,
  open,
}: {
  rehearsal: Rehearsal;
  learner: Learner;
  courseId: CourseId;
  topics: OutlineTopic[];
  open: MockState | null;
}) {
  const id = useId();
  const { kind, title, questions, description, written = false } = rehearsal;
  const [topicId, setTopicId] = useState(topics[0]?.id ?? '');
  const start = useStartMock(learner, courseId);

  let action: ReactNode;
  if (open?.started.kind === kind) {
    action = <ResumeLink mock={open} />;
  } else if (open) {
    action = <p className="text-sm text-muted">One paper at a time. Finish or hand in the paper that is open first: {mockKindTitle(open.started)}.</p>;
  } else {
    action = (
      <>
        {start.failed ? (
          <p role="alert" className="text-sm">
            The paper could not be set. Check your connection, then try again.
          </p>
        ) : null}
        <Button aria-busy={start.busy} disabled={start.busy} onClick={() => void start.run(kind, kind === 'topic' ? topicId : undefined, topics, written)}>
          Start<span className="sr-only"> {title.toLowerCase()}</span>
        </Button>
        {/* The live region stays in place for screen readers, but takes no room under Start until it speaks. */}
        <p role="status" className={start.busy ? 'text-sm text-muted' : 'sr-only'}>
          {start.busy ? 'Setting the paper…' : ''}
        </p>
      </>
    );
  }

  return (
    <li className="fl-card flex min-w-0 flex-col gap-2 p-4">
      <h2 className="text-lg font-semibold leading-snug break-words">
        {title}
      </h2>
      <p className="font-semibold">
        {written
          ? `${questions} multiple-choice questions, then ${WRITTEN_PAPER.answer} of ${WRITTEN_PAPER.questions} written questions · ${paperTimeText(WRITTEN_PAPER.minutes * 60_000)}`
          : `${questions} questions · ${paperTimeText(questions * CONFIG.mock.msPerQuestion)}`}
      </p>
      <p className="text-sm text-muted">{description}</p>
      <p className="text-sm">{written ? WRITTEN_RULES : RULES}</p>
      {kind === 'topic' && !open ? (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-topic`} className="text-sm font-semibold">
            Topic
          </label>
          <select
            id={`${id}-topic`}
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="min-h-11 w-full min-w-0 rounded-xl border border-control bg-surface px-3 py-2 text-base"
          >
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="mt-auto flex flex-col items-start gap-2 pt-1">{action}</div>
    </li>
  );
}

/** "Resume: N min left" to the open paper; once its time is up, the way to its result. */
function ResumeLink({ mock }: { mock: MockState }) {
  const now = useMockNow();
  const left = remainingMs(mock, now);
  if (left <= 0) return <ButtonLink href={routes.mockRun(mock.started.mockId)}>Time up: see the result</ButtonLink>;
  return <ButtonLink href={routes.mockRun(mock.started.mockId)}>Resume: {Math.ceil(left / 60_000)} min left</ButtonLink>;
}

/** A whole paper with written answers; the code that sets one, and the questions, load only here. */
async function setWrittenPaper(courseId: CourseId, liveTopics: LoadedTopic[], seed: string) {
  const [{ deskUnits }, { planWrittenMock }] = await Promise.all([import('@/desk'), import('@/learning/writtenMock')]);
  return planWrittenMock({ courseId, liveTopics, units: await deskUnits(courseId), seed });
}

/**
 * Sets a mock of `kind` on the paper from its live topics (only `topicId` for a topic test) and opens
 * it. The planning and mock code load only when a paper is started.
 */
function useStartMock(learner: Learner, courseId: CourseId) {
  const store = useStore();
  const refresh = useRefresh();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = async (kind: MockKind, topicId: string | undefined, topics: readonly OutlineTopic[], written: boolean) => {
    setBusy(true);
    setFailed(false);
    try {
      const [{ loadTopic }, { planMock }, { startMock }] = await Promise.all([
        import('@/learning/load'),
        import('@/learning/mock'),
        import('@/ui/store/mockActions'),
      ]);
      const ids = kind === 'topic' && topicId ? [topicId] : topics.map((t) => t.id);
      const liveTopics = await Promise.all(ids.map((tid) => loadTopic(tid)));
      const seed = crypto.randomUUID();
      const plan = written
        ? await setWrittenPaper(courseId, liveTopics, seed)
        : planMock({ kind, courseId, ...(kind === 'topic' && topicId ? { topicId } : {}), liveTopics, seed });
      const mockId = await startMock(store, learner, plan);
      await refresh();
      router.push(routes.mockRun(mockId));
    } catch (error) {
      console.error('Could not set the mock paper.', error);
      setFailed(true);
      setBusy(false);
    }
  };
  return { busy, failed, run };
}

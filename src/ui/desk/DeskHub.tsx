'use client';

import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';
import { paperNumber } from '@/content/exams';
import type { CourseId } from '@/content/types';
import { DESK_PAPERS } from '@/desk';
import { deskRecords, type DeskRecord } from '@/desk/desk';
import type { DeskUnit } from '@/desk/types';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { PaperChip } from '@/ui/components/PaperChip';
import { courseOfTopic, courseTitle, topicById } from '@/ui/outline';
import { routes } from '@/ui/routes';
import { usePageTitle } from '@/ui/shell/TopBar';
import { LoadingState } from '@/ui/store/StoreGate';
import { useSnapshot } from '@/ui/store/StoreProvider';
import { DeskNotLoaded } from './DeskNotLoaded';
import { newSeed, useDeskUnits } from './useDeskUnits';

const day = (at: number) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });

/** What to say about a question already written: the last marks, and when a second try will tell most. */
function standing(record: DeskRecord | undefined, now: number): string {
  if (!record) return 'Not tried yet';
  const last = `Last time ${record.last.earned} of ${record.last.outOf}`;
  if (record.retryAt === null) return `${last}. You remembered it after a week.`;
  return record.retryAt <= now ? `${last}. Ready for a second try.` : `${last}. Try it again from ${day(record.retryAt)}.`;
}

/** The question marked last, if any. */
function lastWritten(records: ReadonlyMap<string, DeskRecord>): string | undefined {
  let last: [string, number] | undefined;
  for (const [unitId, { last: { at } }] of records) if (!last || at >= last[1]) last = [unitId, at];
  return last?.[0];
}

const topicOfUnit = (unitId: string) => unitId.split('.')[0] ?? '';

/** The paper the desk opens on: the one written for last, else the learner's own when it has questions, else the first that has. */
function firstPaper(records: ReadonlyMap<string, DeskRecord>, own: CourseId | undefined): CourseId {
  const last = lastWritten(records);
  const written = last ? courseOfTopic(topicOfUnit(last))?.id : undefined;
  return DESK_PAPERS.find((p) => p === written) ?? DESK_PAPERS.find((p) => p === own) ?? (DESK_PAPERS[0] as CourseId);
}

/** The Answer Desk: how written practice works, and the questions ready for it, one paper at a time. */
export function DeskHub() {
  usePageTitle('Answer Desk', 'Written questions, marked step by step');
  const id = useId();
  const { learner, events } = useSnapshot();
  const records = useMemo(() => (learner ? deskRecords(events, learner.id) : new Map<string, DeskRecord>()), [learner, events]);
  const [chosen, setChosen] = useState<CourseId | null>(null);
  const paper = chosen ?? firstPaper(records, learner?.courseId);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold">Answer Desk</h1>
        <p className="mt-1 text-muted">
          Seventy of the hundred marks in an Intermediate or Final paper are for written answers. Practise them here with a pen, paper and your calculator.
        </p>
      </header>
      <Card title="How it works" tone="accent">
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Read the question and write the whole answer on paper, against the clock.</li>
          <li>Put your pen down and type a few key figures. You are shown the first one that went wrong, not only the last.</li>
          <li>Compare your answer with ours and tick the steps you earned.</li>
          <li>Come back after a week and write it again with new figures.</li>
        </ol>
        <p className="mt-3 text-sm text-muted">You mark your own answer with our guide. It is not the institute’s marking scheme.</p>
      </Card>
      <section aria-labelledby={`${id}-paper`} className="flex flex-col gap-2">
        <h2 id={`${id}-paper`} className="text-lg font-semibold">
          Paper
        </h2>
        <div role="radiogroup" aria-labelledby={`${id}-paper`} className="flex flex-wrap gap-2">
          {DESK_PAPERS.map((p) => (
            <PaperChip key={p} name={`${id}-papers`} checked={p === paper} onSelect={() => setChosen(p)}>
              Paper {paperNumber(p)} · {courseTitle(p)}
            </PaperChip>
          ))}
        </div>
      </section>
      <PaperQuestions key={paper} paperId={paper} records={records} />
      <p className="text-muted">More papers join the desk as their topics are written.</p>
    </div>
  );
}

/** A paper's questions by topic, each topic folded away except the one to go on with. */
function PaperQuestions({ paperId, records }: { paperId: CourseId; records: ReadonlyMap<string, DeskRecord> }) {
  const load = useDeskUnits(paperId);
  const router = useRouter();
  const [now] = useState(() => Date.now());

  if (load.status === 'loading') return <LoadingState label="Getting the questions ready…" />;
  if (load.status === 'error') return <DeskNotLoaded />;

  const topics = [...new Set(load.units.map((u) => u.topicId))].map((topicId) => [topicId, load.units.filter((u) => u.topicId === topicId)] as const);
  const last = topicOfUnit(lastWritten(records) ?? '');
  const goOn = topics.some(([topicId]) => topicId === last) ? last : topics[0]?.[0];
  return (
    <section aria-labelledby={`desk-${paperId}`} className="flex flex-col gap-3">
      <h2 id={`desk-${paperId}`} className="text-xl font-bold">
        Paper {paperNumber(paperId)}: {courseTitle(paperId)}
      </h2>
      {topics.map(([topicId, units]) => (
        <TopicQuestions
          key={topicId} title={topicById(topicId)?.title ?? topicId} units={units} records={records} now={now} open={topicId === goOn}
          onStart={(unit) => router.push(routes.deskRun(unit.id, newSeed()))}
        />
      ))}
    </section>
  );
}

interface TopicQuestionsProps {
  title: string;
  units: readonly DeskUnit[];
  records: ReadonlyMap<string, DeskRecord>;
  now: number;
  open: boolean;
  onStart: (unit: DeskUnit) => void;
}

function TopicQuestions({ title, units, records, now, open, onStart }: TopicQuestionsProps) {
  const tried = units.filter((u) => records.has(u.id)).length;
  return (
    <details open={open} className="fl-card min-w-0">
      <summary className="min-h-11 cursor-pointer p-4">
        <h3 className="inline text-lg font-semibold leading-snug">{title}</h3>{' '}
        <span className="text-sm whitespace-nowrap text-muted">
          {units.length} {units.length === 1 ? 'question' : 'questions'}
          {tried ? ` · ${tried} tried` : ''}
        </span>
      </summary>
      <ul className="flex flex-col gap-4 px-4 pb-4">
        {units.map((unit) => (
          <li key={unit.id} className="border-t border-divider pt-4">
            <h4 className="font-semibold">{unit.title}</h4>
            <p className="mt-1">{unit.asks}</p>
            <p className="mt-1 text-sm text-muted">
              {unit.marks} marks · about {Math.round(unit.minutes)} minutes · {standing(records.get(unit.id), now)}
            </p>
            <Button className="mt-3" onClick={() => onStart(unit)}>
              Start<span className="sr-only"> {unit.title}</span>
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}

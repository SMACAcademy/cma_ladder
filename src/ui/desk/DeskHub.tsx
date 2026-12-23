'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { paperNumber } from '@/content/exams';
import { deskRecords, type DeskRecord } from '@/desk/desk';
import type { DeskUnit } from '@/desk/types';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { courseTitle, topicById } from '@/ui/outline';
import { routes } from '@/ui/routes';
import { usePageTitle } from '@/ui/shell/TopBar';
import { LoadingState } from '@/ui/store/StoreGate';
import { useSnapshot } from '@/ui/store/StoreProvider';
import { newSeed, useDeskUnits } from './useDeskUnits';

const day = (at: number) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });

/** What to say about a question already written: the last marks, and when a second try will tell most. */
function standing(record: DeskRecord | undefined, now: number): string {
  if (!record) return 'Not tried yet';
  const last = `Last time ${record.last.earned} of ${record.last.outOf}`;
  if (record.retryAt === null) return `${last}. You remembered it after a week.`;
  return record.retryAt <= now ? `${last}. Ready for a second try.` : `${last}. Try it again from ${day(record.retryAt)}.`;
}

/** The Answer Desk: how written practice works, and the questions ready for it. */
export function DeskHub() {
  usePageTitle('Answer Desk', 'Written questions, marked step by step');
  const { learner, events } = useSnapshot();
  const load = useDeskUnits();
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const records = useMemo(() => (learner ? deskRecords(events, learner.id) : new Map<string, DeskRecord>()), [learner, events]);

  if (load.status === 'loading') return <LoadingState label="Getting the questions ready…" />;
  if (load.status === 'error') return <EmptyState title="The written questions could not be opened">Check your connection, then open this page again.</EmptyState>;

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
      {load.papers.map(({ paperId, units }) => (
        <section key={paperId} aria-labelledby={`desk-${paperId}`} className="flex flex-col gap-3">
          <h2 id={`desk-${paperId}`} className="text-xl font-bold">
            Paper {paperNumber(paperId)}: {courseTitle(paperId)}
          </h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            {units.map((unit) => (
              <li key={unit.id}>
                <UnitCard unit={unit} status={standing(records.get(unit.id), now)} onStart={() => router.push(routes.deskRun(unit.id, newSeed()))} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-muted">More papers join the desk as their topics are written.</p>
    </div>
  );
}

function UnitCard({ unit, status, onStart }: { unit: DeskUnit; status: string; onStart: () => void }) {
  return (
    <Card level={3} title={unit.title} eyebrow={topicById(unit.topicId)?.title} className="h-full">
      <p className="mt-1">{unit.asks}</p>
      <p className="mt-2 text-sm text-muted">
        {unit.marks} marks · about {Math.round(unit.minutes)} minutes · {status}
      </p>
      <Button className="mt-3" onClick={onStart}>
        Start<span className="sr-only"> {unit.title}</span>
      </Button>
    </Card>
  );
}

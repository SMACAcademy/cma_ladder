'use client';

import { useState } from 'react';
import { WRITTEN_PAPER } from '@/content/blueprint';
import { deskMarks } from '@/desk/desk';
import type { MockState } from '@/learning/mockState';
import { Button, ButtonLink } from '@/ui/components/Button';
import { EmptyState } from '@/ui/components/EmptyState';
import { useToast } from '@/ui/components/Toast';
import { Guide } from '@/ui/desk/Guide';
import { newSeed } from '@/ui/desk/useDeskUnits';
import { InlineText, RichTextView } from '@/ui/question/RichTextView';
import { routes } from '@/ui/routes';
import { LoadingState } from '@/ui/store/StoreGate';
import { useRefresh, useStore } from '@/ui/store/StoreProvider';
import { useRequiredLearner } from '@/ui/store/useRequiredLearner';
import { markText } from './resultFigures';
import { useWrittenSheets, type WrittenSheet } from './useWrittenSheets';
import { partName, WrittenPrompt, writtenNumber } from './WrittenQuestions';

/** The written answers of a handed-in paper: each question with our answer and a step guide the learner marks theirs by. */
export default function WrittenMarking({ mock }: { mock: MockState }) {
  const { sheets, retry } = useWrittenSheets(mock.started.written ?? []);
  const marked = Object.keys(mock.writtenMarks ?? {}).length;
  return (
    <section aria-labelledby="written-title" className="fl-card flex min-w-0 flex-col gap-3 p-4">
      <h2 id="written-title" className="text-lg font-semibold">
        Mark your written answers
      </h2>
      <p>
        Open each question you answered, compare your paper with ours, and tick the steps you have. The exam marks {WRITTEN_PAPER.answer} answers, so
        only {WRITTEN_PAPER.answer} count here.
      </p>
      <p role="status" className="font-semibold">
        {marked} of {WRITTEN_PAPER.answer} answers marked
      </p>
      {sheets.status === 'loading' ? <LoadingState label="Getting the answers ready…" /> : null}
      {sheets.status === 'error' ? (
        <EmptyState level={3} title="The written questions could not be opened" action={<Button onClick={retry}>Try again</Button>}>
          <p>Your paper is saved. Check your connection, then try again.</p>
        </EmptyState>
      ) : null}
      {sheets.status === 'ready' ? (
        <ul className="flex flex-col gap-2">
          {sheets.questions.map((parts, i) => (
            <li key={i} className="min-w-0">
              <Answer mock={mock} index={i} parts={parts} full={marked >= WRITTEN_PAPER.answer} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Answer({ mock, index, parts, full }: { mock: MockState; index: number; parts: WrittenSheet[] | null; full: boolean }) {
  const active = useRequiredLearner();
  const store = useStore();
  const refresh = useRefresh();
  const toast = useToast();
  const saved = mock.writtenMarks?.[index];
  const [open, setOpen] = useState(false);
  const [ticked, setTicked] = useState<ReadonlySet<number>[]>(() => (mock.started.written?.[index]?.parts ?? []).map((_, p) => new Set(saved?.ticked[p] ?? [])));
  const [saving, setSaving] = useState(false);
  const earned = parts ? parts.reduce((sum, part, p) => sum + deskMarks(part.sheet, ticked[p] ?? new Set()), 0) : 0;

  const save = async () => {
    if (!active || saving) return;
    setSaving(true);
    try {
      const { markWritten } = await import('@/ui/store/mockActions');
      await markWritten(store, active.learner, { mockId: mock.started.mockId, question: index, ticked: ticked.map((t) => [...t].sort((a, b) => a - b)), earned });
      await refresh();
      toast.show(`Question ${writtenNumber(index)}: ${markText(earned)} marks saved.`);
    } catch (error) {
      console.error('Could not save the marks of a written answer.', error);
      toast.show('Your marks could not be saved. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <details className="rounded-xl border border-divider" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2">
        <span className="min-w-0">
          <span className="font-semibold">Question {writtenNumber(index)}</span>
          {parts ? <span className="block text-sm text-muted">{parts.map((p) => p.unit.title).join(' · ')}</span> : null}
        </span>
        <span className="text-sm font-semibold tabular-nums">{saved ? `${markText(saved.earned)} of ${WRITTEN_PAPER.marks}` : 'Not marked'}</span>
      </summary>
      {open && parts ? (
        <div className="flex min-w-0 flex-col gap-5 border-t border-divider p-3">
          {parts.map((part, p) => {
            const name = partName(p + 1, parts.length);
            const lower = name.toLowerCase();
            return (
              <div key={part.unit.id} className="flex min-w-0 flex-col gap-4">
                <WrittenPrompt part={part} name={name} />
                <div>
                  <h4 className="font-semibold">Our answer to {lower}</h4>
                  <div className="mt-2 flex flex-col gap-4">
                    {part.sheet.answer.map((text, i) => (
                      <RichTextView key={i} value={text} tablesOf={`Answer to ${lower}, table ${i + 1}`} />
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold">Where marks are lost</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {part.sheet.watch.map((w) => (
                      <li key={w}>
                        <InlineText text={w} />
                      </li>
                    ))}
                  </ul>
                </div>
                <Guide
                  title={`Mark your answer to ${lower}`}
                  level={3}
                  sheet={part.sheet}
                  ticked={ticked[p] ?? new Set()}
                  setTicked={(next) => setTicked(ticked.map((t, i) => (i === p ? next : t)))}
                  locked={saving || (full && !saved)}
                  earned={deskMarks(part.sheet, ticked[p] ?? new Set())}
                  outOf={part.unit.marks}
                />
                <ButtonLink href={routes.deskRun(part.unit.id, newSeed())} variant="ghost" className="self-start">
                  Try {lower} again with new figures
                </ButtonLink>
              </div>
            );
          })}
          {full && !saved ? (
            <p className="text-muted">You have marked {WRITTEN_PAPER.answer} answers, all the exam counts. This one is for practice.</p>
          ) : (
            <Button block onClick={() => void save()} disabled={saving}>
              Save {markText(earned)} of {WRITTEN_PAPER.marks} marks for question {writtenNumber(index)}
            </Button>
          )}
        </div>
      ) : null}
      {open && !parts ? <p className="border-t border-divider p-3 text-muted">This question has changed since the paper was set, so it cannot be marked.</p> : null}
    </details>
  );
}

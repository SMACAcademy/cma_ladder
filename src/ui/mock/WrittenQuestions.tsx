'use client';

import { useEffect, useRef, useState } from 'react';
import { WRITTEN_PAPER } from '@/content/blueprint';
import type { WrittenQuestion } from '@/storage/types';
import { Button } from '@/ui/components/Button';
import { EmptyState } from '@/ui/components/EmptyState';
import { RichTextView } from '@/ui/question/RichTextView';
import { LoadingState } from '@/ui/store/StoreGate';
import { useWrittenSheets, type WrittenSheet } from './useWrittenSheets';

/** Question 1 of the exam is the multiple-choice questions, so the written ones are numbered from 2. */
export const writtenNumber = (index: number): number => index + 2;

/** One half as it is asked: "Part 1" with its marks (many questions have an (a) and (b) of their own), the question and what to assume. */
export function WrittenPrompt({ part, no }: { part: WrittenSheet; no: number }) {
  return (
    <section aria-label={`Part ${no}`} className="flex flex-col gap-2">
      <h3 className="font-semibold">
        Part {no}: {part.unit.title} <span className="font-normal text-muted">· {part.unit.marks} marks</span>
      </h3>
      <RichTextView value={part.sheet.prompt} tablesOf={`Part ${no}`} />
      {part.sheet.conventions.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          {part.sheet.conventions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** The written half of a paper while its clock runs: the questions only, one at a time, to be answered on paper. */
export default function WrittenQuestions({ written }: { written: readonly WrittenQuestion[] }) {
  const { sheets, retry } = useWrittenSheets(written);
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const ready = sheets.status === 'ready';
  useEffect(() => {
    if (ready) heading.current?.focus();
  }, [index, ready]);

  if (sheets.status === 'loading') return <LoadingState label="Getting the written questions ready…" />;
  if (sheets.status === 'error') {
    return (
      <EmptyState title="The written questions could not be opened" action={<Button onClick={retry}>Try again</Button>}>
        <p>The clock is still running. Check your connection, then try again.</p>
      </EmptyState>
    );
  }
  const total = sheets.questions.length;
  const parts = sheets.questions[index];
  return (
    <>
      <p className="rounded-xl border-l-4 border-accent bg-surface-2 px-3 py-2">
        Answer any {WRITTEN_PAPER.answer} of these {total} questions on paper, with your working notes. Number each answer as it is here. You mark them
        yourself after you submit.
      </p>
      <nav aria-label="Written questions">
        <ul className="flex flex-wrap gap-2">
          {sheets.questions.map((_, i) => (
            <li key={i}>
              <Button variant={i === index ? 'primary' : 'secondary'} className="px-3" aria-current={i === index ? 'true' : undefined} onClick={() => setIndex(i)}>
                <span className="sr-only">Question </span>
                {writtenNumber(i)}
              </Button>
            </li>
          ))}
        </ul>
      </nav>
      <section aria-labelledby="written-question" className="fl-card flex min-w-0 flex-col gap-5 p-4">
        <h2 ref={heading} id="written-question" tabIndex={-1} className="text-lg font-semibold focus:outline-none">
          Question {writtenNumber(index)} · {WRITTEN_PAPER.marks} marks
        </h2>
        {parts ? (
          parts.map((part, i) => <WrittenPrompt key={part.unit.id} part={part} no={i + 1} />)
        ) : (
          <p className="text-muted">This question has changed since the paper was set. Choose another.</p>
        )}
      </section>
      <div className="flex items-center justify-between gap-2">
        <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Previous
        </Button>
        <Button variant="secondary" disabled={index === total - 1} onClick={() => setIndex(index + 1)}>
          Next
        </Button>
      </div>
    </>
  );
}

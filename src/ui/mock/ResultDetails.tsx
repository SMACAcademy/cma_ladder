'use client';

import type { CourseId, Question } from '@/content/types';
import type { MockResult, MockState } from '@/learning/mockState';
import { ButtonLink } from '@/ui/components/Button';
import { topicById } from '@/ui/outline';
import { routes } from '@/ui/routes';
import { MarkedScript } from './MarkedScript';
import { chapterMarks, chapterOf, markText, paceMs, partMarks, weakestChapters, type Marks } from './resultFigures';
import { TimeReport } from './TimeReport';

const parts = (m: Marks) => `${m.right} right, ${m.wrong} wrong, ${m.skipped} skipped`;

function ChapterList({ courseId, chapters }: { courseId: CourseId; chapters: (Marks & { chapterId: string })[] }) {
  return (
    <ul className="flex flex-col divide-y divide-divider">
      {chapters.map((c) => (
        <li key={c.chapterId} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
          <span className="min-w-0">{chapterOf(courseId, c.chapterId)?.title ?? 'Other questions'}</span>
          <span className="tabular-nums">
            <span className="font-semibold">
              {markText(c.earned)} of {c.outOf}
            </span>{' '}
            <span className="text-sm text-muted">({parts(c)})</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The marks of each chapter, under its section where the paper has more than one. */
function MarksByChapter({ courseId, result, choiceOnly }: { courseId: CourseId; result: MockResult; /** True when the paper also has written answers, which are not counted here. */ choiceOnly: boolean }) {
  const byPart = partMarks(courseId, result);
  return (
    <section id="marks" aria-labelledby="marks-title" className="fl-card flex scroll-mt-4 flex-col gap-3 p-4">
      <h2 id="marks-title" className="text-lg font-semibold">
        {byPart ? 'Marks by section and module' : 'Marks by module'}
      </h2>
      {choiceOnly ? <p className="text-sm text-muted">Of the multiple-choice questions.</p> : null}
      {byPart ? (
        byPart.map(({ part, marks, chapters }) => (
          <div key={part} className="flex flex-col gap-1">
            <h3 className="font-semibold">
              Section {part}
              {marks ? (
                <span className="font-normal">
                  : {markText(marks.earned)} of {marks.outOf} <span className="text-sm text-muted">({parts(marks)})</span>
                </span>
              ) : null}
            </h3>
            {marks ? <ChapterList courseId={courseId} chapters={chapters} /> : <p className="text-sm text-muted">No questions from this section in this paper.</p>}
          </div>
        ))
      ) : (
        <ChapterList courseId={courseId} chapters={chapterMarks(result)} />
      )}
    </section>
  );
}

/** The weakest chapters, each with a way to practise its weakest topic. */
function WhatToPractise({ courseId, result }: { courseId: CourseId; result: MockResult }) {
  const weakest = weakestChapters(result);
  const marks = new Map(chapterMarks(result).map((c) => [c.chapterId, c]));
  return (
    <section id="practise" aria-labelledby="practise-title" className="fl-card flex scroll-mt-4 flex-col gap-3 p-4">
      <h2 id="practise-title" className="text-lg font-semibold">
        What to practise
      </h2>
      {weakest.length === 0 ? (
        <p>Every module earned full marks: nothing to put right from this paper.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {weakest.map(({ chapterId, topicId }) => {
            const chapter = marks.get(chapterId);
            const topic = topicById(topicId)?.title ?? topicId;
            return (
              <li key={chapterId} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0">
                  <span className="font-semibold">{chapterOf(courseId, chapterId)?.title ?? 'Other questions'}</span>
                  {chapter ? (
                    <span className="tabular-nums">
                      : {markText(chapter.earned)} of {chapter.outOf}
                    </span>
                  ) : null}
                  <span className="block text-sm text-muted">Weakest topic: {topic}</span>
                </span>
                <ButtonLink href={routes.practicePlay('topic', topicId)} variant="soft" aria-label={`Practise this: ${topic}`}>
                  Practise this
                </ButtonLink>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/**
 * The detail of a mock result, loaded apart from the page: marks by part and chapter, what to
 * practise, the time report and the marked script.
 */
export default function ResultDetails({
  mock,
  result,
  byId,
  changed,
}: {
  mock: MockState;
  result: MockResult;
  byId: ReadonlyMap<string, Question>;
  changed: ReadonlySet<string>;
}) {
  const { courseId, questionIds } = mock.started;
  return (
    <>
      <nav aria-label="On this page" className="text-sm">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {[
            ['#marks', 'Marks'],
            ['#practise', 'What to practise'],
            ['#time', 'Time'],
            ['#script', 'Marked script'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <MarksByChapter courseId={courseId} result={result} choiceOnly={mock.started.written !== undefined} />
      <WhatToPractise courseId={courseId} result={result} />
      <TimeReport courseId={courseId} result={result} pace={paceMs(mock.started) / 1000} />
      <MarkedScript questionIds={questionIds} result={result} byId={byId} changed={changed} />
    </>
  );
}

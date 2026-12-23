import type { DeskSheet } from '@/desk/types';
import { Card } from '@/ui/components/Card';
import { InlineText } from '@/ui/question/RichTextView';

/** The step guide the learner marks their own paper by. `locked` once the marks are saved. */
export function Guide({
  title = 'Mark your own answer',
  level = 2,
  sheet,
  ticked,
  setTicked,
  locked,
  earned,
  outOf,
}: {
  title?: string;
  level?: 2 | 3;
  sheet: DeskSheet;
  ticked: ReadonlySet<number>;
  setTicked: (next: ReadonlySet<number>) => void;
  locked: boolean;
  earned: number;
  outOf: number;
}) {
  return (
    <Card title={title} level={level}>
      <p className="mt-1 text-muted">
        Tick a step only if it is on your paper. If one early slip carried through, still tick the later steps you worked correctly from it.
      </p>
      <ul className="mt-3 flex flex-col gap-1">
        {sheet.guide.map((step, i) => (
          <li key={i}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control px-2 py-2 hover:bg-surface-2">
              <input
                type="checkbox"
                checked={ticked.has(i)}
                disabled={locked}
                onChange={() => {
                  const next = new Set(ticked);
                  if (!next.delete(i)) next.add(i);
                  setTicked(next);
                }}
                className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1">
                <InlineText text={step.text} />
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums">{step.marks === 0.5 ? '½' : step.marks}</span>
            </label>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-3 text-lg font-bold">
        {earned} of {outOf} marks
      </p>
      <p className="text-sm text-muted">This is our guide, to help you judge your work. It is not the institute’s marking scheme.</p>
    </Card>
  );
}

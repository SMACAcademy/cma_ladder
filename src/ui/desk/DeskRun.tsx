'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { checkFigures, deskMarks, deskSheet, RETRY_DAYS, type FigureCheck, type FigureVerdict } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { parseNumber } from '@/play/parse';
import { reportMistakeUrl } from '@/ui/about';
import { Button, buttonClass } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { useToast } from '@/ui/components/Toast';
import { InlineText, RichTextView } from '@/ui/question/RichTextView';
import { routes } from '@/ui/routes';
import { usePageTitle } from '@/ui/shell/TopBar';
import { LoadingState } from '@/ui/store/StoreGate';
import { useLearner, useStore } from '@/ui/store/StoreProvider';
import { DeskNotLoaded } from './DeskNotLoaded';
import { newSeed, useDeskUnit } from './useDeskUnits';

export function DeskRun({ unitId, seed }: { unitId: string; seed: number }) {
  const load = useDeskUnit(unitId);
  const learner = useLearner();
  if (load.status === 'loading') return <LoadingState label="Getting the question ready…" />;
  if (load.status === 'error') return <DeskNotLoaded />;
  const { unit } = load;
  if (!unit || !learner) {
    return (
      <EmptyState title={learner ? 'This question could not be opened' : 'Choose a learner first'}>
        <Link href={learner ? routes.desk : routes.learners} className="font-medium text-accent underline underline-offset-4">
          {learner ? 'See the written questions' : 'Go to learners'}
        </Link>
      </EmptyState>
    );
  }
  return <Desk unit={unit} seed={seed} />;
}

type Phase = 'ready' | 'writing' | 'figures' | 'marking' | 'done';

const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, '0')}`;

function Desk({ unit, seed }: { unit: DeskUnit; seed: number }) {
  usePageTitle('Answer Desk', unit.title);
  const learner = useLearner();
  const store = useStore();
  const toast = useToast();
  const router = useRouter();
  const sheet = useMemo(() => deskSheet(unit, seed), [unit, seed]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [startedAt, setStartedAt] = useState(0);
  const [spent, setSpent] = useState(0);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [check, setCheck] = useState<FigureCheck | null>(null);
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Each stage begins at its heading, for the eye and for a screen reader.
  useEffect(() => {
    if (phase !== 'ready') heading.current?.focus();
  }, [phase]);

  const penDown = () => {
    setSpent(Date.now() - startedAt);
    setPhase(sheet.checkpoints.length > 0 ? 'figures' : 'marking');
  };

  const compare = () => {
    setCheck(checkFigures(sheet.checkpoints, Object.fromEntries(sheet.checkpoints.map((c) => [c.id, parseNumber(typed[c.id] ?? '')]))));
  };

  const earned = deskMarks(sheet, ticked);

  const save = async () => {
    if (!learner || saving) return;
    setSaving(true);
    const at = Date.now();
    const common = { learnerId: learner.id, courseId: unit.paperId, at };
    try {
      await store.appendEvents([
        { ...common, type: 'desk_marked', payload: { unitId: unit.id, version: unit.version, seed, earned, outOf: unit.marks, ms: spent, firstWrong: check?.firstWrong?.id ?? null } },
        { ...common, type: 'xp', payload: { amount: 20, reason: 'answer' } },
      ]);
      setPhase('done');
    } catch (error) {
      console.error(error);
      toast.show('Your marks could not be saved. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="text-sm text-muted">
          <Link href={routes.desk} className="underline underline-offset-4">
            Answer Desk
          </Link>{' '}
          · {unit.marks} marks · about {Math.round(unit.minutes)} minutes
        </p>
        <h1 className="mt-1 text-2xl font-bold">{unit.title}</h1>
        <p className="mt-1">{unit.asks}</p>
      </header>

      {phase === 'ready' ? (
        <Card title="Before you start" tone="accent">
          <p className="mt-2">Take a sheet of paper, a pen and your calculator. The clock starts when the question opens. Write the full answer, with its working notes, as you would in the hall.</p>
          <Button
            block
            className="mt-4"
            onClick={() => {
              setStartedAt(Date.now());
              setPhase('writing');
            }}
          >
            Open the question
          </Button>
        </Card>
      ) : (
        <Card>
          <h2 ref={phase === 'writing' ? heading : undefined} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
            The question
          </h2>
          <RichTextView value={sheet.prompt} className="mt-2" tablesOf="Question" />
          {sheet.conventions.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
              {sheet.conventions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : null}
        </Card>
      )}

      {phase === 'writing' ? <Writing startedAt={startedAt} minutes={unit.minutes} onDone={penDown} /> : null}

      {phase === 'figures' ? (
        <Card>
          <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
            Type your key figures
          </h2>
          <p className="mt-1 text-muted">
            You wrote for {clock(spent)}. Copy these from your paper; leave out any you did not reach.
          </p>
          <Figures sheet={sheet} typed={typed} setTyped={setTyped} check={check} />
          <div className="mt-4 flex flex-wrap gap-2">
            {check ? null : <Button onClick={compare}>Check my figures</Button>}
            <Button variant={check ? 'primary' : 'secondary'} onClick={() => setPhase('marking')}>
              {check ? 'See the full answer' : 'Skip to the answer'}
            </Button>
          </div>
        </Card>
      ) : null}

      {phase === 'marking' || phase === 'done' ? (
        <>
          <Card>
            <h2 ref={phase === 'marking' ? heading : undefined} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
              Our answer
            </h2>
            <div className="mt-2 flex flex-col gap-5">
              {sheet.answer.map((part, i) => (
                <RichTextView key={i} value={part} tablesOf={`Answer, part ${i + 1}`} />
              ))}
            </div>
          </Card>
          <Card title="Where marks are lost">
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {sheet.watch.map((w) => (
                <li key={w}>
                  <InlineText text={w} />
                </li>
              ))}
            </ul>
          </Card>
          <Guide sheet={sheet} ticked={ticked} setTicked={setTicked} locked={phase === 'done'} earned={earned} outOf={unit.marks} />
          {phase === 'marking' ? (
            <Button block onClick={() => void save()} disabled={saving}>
              Save {earned} of {unit.marks} marks
            </Button>
          ) : (
            <Card tone="accent">
              <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
                Saved: {earned} of {unit.marks}
              </h2>
              <p className="mt-1">
                {earned >= 0.6 * unit.marks
                  ? `Good work. Write it again after ${RETRY_DAYS} days to see what stays with you.`
                  : 'Read the steps you missed once more, then try it with new figures while it is fresh.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => router.push(routes.deskRun(unit.id, newSeed()))}>New figures</Button>
                <Link href={routes.desk} className={buttonClass('secondary')}>
                  All written questions
                </Link>
                <Link href={routes.topic(unit.topicId)} className={buttonClass('secondary')}>
                  Back to the topic
                </Link>
              </div>
            </Card>
          )}
          <a
            href={reportMistakeUrl({ id: `desk:${unit.id}:${unit.version}:${seed}`, topicId: unit.topicId })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center self-start text-sm text-accent underline underline-offset-4"
          >
            Report a mistake<span className="sr-only"> in this question (opens in a new tab)</span>
          </a>
        </>
      ) : null}
    </div>
  );
}

/** The running clock. It keeps to the start time, so a sleeping tab does not lose minutes, and never cuts the learner off. */
function Writing({ startedAt, minutes, onDone }: { startedAt: number; minutes: number; onDone: () => void }) {
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const ms = Math.max(0, now - startedAt);
  const over = ms > minutes * 60_000;
  return (
    <div className="fl-card sticky bottom-20 z-10 flex flex-wrap items-center justify-between gap-3 p-4 lg:bottom-4">
      <p>
        <span role="timer" className="text-xl font-bold tabular-nums">
          {clock(ms)}
        </span>{' '}
        <span className="text-muted">of {clock(minutes * 60_000)}</span>
        {over ? <span role="status" className="block text-sm">Time is up in the exam. Finish the line you are on.</span> : null}
      </p>
      <Button onClick={onDone}>Pens down</Button>
    </div>
  );
}

const VERDICT: Record<FigureVerdict, { words: string; tone: string }> = {
  right: { words: 'Right', tone: 'text-correct' },
  follows: { words: 'Right method, from your own earlier figure', tone: 'text-correct' },
  wrong: { words: 'Not right', tone: 'text-wrong' },
  blank: { words: 'Not given', tone: 'text-muted' },
};

function Figures({
  sheet,
  typed,
  setTyped,
  check,
}: {
  sheet: DeskSheet;
  typed: Record<string, string>;
  setTyped: (next: Record<string, string>) => void;
  check: FigureCheck | null;
}) {
  const id = useId();
  const suffix = { rupees: ' (₹)', units: ' (units)', percent: ' (%)', plain: '' };
  return (
    <>
      <ol className="mt-3 flex flex-col gap-3">
        {sheet.checkpoints.map((c, i) => {
          const verdict = check?.verdicts[c.id];
          return (
            <li key={c.id} className="flex flex-col gap-1">
              <label htmlFor={`${id}-${c.id}`} className="font-medium">
                {i + 1}. {c.label}
                {suffix[c.unit]}
              </label>
              <input
                id={`${id}-${c.id}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={typed[c.id] ?? ''}
                readOnly={check !== null}
                onChange={(e) => setTyped({ ...typed, [c.id]: e.target.value })}
                aria-describedby={verdict ? `${id}-${c.id}-verdict` : undefined}
                className="min-h-11 w-full max-w-xs rounded-control border border-control bg-surface px-3 py-2 text-base tabular-nums"
              />
              {verdict ? (
                <p id={`${id}-${c.id}-verdict`} className={`text-sm font-semibold ${VERDICT[verdict].tone}`}>
                  {VERDICT[verdict].words}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div role="status">
        {check ? (
          <p className="mt-4 rounded-control bg-surface-2 px-3 py-2">
            {check.firstWrong ? (
              <>
                <strong>Start here: {check.firstWrong.label}.</strong> {check.firstWrong.look}
              </>
            ) : Object.values(check.verdicts).includes('right') ? (
              'No figure you typed is wrong. Now compare your layout and notes.'
            ) : (
              'No figures to compare. Read the answer slowly, then try again with new figures.'
            )}
          </p>
        ) : null}
      </div>
    </>
  );
}

function Guide({
  sheet,
  ticked,
  setTicked,
  locked,
  earned,
  outOf,
}: {
  sheet: DeskSheet;
  ticked: ReadonlySet<number>;
  setTicked: (next: ReadonlySet<number>) => void;
  locked: boolean;
  earned: number;
  outOf: number;
}) {
  return (
    <Card title="Mark your own answer">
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

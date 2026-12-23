'use client';

import { useId, useState } from 'react';
import { LEVELS } from '@/content/exams';
import { bothGroupsResult, groupResult, type GroupResult, type PaperMark } from '@/content/passRules';
import { Card } from '@/ui/components/Card';
import { ChoiceGroup } from '@/ui/components/ChoiceGroup';

type Mode = 'foundation' | 'group' | 'both';
type Kind = PaperMark['kind'];
interface Row {
  kind: Kind;
  marks: string;
}

const EMPTY: Row = { kind: 'sat', marks: '' };
const blank = (n: number): Row[] => Array.from({ length: n }, () => EMPTY);
const ROWS: Record<Mode, number> = { foundation: 4, group: 4, both: 8 };

/** The mark a row stands for, or null while it is empty or not a mark. */
function readRow(row: Row): PaperMark | null {
  if (row.kind === 'exempt') return { kind: 'exempt' };
  if (!/^\d{1,3}$/.test(row.marks.trim())) return null;
  const marks = Number(row.marks);
  if (marks > 100 || (row.kind === 'carried' && marks < 60)) return null;
  return { kind: row.kind, marks };
}

const OUTCOME = {
  passed: 'Passed',
  'carry-forward': 'Not sat again: these marks carry forward',
  exempted: 'Not sat again: counts as 50',
  'sit-again': 'Sit again',
} as const;

/** Enter marks, see the result by the institute's rules, and what happens to each paper after a miss. */
export function PassCalculator() {
  const id = useId();
  const [mode, setMode] = useState<Mode>('foundation');
  const [rows, setRows] = useState<Row[]>(() => blank(8));
  const shown = rows.slice(0, ROWS[mode]);
  const marks = shown.map(readRow);
  const complete = marks.every((m) => m !== null) ? (marks as PaperMark[]) : null;
  const set = (i: number, next: Partial<Row>) => setRows((all) => all.map((r, at) => (at === i ? { ...r, ...next } : r)));
  const label = (i: number) => (mode === 'both' ? `${i < 4 ? 'First group' : 'Second group'}, paper ${(i % 4) + 1}` : `Paper ${i + 1}`);

  return (
    <Card title="Did I pass? Work it out">
      <p className="mt-1 text-muted">Try real marks or a target. Nothing is saved or sent.</p>
      <div className="mt-3 flex flex-col gap-4">
        <ChoiceGroup<Mode>
          legend="What did you sit?"
          options={[
            { value: 'foundation', label: LEVELS[0]?.title ?? 'Foundation' },
            { value: 'group', label: 'One group' },
            { value: 'both', label: 'Both groups' },
          ]}
          value={mode}
          columns={3}
          onChange={(next) => {
            setMode(next);
            setRows(blank(8));
          }}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((row, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <label htmlFor={`${id}-m${i}`} className="text-sm font-semibold">
                  {label(i)}: marks out of 100
                </label>
                <input
                  id={`${id}-m${i}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={3}
                  value={row.kind === 'exempt' ? '' : row.marks}
                  disabled={row.kind === 'exempt'}
                  aria-invalid={row.marks !== '' && marks[i] === null}
                  onChange={(e) => set(i, { marks: e.target.value })}
                  className="min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-base disabled:opacity-50"
                />
              </div>
              {mode === 'foundation' ? null : (
                <select
                  aria-label={`${label(i)}: how it counts`}
                  value={row.kind}
                  onChange={(e) => set(i, { kind: e.target.value as Kind })}
                  className="min-h-11 rounded-control border border-control bg-surface px-2 py-2 text-base"
                >
                  <option value="sat">Sat now</option>
                  <option value="exempt">Exempt</option>
                  <option value="carried">Carried</option>
                </select>
              )}
            </div>
          ))}
        </div>
        <div role="status" className="rounded-control bg-surface-2 px-3 py-3">
          {complete ? <Verdict mode={mode} papers={complete} label={label} /> : <p className="text-muted">Enter a whole number from 0 to 100 for each paper. A carried mark is 60 or more.</p>}
        </div>
        <p className="text-sm text-muted">
          An exemption or carried mark lasts for the next three terms, and is lost if you sit that paper again. A paper you are absent from counts as not
          passed.
        </p>
      </div>
    </Card>
  );
}

function Verdict({ mode, papers, label }: { mode: Mode; papers: PaperMark[]; label: (i: number) => string }) {
  if (mode === 'both') {
    const result = bothGroupsResult(papers.slice(0, 4), papers.slice(4));
    return (
      <>
        <p className="text-lg font-bold">{result.passed ? 'Passed the level' : result.groups.some((g) => g.passed) ? 'Passed one group' : 'Not passed this time'}</p>
        <p>
          {result.total} of the {result.needed} needed over both groups
          {result.onJointTotal ? '. Passed on the joint total, though one group alone fell short of 200.' : '.'}
        </p>
        {result.passed ? null : (
          <>
            <Papers result={result.groups[0]} label={label} from={0} />
            <Papers result={result.groups[1]} label={label} from={4} />
          </>
        )}
      </>
    );
  }
  const result = groupResult(papers, mode !== 'foundation');
  const short = result.needed - result.total;
  return (
    <>
      <p className="text-lg font-bold">{result.passed ? 'Passed' : 'Not passed this time'}</p>
      <p>
        {result.total} of the {result.needed} needed.
        {result.below.length > 0 ? ` Below 40: ${result.below.map(label).join(', ')}.` : ''}
        {short > 0 ? ` ${short} more in all.` : ''}
      </p>
      {result.passed ? null : mode === 'foundation' ? <p>All four papers are sat again. Foundation has no exemptions.</p> : <Papers result={result} label={label} from={0} />}
    </>
  );
}

function Papers({ result, label, from }: { result: GroupResult; label: (i: number) => string; from: number }) {
  return (
    <ul className="mt-2 list-disc pl-5">
      {result.papers.map((outcome, i) => (
        <li key={i}>
          {label(from + i)}: {OUTCOME[outcome]}
        </li>
      ))}
    </ul>
  );
}

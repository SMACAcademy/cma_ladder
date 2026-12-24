import { Fragment } from 'react';
import type { RichText, Table } from '@/content/types';
import { boldRuns, keepRupees } from './inline';

/** One line of learner text: `**bold**` only, rendered as React text (never as HTML). */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {boldRuns(text).map((run, i) =>
        run.bold ? (
          <strong key={i} className="font-semibold">
            {keepRupees(run.text)}
          </strong>
        ) : (
          <Fragment key={i}>{keepRupees(run.text)}</Fragment>
        ),
      )}
    </>
  );
}

/** Lines of text in runs: those that begin with "- " are points of a list. */
export function textRuns(text: string): { list: boolean; lines: string[] }[] {
  const runs: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split('\n')) {
    const list = raw.startsWith('- ');
    const line = list ? raw.slice(2) : raw;
    const last = runs.at(-1);
    if (last?.list === list) last.lines.push(line);
    else runs.push({ list, lines: [line] });
  }
  return runs;
}

/** Text with `**bold**`, line breaks, and lists of the lines that begin with "- ". */
export function LinesText({ text, className = '' }: { text: string; className?: string }) {
  const runs = textRuns(text);
  if (!runs.some((r) => r.list)) return <LineBreaks lines={text.split('\n')} className={className} />;
  return (
    <div className={className}>
      {runs.map((run, i) =>
        run.list ? (
          <ul key={i} className="list-disc space-y-0.5 pl-5">
            {run.lines.map((line, k) => (
              <li key={k}>
                <InlineText text={line} />
              </li>
            ))}
          </ul>
        ) : (
          <LineBreaks key={i} lines={run.lines} />
        ),
      )}
    </div>
  );
}

function LineBreaks({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <p className={className}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? <br /> : null}
          <InlineText text={line} />
        </Fragment>
      ))}
    </p>
  );
}

/** A real table; wide tables scroll sideways inside their own box, never the page. */
export function TableView({ table, label }: { table: Table; label?: string }) {
  return (
    <div
      className="relative max-w-full overflow-x-auto rounded-xl border border-divider"
      role="region"
      aria-label={label ?? table.caption ?? 'Table'}
      tabIndex={0}
    >
      <table className="w-full border-collapse text-sm [overflow-wrap:normal]">
        {table.caption ? <caption className="px-3 pt-2 text-left font-semibold">{table.caption}</caption> : null}
        <thead>
          <tr className="bg-surface-2">
            {table.head.map((cell, i) => (
              <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 text-left font-semibold">
                <InlineText text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-t border-divider">
              {row.map((cell, c) => (
                <td key={c} className={`px-3 py-2 align-top ${cell.length <= 16 ? 'whitespace-nowrap' : ''}`}>
                  <InlineText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A question prompt or other rich text: paragraphs, then its tables. `tablesOf` names its tables
 * apart from those of other prompts on the same page ("Question 3: table").
 */
export function RichTextView({ value, className = '', tablesOf }: { value: RichText; className?: string; tablesOf?: string }) {
  return (
    <div className={`flex min-w-0 flex-col gap-3 ${className}`}>
      <LinesText text={value.text} />
      {value.tables?.map((t, i) => (
        <TableView
          key={i}
          table={t}
          {...(tablesOf ? { label: `${tablesOf}: ${t.caption ?? (value.tables && value.tables.length > 1 ? `table ${i + 1}` : 'table')}` } : {})}
        />
      ))}
    </div>
  );
}

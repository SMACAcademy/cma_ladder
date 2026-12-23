'use client';

import { useState } from 'react';
import { daysBetween, EXAM_TERMS, sittingDeadlines, sittingLabel, type ExamSitting } from '@/content/exams';
import { calendarFile, deadlinesFor } from '@/content/journey';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { ChoiceGroup } from '@/ui/components/ChoiceGroup';
import { useHydrated } from '@/ui/components/useMediaQuery';

const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The learner's own calendar day, 'YYYY-MM-DD'. */
function localDay(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

function left(date: string, today: string): string {
  const days = daysBetween(today, date);
  if (days < 0) return 'Passed';
  if (days === 0) return 'Today';
  return days === 1 ? '1 day left' : `${days} days left`;
}

/** The two dates of a term that a student must not miss, with the days left and a calendar file. */
export function TermDates() {
  const [term, setTerm] = useState<ExamSitting>(EXAM_TERMS[0] ?? '2027-06');
  // The static page cannot know today's date, so the days left appear once the page is live.
  const today = useHydrated() ? localDay() : null;
  const { register, apply } = sittingDeadlines(term);
  const ahead = today ? deadlinesFor(term, today) : [];

  const save = () => {
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const url = URL.createObjectURL(new Blob([calendarFile(ahead, stamp)], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `cma-${term}-dates.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Card title="Dates you cannot miss" tone="accent">
      <div className="mt-2 flex flex-col gap-3">
        <ChoiceGroup<ExamSitting>
          legend="Exam term"
          options={EXAM_TERMS.slice(0, 3).map((t) => ({ value: t, label: sittingLabel(t) }))}
          value={term}
          columns={3}
          onChange={(next) => setTerm(next)}
        />
        <dl className="flex flex-col gap-2">
          {[
            { label: 'Register for the course by', date: register },
            { label: 'Send the exam form by (no late fee)', date: apply },
          ].map((row) => (
            <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <dt>{row.label}</dt>
              <dd className="font-semibold">
                {longDate(row.date)}
                {today ? <span className="ml-2 font-normal text-muted">{left(row.date, today)}</span> : null}
              </dd>
            </div>
          ))}
        </dl>
        {ahead.length > 0 ? (
          <Button variant="secondary" onClick={save}>
            Add to my calendar
          </Button>
        ) : null}
        <p className="text-sm text-muted">
          The calendar file reminds you 14 and 3 days before. These are the prospectus dates; the notice for each term has the final word.
        </p>
      </div>
    </Card>
  );
}

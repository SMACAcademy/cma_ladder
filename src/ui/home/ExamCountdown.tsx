'use client';

import Link from 'next/link';
import { daysBetween, sittingCountdown, sittingLabel, type ExamSitting } from '@/content/exams';
import { deadlinesFor } from '@/content/journey';
import type { Learner } from '@/storage';
import { Icon } from '@/ui/components/Icon';
import { useLocalDay } from '@/ui/practice/daily/useDailyState';
import { routes } from '@/ui/routes';

/** What the countdown says: a sentence, then (when there is something to choose) words that link to Settings. */
export interface CountdownCopy {
  text: string;
  settingsLink: string | null;
}

/** The countdown's words for the learner's sitting on `today` ('YYYY-MM-DD', the local day). */
export function countdownCopy(sitting: ExamSitting | undefined, today: string): CountdownCopy {
  if (!sitting) return { text: '', settingsLink: 'Set your exam term' };
  const countdown = sittingCountdown(sitting, today);
  const label = sittingLabel(sitting);
  switch (countdown.kind) {
    case 'days':
      return { text: countdown.days === 1 ? '1 day to your exam' : `${countdown.days} days to your exam`, settingsLink: null };
    case 'now':
      return { text: 'Your exams are under way. Good luck.', settingsLink: null };
    case 'tba':
      return { text: `${label}: dates to be announced`, settingsLink: null };
    case 'over':
      return { text: `${label} is over.`, settingsLink: 'Choose your next term.' };
  }
}

/** The next official date of the term still to come: "Register by 31 January (39 days)"; null once both have passed. */
export function nextDeadline(sitting: ExamSitting | undefined, today: string): string | null {
  const next = sitting ? deadlinesFor(sitting, today)[0] : undefined;
  if (!next) return null;
  const [, month = '', day = ''] = next.date.split('-');
  const days = daysBetween(today, next.date);
  const when = `${Number(day)} ${{ '01': 'January', '04': 'April', '07': 'July', '10': 'October' }[month] ?? month}`;
  const left = days === 0 ? 'today' : days === 1 ? '1 day' : `${days} days`;
  return `${month === '01' || month === '07' ? 'Register' : 'Send the exam form'} by ${when} (${left})`;
}

/** How far off the learner's exam term is, or a link to choose one in Settings, and the next official date. */
export function ExamCountdown({ learner }: { learner: Learner }) {
  const today = useLocalDay();
  const { text, settingsLink } = countdownCopy(learner.examSitting, today);
  const deadline = nextDeadline(learner.examSitting, today);
  const link = settingsLink ? (
    <Link href={routes.settings} className="font-semibold text-accent underline underline-offset-4">
      {settingsLink}
    </Link>
  ) : null;
  return (
    <p className="inline-flex items-center gap-2 text-sm font-medium">
      <span aria-hidden="true" className="text-accent">
        <Icon name="flag" size={16} />
      </span>
      {text && link ? (
        <span>
          {text} {link}
        </span>
      ) : text ? (
        <span>
          {text}
          {deadline ? (
            <>
              {'. '}
              <Link href={routes.journey} className="text-accent underline underline-offset-4">
                {deadline}
              </Link>
            </>
          ) : null}
        </span>
      ) : (
        link
      )}
    </p>
  );
}

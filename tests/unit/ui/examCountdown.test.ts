import { describe, expect, it, vi } from 'vitest';
import { countdownCopy } from '@/ui/home/ExamCountdown';

// The institute has announced no paper dates yet, so June 2027 is given a fixture pair here.
vi.mock('@/content/exams', async (importActual) => {
  const actual = await importActual<typeof import('@/content/exams')>();
  return {
    ...actual,
    sittingCountdown: ((sitting, today, dates) =>
      actual.sittingCountdown(sitting, today, dates ?? (sitting === '2027-06' ? { firstPaper: '2027-06-11', lastPaper: '2027-06-18' } : undefined))) satisfies typeof actual.sittingCountdown,
  };
});

describe('countdownCopy', () => {
  it('asks for a sitting when none is set', () => {
    expect(countdownCopy(undefined, '2026-10-21')).toEqual({ text: '', settingsLink: 'Set your exam term' });
  });

  it('counts the days to the first paper', () => {
    expect(countdownCopy('2027-06', '2027-03-29')).toEqual({ text: '74 days to your exam', settingsLink: null });
    expect(countdownCopy('2027-06', '2027-06-10')).toEqual({ text: '1 day to your exam', settingsLink: null });
  });

  it('wishes luck while the exams are under way', () => {
    expect(countdownCopy('2027-06', '2027-06-11')).toEqual({ text: 'Your exams are under way. Good luck.', settingsLink: null });
    expect(countdownCopy('2027-06', '2027-06-18')).toEqual({ text: 'Your exams are under way. Good luck.', settingsLink: null });
  });

  it('says when the dates are not announced', () => {
    expect(countdownCopy('2027-12', '2026-10-21')).toEqual({ text: 'December 2027: dates to be announced', settingsLink: null });
  });

  it('once the sitting is over, asks for the next one', () => {
    expect(countdownCopy('2027-06', '2027-06-19')).toEqual({ text: 'June 2027 is over.', settingsLink: 'Choose your next term.' });
    // A term with no dates is over once its month has passed.
    expect(countdownCopy('2027-12', '2028-01-01')).toEqual({ text: 'December 2027 is over.', settingsLink: 'Choose your next term.' });
  });
});

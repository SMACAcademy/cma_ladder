import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/L/L25';

/** The examiner's own count, one day at a time, so that it shares no code with the generator. */
type Day = [day: number, month: number, year: number];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const lengthOf = (m: number, y: number) => (m === 1 ? (y % 4 === 0 ? 29 : 28) : [3, 5, 8, 10].includes(m) ? 30 : 31);
const read = (s: string): Day => {
  const [d, m, y] = s.split(' ') as [string, string, string];
  return [Number(d), MONTHS.indexOf(m), Number(y)];
};
const show = ([d, m, y]: Day) => `${d} ${MONTHS[m]} ${y}`;
const afterDays = ([d, m, y]: Day, n: number): Day => {
  for (let i = 0; i < n; i++) {
    d++;
    if (d > lengthOf(m, y)) [d, m] = [1, m + 1];
    if (m > 11) [m, y] = [0, y + 1];
  }
  return [d, m, y];
};
const afterMonths = ([d, m, y]: Day, n: number): Day => {
  const [month, year] = [(m + n) % 12, y + Math.floor((m + n) / 12)];
  return [Math.min(d, lengthOf(month, year)), month, year];
};

describe('L25 last dates at the ends of months', () => {
  const t = templates.find((x) => x.id === 'L25.mcq-last-date');
  if (!t) throw new Error('no template for the last date');

  it('agrees with dates worked by hand', () => {
    expect(show(afterMonths(read('31 October 2026'), 1))).toBe('30 November 2026');
    expect(show(afterMonths(read('30 January 2026'), 1))).toBe('28 February 2026');
    expect(show(afterDays(read('29 January 2026'), 30))).toBe('28 February 2026');
    expect(show(afterDays(read('13 February 2026'), 15))).toBe('28 February 2026');
    expect(show(afterDays(read('29 September 2026'), 16))).toBe('15 October 2026');
  });

  it('gives the same date as the examiner, short months included', () => {
    let shortened = 0;
    let february = 0;
    for (let seed = 1; seed <= 3000; seed++) {
      const q = buildQuestion(t, seed).question as McqQuestion;
      const events = Object.fromEntries((q.prompt.tables?.[0]?.rows ?? []).map((r) => [String(r[0]), String(r[1])]));
      const on = (k: string) => read(events[k] ?? '');
      const ask = q.prompt.text;
      const cause = ask.includes('filing the complaint') ? afterDays(on('Notice received by the drawer'), 16) : undefined;
      const want = cause
        ? afterMonths(cause, 1)
        : ask.includes('can be presented')
          ? afterMonths(on('Date on the cheque'), 3)
          : ask.includes('written notice')
            ? afterDays(on('Payee told by the bank that the cheque was returned'), 30)
            : afterDays(on('Notice received by the drawer'), 15);
      expect(q.options.find((o) => o.id === q.answer)?.text, `${seed}`).toBe(show(want));
      if (cause && cause[0] !== want[0]) shortened++;
      if (want[1] === 1) february++;
    }
    expect(shortened).toBeGreaterThan(0);
    expect(february).toBeGreaterThan(0);
  });
});

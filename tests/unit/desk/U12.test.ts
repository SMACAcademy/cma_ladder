import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U12';
import { sweep, theoryDesk } from './U01.kit';

const DAY = 86_400_000;
const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

describe('the written questions of U12', () => {
  theoryDesk(units);

  it('the sixteen cases are decided by their own words', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].forEach((m, i) => {
        const fine = /hotels|third year|died on 3 June|20 September|special economic zone/.test(m[1]!);
        expect(s.answer[0]!.text.split('\n')[i + 1], m[1]).toMatch(fine ? /, (in order|no audit needed)\*\*/ : /, not (allowed|correct)\*\*/);
        seen.add(m[1]!);
      });
    });
    expect(seen.size).toBe(16);
    expect([Date.UTC(2026, 5, 25) - Date.UTC(2026, 5, 3), Date.UTC(2026, 6, 10) - Date.UTC(2026, 5, 25), Date.UTC(2026, 8, 20) - Date.UTC(2026, 2, 31), Date.UTC(2026, 9, 12) - Date.UTC(2026, 8, 20)]).toEqual([22 * DAY, 15 * DAY, 173 * DAY, 22 * DAY]);
  });

  it('the calendar: four dates worked out again', () => {
    const which = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const y = Number(/financial year (\d{4})/.exec(s.prompt.text)![1]);
      const [met, got] = dates(s.prompt.text);
      const [start, end] = [Date.UTC(y, 3, 1), Date.UTC(y + 1, 2, 31)];
      const lines = s.answer[0]!.text.split('\n').slice(1).map((l) => dates(l).at(-1));
      expect(lines).toEqual([start + 180 * DAY, Math.min(met! + 30 * DAY, start + 180 * DAY), end + 180 * DAY, got! + 30 * DAY]);
      expect(got! <= end + 180 * DAY && met! <= start + 180 * DAY).toBe(true);
      which.add(met! + 30 * DAY < start + 180 * DAY);
    });
    expect(which.size).toBe(2);
  });

  it('four companies: list, two limits and exports', () => {
    const reasons = new Set<string>();
    sweep(units[2]!, (s) => {
      s.prompt.tables![0]!.rows.forEach((r, i) => {
        const [all, own, exp] = r.slice(2).map(Number);
        const [a, b] = /Medicines|Sugar|Fertilisers|Petroleum/.test(r[1]!) ? [50, 25] : [100, 35];
        const out = s.answer[0]!.tables![0]!.rows[i]!;
        expect(out[1], r.join()).toBe(all! < 35 ? 'Nothing' : all! >= a! && own! >= b! && exp! <= 75 ? 'Records and audit' : 'Records only');
        reasons.add(out[2]!.replace(/[\d.]+/g, 'n'));
      });
    });
    expect(reasons.size).toBeGreaterThanOrEqual(4);
  });
});

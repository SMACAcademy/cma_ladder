import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T23';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T23.d1'], noAccounts: units.map((u) => u.id) });
const [theory, plan] = [units[0]!, units[1]!];
const num = (s: string) => Number(s.replace(/[^\d]/g, ''));
interface Row { id: string; rate: number; days: number; link: string }
const rows = (s: DeskSheet): Row[] => s.prompt.tables![0]!.rows.map((r) => ({ id: r[0]!.slice(0, 1), rate: num(r[2]!), days: Number(r[3]), link: r[4]! }));

/** Goes through the calendar: with a late C, the point named by each link still has to lie where the link wants it. */
function ends(xs: Row[], extra = 0): Record<string, { from: number; to: number }> {
  const at: Record<string, { from: number; to: number }> = {};
  for (const x of xs) {
    const m = /^([A-E]) ([FS])([FS])(?: \+ (\d+))?$/.exec(x.link);
    const lag = Number(m?.[4] ?? 0);
    const point = m ? (m[2] === 'F' ? at[m[1]!]!.to : at[m[1]!]!.from) + lag : 0;
    const from = m?.[3] === 'F' ? point - x.days : point;
    at[x.id] = { from, to: from + x.days + (x.id === 'C' ? extra : 0) };
  }
  return at;
}

describe('answers hold together over many seeds', () => {
  it('plan: dates, costs and the late task', () => sweep(plan, (s) => {
    const xs = rows(s);
    const v = values(s);
    const first = ends(xs);
    expect(Math.min(...Object.values(first).map((x) => x.from))).toBeGreaterThanOrEqual(0);
    expect(v.end).toBe(Math.max(...Object.values(first).map((x) => x.to)));
    const cost = (ids: string) => xs.filter((x) => ids.includes(x.id)).reduce((a, x) => a + x.days * 8 * x.rate, 0);
    expect([v.one, v.two, v.total]).toEqual([cost('AB'), cost('CDE'), cost('ABCDE')]);
    const [, today, done, whole] = /After (\d+) days, it is reported that (\d+) of the (\d+) days/.exec(s.prompt.text)!.map(Number) as [number, number, number, number];
    expect(whole).toBe(xs[2]!.days);
    // Days of C that should be done by now, counted one by one.
    let due = 0;
    for (let day = first.C!.from + 1; day <= Math.min(today, first.C!.to); day += 1) due += 1;
    expect(v.behind).toBe(due - done);
    expect(v.late).toBe(Math.max(...Object.values(ends(xs, v.behind)).map((x) => x.to)));
    // Nothing that follows has begun, and A and B are over.
    expect(first.B!.to).toBeLessThanOrEqual(today);
    expect(Math.min(first.D!.from, first.E!.from)).toBeGreaterThanOrEqual(today);
  }));

  it('theory: all eight projects and all four second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(theory, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split(' wants to ')[0])).size).toBe(8);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(4);
  });
});

describe('worked by hand from the printed figures', () => {
  it('plan', () => {
    const s = deskSheet(plan, 5);
    expect(rows(s).map((x) => [x.rate, x.days, x.link])).toEqual([[500, 6, 'None'], [700, 5, 'A FS'], [300, 4, 'B SS + 3'], [300, 8, 'C FS'], [600, 10, 'D FS']]);
    expect(s.prompt.text).toContain('After 12 days, it is reported that 2 of the 4 days');
    // A 0–6, B 6–11, C 9–13, D 13–21, E 21–31. 24,000 + 28,000; 9,600 + 19,200 + 48,000. Due 12 − 9 = 3, done 2.
    expect(values(s)).toEqual({ end: 31, one: 52000, two: 76800, total: 128800, behind: 1, late: 32 });
  });
});

import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U20';
import { HOUSES } from '@/desk/P10/U20.programme';
import { sweep, theoryDesk } from './U01.kit';

const nums = (t: string) => [...t.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));

describe('U20 desk units', () => {
  theoryDesk(units);

  it('the gaps are above zero, and approved items are not a part of them', () => {
    const gap = (text: string, head: string) => nums(text.split('\n').find((l) => l.includes(head))!).at(-1)!;
    for (const [i, head] of [[0, 'Gap without a reason'], [1, 'Sales missing'], [2, 'Missing in the books']] as const) {
      sweep(units[i]!, (s) => expect(gap(s.answer.map((a) => a.text).join('\n'), head)).toBeGreaterThan(1000));
    }
  });

  it('a school counted pupil by pupil', () => {
    sweep(units[0]!, (s) => {
      const [low, high] = s.prompt.tables![0]!.rows.map((r) => [nums(r[1]!)[0]!, nums(r[2]!)[0]!] as const) as [readonly [number, number], readonly [number, number]];
      const free = Number(/freed (\d+)/.exec(s.prompt.text)![1]);
      let due = 0;
      for (let month = 1; month <= 12; month++) due += low[0] * low[1] + high[0] * high[1] - free * high[1];
      expect(s.answer[0]!.text).toContain(`Fees expected: ₹ ${due.toLocaleString('en-IN')}.`);
    });
  });

  it('an audit programme turns up for every kind of house', () => {
    const seen = new Set<string>();
    sweep(units[3]!, (s) => { seen.add(/programme for (.+)\.$/m.exec(s.prompt.text)![1]!); });
    expect([...seen].sort()).toEqual(HOUSES.map((h) => h.name).sort());
    expect(HOUSES.length).toBe(7);
  });

  it('the cases of a unit come from the whole bank', () => {
    for (const u of units) {
      const seen = new Set<string>();
      sweep(u, (s) => { for (const m of s.prompt.text.matchAll(/^\((?:i|ii|iii)\) (.+)$/gm)) seen.add(m[1]!); });
      expect(seen.size).toBeGreaterThanOrEqual(5);
    }
  });
});

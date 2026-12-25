import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K16';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K16.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (x: string) => Number(x.replace(/[₹,%*()\s]/g, ''));
const find = (text: string, re: RegExp) => plain(re.exec(text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('launch: the parts add up, two ideas pass, and both advices occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const rows = s.answer[1]!.tables![0]!.rows;
      const body = rows.slice(0, 4);
      const sum = (c: number) => body.reduce((a, r) => a + (r[c]!.startsWith('(') ? -1 : 1) * (r[c] === 'Nil' ? 0 : plain(r[c]!)), 0);
      const c = values(s);
      expect(sum(1)).toBeCloseTo(100, 9);
      expect(sum(2)).toBeCloseTo(100, 9);
      expect(sum(5)).toBeCloseTo(c.target!, 6);
      expect(sum(6)).toBeCloseTo(c.gap!, 6);
      for (const r of body) expect(plain(r[3]!)).toBeCloseTo(plain(r[1]!) / plain(r[2]!), 1);
      expect(s.answer[3]!.tables![0]!.rows.map((r) => r[4]!.startsWith('Yes'))).toEqual([true, true, false, false]);
      const money = find(t, /puts in (₹ [\d,]+)/) + find(t, /and (₹ [\d,]+) of working/);
      const go = c.profit! >= (money * find(t, /at least (\d+)%/)) / 100;
      expect(s.guide.at(-1)!.text.includes('not to launch')).toBe(!go);
      seen.add(go);
    });
    expect(seen.size).toBe(2);
  });

  it('redesign: the statement adds up, both outcomes occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      for (const col of [1, 2, 3]) {
        const sum = ['Material', 'Labour', 'Ordering', 'Testing', 'Rework', 'Other'].reduce((a, l) => a + line(s, /Cost of one unit/, new RegExp(`^${l}`), col), 0);
        expect(sum).toBeCloseTo(line(s, /Cost of one unit/, /^Cost of one/, col), 6);
      }
      const c = values(s);
      expect(line(s, /Cost of one unit/, /^Cost of one/, 1)).toBeCloseTo(c.now!, 6);
      seen.add(c.fresh! <= c.target!);
    });
    expect(seen.size).toBe(2);
  });

  it('machine: the sum of the manager adds up and is always lower than the true saving', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const r = s.prompt.tables![0]!.rows.map((x) => (x[1]!.includes('(') ? -1 : 1) * (x[1] === 'Nil' ? 0 : plain(x[1]!)));
      expect(r[0]! - r[1]! - r[2]! - r[3]! - r[4]!).toBe(r[5]);
      const c = values(s);
      expect(r[5]!).toBeLessThan(c.gain!);
      expect(r[0]!).toBeGreaterThan(c.wages!);
      seen.add(c.gain! >= c.need!);
    });
    expect(seen.size).toBe(2);
  });

  it('case: every firm and every second part comes up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(/\(b\) (\w+ \w+)/.exec(s.prompt.text)![1]!));
    expect(seen.size).toBe(3);
  });
});

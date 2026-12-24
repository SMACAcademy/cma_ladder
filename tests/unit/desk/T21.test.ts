import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T21';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T21.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const plain = (x: string | undefined) => Number((x ?? '').replace(/[₹,%*\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('boxes for hours and rates do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit).not.toBe('units'); });
  });

  it('two years: indices, and the firm is better or worse off at times', () => {
    const verdicts = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [o, h, k] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain)) as [number[], number[], number[]];
      expect((100 * (o[2]! / h[2]!)) / (o[1]! / h[1]!)).toBeCloseTo(c.labour!, 8);
      expect((100 * (o[2]! / k[2]!)) / (o[1]! / k[1]!)).toBeCloseTo(c.material!, 8);
      // Hours at the old productivity are this year’s hours × index ÷ 100, and the same for material.
      expect((h[2]! * (c.labour! / 100) - h[2]!) * h[0]!).toBeCloseTo(c.saved!, 4);
      expect((k[2]! - (k[2]! * c.material!) / 100) * k[0]!).toBeCloseTo(c.extra!, 4);
      const verdict = /is \*\*(better|worse) off/.exec(s.answer[2]!.text)![1]!;
      expect(verdict).toBe(c.saved! > c.extra! ? 'better' : 'worse');
      expect(c.net).toBe(Math.abs(c.saved! - c.extra!));
      const both = Number(/Index: \*\*([\d.]+)\*\*, which/.exec(s.answer[3]!.text)![1]);
      expect(both > 100).toBe(verdict === 'better');
      verdicts.add(verdict);
    });
    expect(verdicts.size).toBe(2);
  });

  it('hours of a month: every hour is accounted for, and the plan pays at times only', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const all = read(s, /employs (\d+)/) * read(s, /for (\d+) days/) * 8;
      const [absent, idle] = [8 * read(s, /March, (\d+)/), read(s, /idle for ([\d,]+)/)];
      expect(c.worked! + absent + idle).toBe(all);
      const std = read(s, /They made ([\d,]+)/) * read(s, /for one [a-z]+ is ([\d.]+)/);
      expect(c.perf! * c.worked!).toBeCloseTo(100 * std, 4);
      expect(c.use! * all).toBeCloseTo(100 * std, 4);
      expect(c.more! * read(s, /for one [a-z]+ is ([\d.]+)/)).toBeCloseTo((idle * c.perf!) / 200, 4);
      const net = c.more! * read(s, /contribution of ₹ ([\d,]+)/) - read(s, /cost ₹ ([\d,]+) a month/);
      expect(c.net).toBe(Math.abs(net));
      expect(s.answer[2]!.text.includes('does not pay')).toBe(net < 0);
      verdicts.add(net > 0);
    });
    expect(verdicts.size).toBe(2);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(3), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});

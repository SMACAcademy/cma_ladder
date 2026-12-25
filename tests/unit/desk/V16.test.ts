import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V16';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V16.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (s: DeskSheet, x: RegExp) => Number(x.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('three classes: losses from below, both orders of payment, and the least risk', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const size = (name: string) => Number(s.prompt.tables![0]!.rows.find((r) => r[0] === name)![1]!.replace(/,/g, ''));
      const pool = ask(s, /book value of ₹ ([\d,]+)/);
      expect(size('Class A') + size('Class B') + size('Class C')).toBe(pool);
      const loss = 3 * pool * (ask(s, /times, (\d+)% of the loans/) / 100) * (1 - ask(s, /and (\d+)% of a failed/) / 100);
      expect(c.crisis!).toBeCloseTo(loss, 6);
      expect(c.hitB!).toBeCloseTo(loss - size('Excess spread') - size('Class C') - size('Guarantee'), 6);
      expect(c.hitB!).toBeLessThan(size('Class B'));
      const back = ask(s, /pay back ₹ ([\d,]+)/);
      expect(c.rank!).toBe(size('Class A') - back);
      expect(c.rata! / (pool - back)).toBeCloseTo(size('Class A') / pool, 9);
      const share = s.prompt.text.includes('home loans') || ask(s, /given for (\d+) months/) <= 24 ? 0.05 : 0.1;
      expect(c.least!).toBeCloseTo(pool * share, 6);
      expect(s.answer[3]!.text.includes('not enough')).toBe(size('Class C') < c.least!);
      seen.add(size('Class C') < c.least!);
    });
    expect(seen.size).toBe(2);
  });

  it('strips: values by exact factors, and the pool at face value before the fall', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      const [pool, old, now, early] = [ask(s, /home loans of ₹ ([\d,]+)/), ask(s, /loans bear (\d+)%/) / 100, ask(s, /rates fall to (\d+)%/) / 100, ask(s, /repay (\d+)% of what/) / 100];
      const v = (k: number, xs: number[]) => xs.reduce((t, x, i) => t + x / (1 + k) ** (i + 1), 0);
      const p = pool / 3;
      const near = (a: number, b: number) => expect(Math.abs(a / b - 1)).toBeLessThan(0.0015);
      near(c.io0!, v(old, [3 * p * old, 2 * p * old, p * old]));
      near(c.po0!, v(old, [p, p, p]));
      near(c.io0! + c.po0!, pool);
      near(c.io1!, v(now, [3 * p * old, 2 * p * (1 - early) * old, p * (1 - early) * old]));
      near(c.po1!, v(now, [p + 2 * p * early, p * (1 - early), p * (1 - early)]));
      expect(c.up!).toBe(c.po1! - c.po0!);
      expect(c.both!).toBe(c.io1! + c.po1!);
      const hold = Number(/at \d+%: \*\*₹ ([\d,]+)/.exec(s.answer[3]!.text)![1]!.replace(/,/g, ''));
      near(hold, v(now, [p + 3 * p * old, p + 2 * p * old, p + p * old]));
      expect(hold).toBeGreaterThan(c.both!);
    });
  });

  it('remarks: verdicts are mixed over the seeds', () => {
    const verdicts = new Set<string>();
    sweep(unit(3), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect([...verdicts].sort()).toEqual(['Partly right', 'Right', 'Wrong', 'Wrong, as a rule']);
  });
});

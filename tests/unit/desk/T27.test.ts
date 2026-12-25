import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T27';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T27.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const plain = (x: string | undefined) => Number((x ?? '').replace(/[₹,%*\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('boxes for hours do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit).not.toBe('units'); });
  });

  it('three ways: the total cost of the whole record gives the monthly figure, and each way is best at times', () => {
    const advice = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const months = s.prompt.tables![0]!.rows.map((r) => plain(r[1]));
      const all = months.reduce((a, m, x) => a + m * x, 0);
      const n = months.reduce((a, b) => a + b, 0);
      expect(n).toBe(read(s, /record of (\d+) months/));
      expect(Math.abs(c.now! * n - all * c.each!)).toBeLessThan(0.51 * n);
      const [fee, left] = [read(s, /contract for ₹ ([\d,]+)/), read(s, /to fall to ([\d.]+) a month/)];
      const [pay, own] = [read(s, /cost the firm ₹ ([\d,]+)/), read(s, /would then be ([\d.]+) a month/)];
      expect(Math.abs(c.contract! - fee - left * c.each!)).toBeLessThan(0.51);
      expect(Math.abs(c.inspector! - pay - own * c.each!)).toBeLessThan(0.51);
      // At the highest fee, the contract costs exactly what breakdowns cost now.
      expect(Math.abs(c.top! + left * c.each! - c.now!)).toBeLessThanOrEqual(1);
      expect(/offer of ₹ [\d,]+ is (below|above)/.exec(s.answer[3]!.text)![1]).toBe(c.contract! < c.now! ? 'below' : 'above');
      const text = /should \*\*(\w+)/.exec(s.answer[2]!.text)![1]!;
      expect(text).toBe({ now: 'go', contract: 'sign', inspector: 'employ' }[(['now', 'contract', 'inspector'] as const).reduce((a, k) => (c[k]! < c[a]! ? k : a))]);
      advice.add(text);
    });
    expect(advice.size).toBe(3);
  });

  it('two makes: running and repair fill the year, and both makes win at times', () => {
    const winner = new Set<string>();
    const ready = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [year, gain] = [read(s, /for ([\d,]+) hours/), read(s, /contribution of ₹ ([\d,]+)/)];
      const t = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain));
      const left = [c.hoursA!, c.hoursB!].map((h, i) => {
        const fails = h / t[0]![i]!;
        expect(Number.isInteger(fails)).toBe(true);
        expect(h + fails * t[1]![i]!).toBe(year);
        return h * gain - fails * t[2]![i]! - t[3]![i]!;
      });
      expect(left).toEqual([c.leftA, c.leftB]);
      winner.add(/make (A|B)\*\*/.exec(s.answer[4]!.text)![1]!);
      ready.add(/Make (A|B) can be used/.exec(s.answer[1]!.text)![1]!);
      expect(/Make (A|B) can be used/.exec(s.answer[1]!.text)![1]).toBe(c.hoursA! > c.hoursB! ? 'A' : 'B');
    });
    expect([winner.size, ready.size]).toEqual([2, 2]);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(3), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});

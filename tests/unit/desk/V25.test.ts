import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V25';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('whole question: the payments grow to the worth at the rupee weighted rate, and the advice goes both ways', () => {
    const [advice, remark, flows] = [new Set<string>(), new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const [first, a, pay, b, c, i1, i2] = [/ago \S+ put (₹ [\d,]+) into/, /at a NAV of ₹ ([\d.]+\d)\./, /paid out ₹ ([\d.]+) for/, /after the payout, ₹ ([\d.]+\d)\./, /the NAV is ₹ ([\d.]+\d)\./, /brought (\d+)% in/, /and (−?\d+)% in the second/].map((re) => pick(s, re)) as [number, number, number, number, number, number, number];
      const more = /put in another (₹ [\d,]+\d)/.exec(s.prompt.text);
      const flow = more ? read(more[1]!) : -pick(s, /took out (₹ [\d,]+\d)/);
      // Worth without units: growth of the first sum with its payout, then of what is there after the flow.
      expect(Math.abs((((first * (b + pay)) / a + flow) * c) / b - v.worth!)).toBeLessThan(2);
      expect(Math.abs((1 + v.time! / 10_000) ** 2 - (((b + pay) / a) * c) / b)).toBeLessThan(0.0003);
      const g = 1 + v.rupee! / 10_000;
      expect(Math.abs(first * g * g + flow * g - v.worth!) / v.worth!).toBeLessThan(0.0003);
      expect(Math.abs((first * (1 + i1 / 100) + flow) * (1 + i2 / 100) - v.same!)).toBeLessThan(1);
      const index = (Math.sqrt((1 + i1 / 100) * (1 + i2 / 100)) - 1) * 10_000;
      const said = /should (stay|move)/.exec(s.answer[4]!.text)![1]!;
      expect(said).toBe(v.time! > index ? 'stay' : 'move');
      expect(v.worth! > v.same!).toBe(said === 'stay');
      expect(s.prompt.text.includes('best proof')).toBe(v.rupee! > v.time!);
      advice.add(said); remark.add(v.rupee! > v.time!); flows.add(flow > 0);
    });
    expect([advice.size, remark.size, flows.size]).toEqual([2, 2, 2]);
  });

  it('the first NAV of a clerk: what the old units lose, the new ones gain', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const units0 = pick(s, /There were (\d+) lakh/);
      const fresh = pick(s, /NAV (\d+) lakh new/);
      const wrong = pick(s, /a NAV of ₹ ([\d.]+\d)\./);
      expect(v.net! / (units0 * 100_000)).toBeCloseTo(v.nav! / 100, 6);
      const after = (v.net! + fresh * 100_000 * wrong) / ((units0 + fresh) * 100_000);
      const low = wrong < v.nav! / 100;
      const old = units0 * (v.nav! / 100 - after);
      const gain = fresh * (after - wrong);
      expect(old).toBeCloseTo(gain, 6);
      expect(Math.abs(Math.abs(v.nav! / 100 - after) * 100 - v.each!)).toBeLessThanOrEqual(0.5);
      expect(v.shift!).toBeCloseTo(fresh * 100_000 * Math.abs(v.nav! / 100 - wrong), 0);
      ways.add(low);
    });
    expect(ways.size).toBe(2);
  });

  it('alone or through a fund: at the equal sum both incomes agree, and the advice goes both ways', () => {
    const ways = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const [sum, alone, fixed, deal, fund, e] = [/has (₹ [\d,]+) for/, /shares are expected to bring ([\d.]+)%/, /accounts cost (₹ [\d,]+) a/, /selling costs ([\d.]+)%/, /fund is expected to bring ([\d.]+)%/, /ratio is ([\d.]+)%/].map((re) => pick(s, re)) as [number, number, number, number, number, number];
      const ways2 = (x: number) => [(x * (alone - deal)) / 100 - fixed, (x * (fund - e)) / 100] as const;
      expect(Math.abs(ways2(sum)[0] - v.own!)).toBeLessThanOrEqual(0.5001);
      expect(Math.abs(ways2(sum)[1] - v.through!)).toBeLessThanOrEqual(0.5001);
      expect(Math.abs(ways2(v.even!)[0] - ways2(v.even!)[1])).toBeLessThan(5);
      expect(Math.abs((sum * (v.need! / 100 - e)) / 100 - v.own!)).toBeLessThan(sum * 0.00006);
      const said = /(should use the fund|can work alone)/.exec(s.answer[3]!.text)![1]!;
      expect(said).toBe(sum > v.even! ? 'can work alone' : 'should use the fund');
      ways.add(said);
    });
    expect(ways.size).toBe(2);
  });
});

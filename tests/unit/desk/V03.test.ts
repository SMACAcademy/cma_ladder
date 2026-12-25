import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V03';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V03.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (text: string, x: RegExp) => Number(x.exec(text)![1]!.replace(/,/g, ''));
const flat = (x: string) => Number(x.replace(/[(),*]/g, '')) * (x.includes('(') ? -1 : 1);
const row = (s: DeskSheet, part: number, name: string) => s.answer[part]!.tables![0]!.rows.find((r) => r[0]!.includes(name))!.slice(1).map(flat);

describe('worked by hand from the printed figures', () => {
  it('fleet: columns add up, the best cycle varies, and each plan for the old one may win', () => {
    const [plans, cycles] = [new Set<string>(), new Set<string>()];
    const early = { n: 0 };
    sweep(unit(1), (s) => {
      const c = values(s);
      const [price, add, less, cost, a, each] = ['Price', 'Add: Running', 'Less: Sale', 'Cost of the cycle', 'Sum of', 'Cost for each'].map((x) => row(s, 0, x)) as number[][];
      cost!.forEach((x, i) => {
        expect(Math.abs(price![i]! + add![i]! - less![i]! - x)).toBeLessThanOrEqual(2);
        expect(Math.abs(x / a![i]! - each![i]!)).toBeLessThanOrEqual(1);
      });
      expect(Math.min(...each!)).toBe(c.best);
      expect(c.habit!).toBeGreaterThan(c.best!);
      const [run, fresh, sold, all] = ['Running the old', 'Add: The new', 'Less: Sale of', 'Cost'].map((x) => row(s, 3, x)) as number[][];
      all!.forEach((x, i) => expect(Math.abs(run![i]! + fresh![i]! - sold![i]! - x)).toBeLessThanOrEqual(2));
      plans.add(/replace \*\*(.*?)\*\*/.exec(s.answer[4]!.text)![1]!);
      cycles.add(/every \*\*(\d)/.exec(s.answer[1]!.text)![1]!);
      if (s.answer[4]!.text.includes('too early')) early.n++;
    });
    expect(plans.size).toBe(3);
    expect(cycles.size).toBe(2);
    expect(early.n).toBeGreaterThan(0);
  });

  it('pumps: both columns add up, and the two cases agree at times and differ at times', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const long = /\*\*make ([AB])\*\*/.exec(s.answer[1]!.text)![1]!;
      const stop = /\*\*make ([AB])\*\*/.exec(s.answer[3]!.text)![1]!;
      expect(long).toBe(c.ea! < c.eb! ? 'A' : 'B');
      expect(stop).toBe(c.sa! < c.sb! ? 'A' : 'B');
      const [p, r, d, z, all] = ['Price', 'Add:', 'Less: Tax', 'Less: Sale', 'Cost over'].map((x) => row(s, 2, x)) as number[][];
      all!.forEach((x, i) => expect(Math.abs(p![i]! + r![i]! - d![i]! - z![i]! - x)).toBeLessThanOrEqual(2));
      expect(s.answer[4]!.text.includes('in both cases')).toBe(long === stop);
      seen.add(`${long}${stop}`);
    });
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('exit: columns add up, the offer is taken or not, and the full plan may lose money', () => {
    const [years, offers, signs] = [new Set<string>(), new Set<boolean>(), new Set<boolean>()];
    sweep(unit(3), (s) => {
      const c = values(s);
      const [flow, got, out, npv] = ['Flows up', 'Add: Received', 'Less: Outlay', 'Net present'].map((x) => row(s, 1, x)) as number[][];
      npv!.forEach((x, i) => expect(Math.abs(flow![i]! + got![i]! - out![i]! - x)).toBeLessThanOrEqual(2));
      expect(Math.max(...npv!)).toBe(c.npv);
      expect(Math.abs(npv![3]!)).toBe(c.full);
      const offer = ask(s.prompt.text, /now offers ₹ ([\d,]+)/);
      const take = s.answer[4]!.text.includes('**Accept');
      expect(take).toBe(offer > c.least!);
      // The table price of year 1 loses against a better later year, unless year 1 is the best anyway.
      const best = npv!.indexOf(Math.max(...npv!)) + 1;
      if (best > 1) expect(flat(s.prompt.tables![0]!.rows[0]![2]!)).toBeLessThan(c.least! * 1.002);
      years.add(String(best));
      offers.add(take);
      signs.add(npv![3]! < 0);
    });
    expect(years.size).toBeGreaterThanOrEqual(2);
    expect(offers.size).toBe(2);
    expect(signs.size).toBe(2);
  });

  it('cases: every case comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(7);
  });
});

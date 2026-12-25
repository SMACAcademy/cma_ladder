import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V31';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V31.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const flat = (x: string) => Number(x.replace('−', '-').replace(/[₹%,\s*]/g, ''));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(flat));
const find = (s: DeskSheet, x: RegExp) => flat(x.exec(s.prompt.text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('three plans: the lead of each comes from its trade and the second move', () => {
    const seen = new Set<string>();
    let [turns, floors, runs] = [0, 0, 0];
    sweep(unit(1), (s) => {
      const c = values(s);
      const [x, y, z] = rows(s).map((r) => r[0]!) as [number, number, number];
      const [first, second] = [Math.sign(y - x), z / y - 1];
      // The mix trades against the first move, the other plan with it.
      expect(c.mix! - c.hold!).toBeCloseTo(-first * c.mixTrade! * second, 4);
      expect(c.prop! - c.hold!).toBeCloseTo(first * c.propTrade! * second, 4);
      const [low, high] = first * second < 0 ? [c.prop!, c.mix!] : [c.mix!, c.prop!];
      expect(low).toBeLessThan(c.hold!);
      expect(high).toBeGreaterThan(c.hold!);
      // Dealing costs never change the order, as the answer says.
      const fee = find(s, /costs ([\d.]+)% of its size/) / 100;
      const net = [c.hold!, c.mix! - fee * c.mixTrade!, c.prop! - fee * c.propTrade!] as const;
      expect(first * second < 0 ? net[1] > net[0] && net[0] > net[2] : net[2] > net[0] && net[0] > net[1]).toBe(true);
      runs++;
      if (first * second < 0) turns++;
      if (all(s).includes('Advice: the constant proportion plan')) floors++;
      seen.add(`${c.mid} ${z / x}`);
    });
    expect(seen.size).toBeGreaterThan(60);
    for (const k of [turns, floors]) {
      expect(k).toBeGreaterThan(runs * 0.2);
      expect(k).toBeLessThan(runs * 0.8);
    }
  });

  it('a gift and a band: after the sale the weight is right, and both kinds of advice come up', () => {
    let [quiet, runs] = [0, 0];
    sweep(unit(2), (s) => {
      const c = values(s);
      const [gift, width] = [find(s, /gift of ₹ ([\d,]+)/), find(s, /band of (\d+) points/)];
      const policy = rows(s)[0]![0]!;
      expect((100 * (c.shares! - c.sale!)) / c.total!).toBeCloseTo(policy, 4);
      expect((100 * (c.shares! - c.rest!)) / (c.total! + gift)).toBeCloseTo(policy, 4);
      expect((100 * c.shares!) / c.total!).toBeGreaterThan(policy + width);
      const inside = (100 * c.shares!) / (c.total! + gift) < policy + width;
      expect(all(s).includes('and sell nothing.**')).toBe(inside);
      runs++;
      if (inside) quiet++;
    });
    expect(quiet).toBeGreaterThan(runs * 0.2);
    expect(quiet).toBeLessThan(runs * 0.8);
  });

  it('core and satellite: with the lead that is needed, way 3 equals way 1 and the index', () => {
    let [mixed, runs] = [0, 0];
    sweep(unit(3), (s) => {
      const c = values(s);
      const money = find(s, /has ₹ ([\d,]+) in shares/);
      const index = find(s, /to return ([\d.]+)%/);
      const part = find(s, /and ([\d.]+)% with the best/) / 100;
      const lead = find(s, /beat the index by ([\d.]+) points before/);
      const [equal, full] = [/= \*\*([\d.]+) points?\*\*\.\n/, /= \*\*([\d.]+) points?\*\*\.$/].map((x) => Number(x.exec(s.answer.find((a) => a.text.startsWith('**(c)'))!.text)![1])) as [number, number];
      const with3 = (l: number) => c.income3! + (money * part * (l - lead)) / 100;
      expect(Math.abs(with3(equal) - c.income1!) / money).toBeLessThan(0.0001);
      expect(Math.abs(with3(full) - (money * index) / 100) / money).toBeLessThan(0.0001);
      expect(all(s).includes('Advice: way 3')).toBe(lead > equal);
      runs++;
      if (lead > equal) mixed++;
    });
    expect(mixed).toBeGreaterThan(runs * 0.2);
    expect(mixed).toBeLessThan(runs * 0.8);
  });

  it('words: every proposal and every task comes up', () => {
    const [verdicts, tasks] = [new Set<string>(), new Set<string>()];
    sweep(unit(4), (s) => {
      for (const a of s.answer.slice(0, 4)) verdicts.add(a.text.slice(4));
      tasks.add(s.answer[4]!.text);
    });
    expect([verdicts.size, tasks.size]).toEqual([8, 3]);
  });
});

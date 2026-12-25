import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V35';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V35.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('three funds: the parts add up, and M squared follows from a real mix', () => {
    const nets = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const free = pick(s, /brought ([\d.]+)% a year/);
      const rows = s.prompt.tables![0]!.rows.map((r) => ({ n: r[0]!, r: read(r[1]!), sd: read(r[2]!), b: read(r[3]!) }));
      const m = rows[3]!;
      const label = (id: string) => s.checkpoints.find((c) => c.id === id)!.label;
      const one = rows.find((r) => label('sharpe').includes(r.n))!;
      const two = rows.find((r) => label('treynor').includes(r.n))!;
      expect(one.n).not.toBe(two.n);
      // Nobody beats the first by extra return on risk, nor the second on beta.
      for (const x of rows.slice(0, 3)) {
        expect((x.r - free) / x.sd).toBeLessThanOrEqual((one.r - free) / one.sd);
        expect((x.r - free) / x.b).toBeLessThanOrEqual((two.r - free) / two.b);
      }
      const w = m.sd / one.sd;
      expect(Math.abs((w * one.r + (1 - w) * free) * 100 - v.msq!)).toBeLessThanOrEqual(0.51);
      const alpha = two.r - ((1 - two.b) * free + two.b * m.r);
      expect(Math.abs(alpha * 100 - v.alpha!)).toBeLessThanOrEqual(0.51);
      const parts = s.answer[3]!.tables![0]!.rows.map((r) => read(r[2]!));
      expect(parts[0]! + parts[1]! + parts[2]!).toBeCloseTo(parts[3]!, 1);
      expect(Math.abs((parts[1]! + parts[2]!) * 100 - v.alpha!)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(parts[1]! * 100 - v.spread!)).toBeLessThanOrEqual(0.51);
      nets.add(parts[2]! > 0);
    });
    expect(nets.size).toBe(2);
  });

  it('contract: all three verdicts come up, each by the terms', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const rows = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read));
      const d = rows.map((r) => r[0]! - r[1]!);
      const m = d.reduce((a, b) => a + b, 0) / 6;
      const te = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / 5);
      expect(Math.abs(te * 100 - v.te!)).toBeLessThanOrEqual(0.51);
      expect(Math.abs((m / te) * 1000 - v.ir!)).toBeLessThanOrEqual(0.51);
      const need = pick(s, /at least (\d+)% a year/);
      const dd = Math.sqrt(rows.reduce((a, r) => a + Math.max(0, need - r[0]!) ** 2, 0) / 6);
      expect(Math.abs(dd * 100 - v.down!)).toBeLessThanOrEqual(0.51);
      const years = (4 * te * te) / (m * m);
      expect(s.answer[3]!.text).toContain(`about ${Math.round(years)}**`);
      const kept = [m / te > pick(s, /ratio of at least ([\d.]+\d)/), te < pick(s, /at most ([\d.]+)%/)].filter(Boolean).length;
      const said = /should ([^*]+)\./.exec(s.answer[4]!.text)![1]!;
      expect(said).toBe(['end the contract', 'keep the manager on watch', 'keep the manager'][kept]);
      seen.add(said);
    });
    expect(seen.size).toBe(3);
  });

  it('bonus: one rupee and the money of the trust are followed month by month', () => {
    const [bonus, early] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(3), (s) => {
      const v = values(s);
      const [a, b, x, c, y, e] = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => read(m[1]!)) as [number, number, number, number, number, number];
      const into = [...s.prompt.text.matchAll(/the trust (paid in|took out)/g)].map((m) => m[1] === 'paid in');
      const [f, g] = [into[0] ? x : -x, into[1] ? y : -y];
      const units0 = a / 10;
      const n1 = units0 + f / (b / units0);
      const n2 = n1 + g / (c / n1);
      expect(Math.abs((e / n2 / 10 - 1) * 10_000 - v.time!)).toBeLessThanOrEqual(0.51);
      const work = (a * 4 + (a + f) * 4 + (a + f + g) * 4) / 12;
      expect(Math.abs(work * 100_000 - v.work!)).toBeLessThanOrEqual(0.51);
      expect(Math.abs((Math.abs(e - a - f - g) / work) * 10_000 - v.client!)).toBeLessThanOrEqual(0.51);
      const lead = (e / n2 / 10 - 1) * 100 - pick(s, /dividends made ([\d.]+)%/);
      expect('bonus' in v).toBe(lead > 0);
      if (v.bonus) expect(Math.abs((lead / 100) * work * 1000 * pick(s, /bonus of (\d+)%/) - v.bonus)).toBeLessThan(1);
      else expect(Math.abs((-lead / 100) * work * 100_000 - v.gap!)).toBeLessThan(1);
      bonus.add(lead > 0); early.add(into[0]!);
    });
    expect([bonus.size, early.size]).toEqual([2, 2]);
  });

  it('report: every sentence comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});

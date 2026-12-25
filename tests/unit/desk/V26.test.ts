import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V26';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V26.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('whole question: compounding back gives the NAVs, and either scheme and either kind may win', () => {
    const [winner, kind, limits] = [new Set<number>(), new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const t = s.prompt.tables![0]!;
      const navs = [1, 2, 3].map((k) => t.rows.map((r) => Number(r[k])));
      const sum = pick(s, /to put (₹ [\d,]+) into/);
      const limit = pick(s, /more than (\d+)% from/);
      expect(Math.abs((v.worthA! / sum) * navs[0]![0]! - navs[0]![5]!)).toBeLessThan(0.002);
      expect(Math.abs((1 + v.growA! / 10_000) ** 5 * sum - v.worthA!) / v.worthA!).toBeLessThan(0.0004);
      expect(Math.abs((1 + v.growB! / 10_000) ** 5 * sum - v.worthB!) / v.worthB!).toBeLessThan(0.0004);
      // The table of rolling periods, worked back to the factors.
      const roll = s.answer[1]!.tables![0]!.rows.map((r) => r.slice(1).map(read));
      roll.forEach((r, i) => r.forEach((x, k) => expect(Math.abs((1 + x / 100) ** 3 - navs[k]![i + 3]! / navs[k]![i]!)).toBeLessThan(0.0003)));
      expect(v.low! / 100).toBeCloseTo(Math.min(...roll.map((r) => r[0]!)), 6);
      const deep = (n: number[]) => { let [top, worst] = [0, 0]; for (const x of n) { top = Math.max(top, x); worst = Math.max(worst, 1 - x / top); } return worst * 100; };
      const falls = [deep(navs[0]!), deep(navs[1]!)];
      expect(Math.abs(Math.max(...falls) * 100 - v.fall!)).toBeLessThanOrEqual(0.51);
      const names = t.head.slice(1, 3).map((h) => h.replace(' (₹)', ''));
      const said = names.findIndex((x) => s.answer[4]!.text.includes(`should choose ${x}.`));
      expect(falls[said]!).toBeLessThanOrEqual(limit);
      const other = 1 - said;
      const grow = [v.growA!, v.growB!];
      if (falls[other]! <= limit) expect(grow[said]!).toBeGreaterThan(grow[other]!);
      winner.add(said); kind.add(falls[said]! > falls[other]!); limits.add(falls[other]! <= limit);
    });
    expect([winner.size, kind.size, limits.size]).toEqual([2, 2, 2]);
  });

  it('fee: at the assets needed both fees bring the same profit, and the board gets both answers', () => {
    const said = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const [fee, now, grow, fixed, next, more, sum, years, gross, other] = [/a fee of ([\d.]+)%/, /which are (₹ [\d,]+) crore/, /assets are ([\d.]+)% of/, /scheme are (₹ [\d.,]+) crore/, /fee to ([\d.]+)%/, /assets by (\d+)%/, /holder has (₹ [\d,]+) in/, /for (\d+) years/, /earn (\d+)% a/, /charges of ([\d.]+)%/].map((re) => pick(s, re)) as [number, number, number, number, number, number, number, number, number, number];
      const profit = (assets: number, f: number) => assets * 1e7 * ((f - grow) / 100) - fixed * 1e7;
      expect(Math.abs(profit(now, fee) - v.profit!)).toBeLessThanOrEqual(1);
      expect(Math.abs(profit(now * (1 + more / 100), next) - v.after!)).toBeLessThanOrEqual(1);
      expect(Math.abs(profit(v.need!, next) - v.profit!)).toBeLessThan(0.51 * 1e7 * ((next - grow) / 100) + 1);
      const end = (f: number) => sum * Math.exp(years * Math.log(1 + (gross - f - other) / 100));
      expect(Math.abs(end(next) - end(fee) - v.holder!)).toBeLessThan(1);
      const cut = s.answer[4]!.text.includes('should lower the fee');
      expect(cut).toBe(now * (1 + more / 100) > v.need!);
      said.add(cut);
    });
    expect(said.size).toBe(2);
  });

  it('old price: no holding exceeds a tenth, and the call for a valuer goes both ways', () => {
    const [valuer, losses] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(3), (s) => {
      const v = values(s);
      const rows = s.prompt.tables![0]!.rows;
      const z = rows[2]!;
      const f = [...z[4]!.matchAll(/\d+/g)].map((m) => Number(m[0]));
      const loss = z[4]!.includes('loss');
      const fair = ((f[0]! + (loss ? 0 : f[1]! * f[2]! * 0.25)) / 2) * 0.9;
      expect(Math.abs(fair * 100 - v.fair!)).toBeLessThanOrEqual(0.51);
      const size = Number(z[1]);
      expect(v.over!).toBeCloseTo(size * 100_000 * (Number(z[2]) - v.fair! / 100), 0);
      const units0 = pick(s, /It has (\d+) lakh units/);
      expect(Math.abs(v.net! / (units0 * 1000) - v.nav!)).toBeLessThanOrEqual(0.51);
      const table = s.answer[1]!.tables![0]!.rows.map((r) => read(r[2]!));
      expect(table.slice(0, -1).reduce((a, b) => a + b, 0)).toBeCloseTo(table.at(-1)!, 1);
      expect(Math.max(...table.slice(0, 4)) / table.at(-1)!).toBeLessThan(0.1);
      const part = (size * v.fair! * 1000) / v.net!;
      const called = s.answer[4]!.text.includes('has to look at it');
      expect(called).toBe(part > 0.05);
      valuer.add(called); losses.add(loss);
    });
    expect([valuer.size, losses.size]).toEqual([2, 2]);
  });

  it('claims: every claim comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});

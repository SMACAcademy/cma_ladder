import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V28';
import type { DeskSheet } from '@/desk/types';
import { possible } from '@/engine/investment/portfolio';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V28.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const flat = (x: string) => Number(x.replace('−', '-').replace(/[₹%,\s*]/g, ''));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');

describe('worked by hand from the printed figures', () => {
  it('three shares: the parts add up, the exchange raises the risk, and the questions vary', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const rows = s.answer.find((p) => p.text.startsWith('**(c)'))!.tables![0]!.rows.map((r) => r.slice(1).map(flat));
      expect(rows[0]![2]! + rows[1]![2]! + rows[2]![2]!).toBe(c.v);
      rows.slice(0, 3).forEach((r) => expect(r[0]! * r[1]!).toBeCloseTo(r[2]! * 100, 6));
      expect(rows[3]![2]).toBe(c.v);
      expect(c.fresh! - c.v!).toBe(c.rise);
      expect(c.market! + c.own!).toBe(c.v);
      // The new share is calmer than the one it replaces.
      const [, now, old] = /only (\d+)%, against (\d+)%/.exec(s.prompt.text)!.map(Number) as [number, number, number];
      expect(now).toBeLessThan(old);
      seen.add(JSON.stringify(s.prompt.tables!.map((t) => t.rows.map((r) => r.slice(1)))));
    });
    expect(seen.size).toBeGreaterThan(40);
  });

  it('three shares: the printed betas and correlations can hold together', () => {
    sweep(unit(1), (s) => {
      const [shares, pairs] = [s.prompt.tables![0]!, s.prompt.tables![1]!];
      const [sd, beta] = [3, 4].map((i) => shares.rows.map((r) => flat(r[i]!))) as [number[], number[]];
      const [a, b, c] = pairs.rows.map((r) => flat(r[1]!)) as [number, number, number];
      const market = Number(/The market has a standard deviation of (\d+)%/.exec(s.prompt.text)![1]) ** 2;
      const m = [[1, a, b], [a, 1, c], [b, c, 1]].map((r, i) => [...r.map((x, j) => x * sd[i]! * sd[j]!), beta[i]! * market]);
      expect(possible([...m, [...beta.map((x) => x * market), market]])).toBe(true);
    });
  });

  it('five years: averages are whole, and the two holders always get different answers', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      for (const i of [1, 2, 3]) {
        const x = s.prompt.tables![0]!.rows.map((r) => flat(r[i]!));
        const m = x.reduce((a, b) => a + b, 0) / 5;
        expect(Number.isInteger(m)).toBe(true);
        expect(x.reduce((a, b) => a + (b - m) ** 2, 0) / 5).toBeCloseTo([c.v0!, c.v1!, c.vm!][i - 1]!, 9);
        expect(Math.min(...x)).toBeGreaterThan(-60);
      }
      expect(c.m0! + c.o0!).toBe(c.v0);
      seen.add(JSON.stringify(s.prompt.tables![0]!.rows));
    });
    expect(seen.size).toBeGreaterThan(100);
  });

  it('two plans: the bills always calm more, and the new share helps at times and harms at times', () => {
    const verdicts = { less: 0, harm: 0 };
    sweep(unit(3), (s) => {
      const c = values(s);
      expect(c.one!).toBeLessThan(c.two!);
      const rows = s.answer[2]!.tables![0]!.rows.map((r) => r.slice(1).map(flat));
      expect(rows.map((r) => r[3])).toEqual([c.total, c.one, c.two]);
      rows.forEach((r) => {
        expect(r[1]! + r[2]!).toBe(r[3]);
        expect(r[4]).toBeCloseTo(Math.sqrt(r[3]!), 1);
      });
      if (c.two! < c.total!) verdicts.less++; else verdicts.harm++;
      expect(all(s).includes('does not help at all')).toBe(c.two! > c.total!);
    });
    expect(Math.min(verdicts.less, verdicts.harm)).toBeGreaterThan(30);
  });

  it('claims: the figures in the answers are right', () => {
    expect(1.4 * 0.7).toBeCloseTo(0.98, 9);
    expect(Math.sqrt(0.98) - 1).toBeCloseTo(-0.01, 3);
    expect(Math.sqrt(20 ** 2 - 16 ** 2)).toBe(12);
  });
});

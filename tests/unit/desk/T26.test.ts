import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T26';
import type { DeskSheet } from '@/desk/types';
import { length, spare, type Work } from '../content/T24.kit';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const num = (s: string) => Number(s.replace(/[^\d]/g, ''));
const first = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).join(' | '));
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
/** Share of the normal curve below z, by adding up thin strips under it. */
const below = (z: number) => {
  const steps = 4000;
  const h = (z + 8) / steps;
  let sum = 0;
  for (let i = 0; i < steps; i += 1) sum += (Math.exp(-((-8 + (i + 0.5) * h) ** 2) / 2) / Math.sqrt(2 * Math.PI)) * h;
  return sum;
};
interface Guess { id: string; before: string[]; o: number; m: number; p: number }
const guesses = (s: DeskSheet): Guess[] => {
  const t = s.prompt.tables![0]!;
  const c = t.head.indexOf('Optimistic');
  return t.rows.map((r) => ({ id: r[0]!, before: c === 1 || r[1] === 'None' ? [] : r[1]!.split(', '), o: Number(r[c]), m: Number(r[c + 1]), p: Number(r[c + 2]) }));
};
const mean = (g: Guess) => (g.o + 4 * g.m + g.p) / 6;
const spread = (gs: readonly Guess[]) => gs.reduce((a, g) => a + (g.p - g.o) ** 2, 0) / 36;
const sum = (gs: readonly Guess[]) => gs.reduce((a, g) => a + mean(g), 0);

describe('answers hold together over many seeds', () => {
  it('network: critical path, chance and promise', () => sweep(unit(1), (s) => {
    const gs = guesses(s);
    const ws: Work[] = gs.map((g) => ({ id: g.id, before: g.before, time: mean(g) }));
    const tight = gs.filter((g) => spare(ws, g.id) === 0);
    const v = values(s);
    expect(v.length).toBe(length(ws));
    expect(v.variance).toBe(spread(tight));
    const date = Number(/an end within (\d+)/.exec(s.prompt.text)![1]);
    expect(v.chance).toBe(Math.round(100 * below((date - v.length!) / v.sd!)));
    const level = Number(/at least (\d+)%/.exec(s.prompt.text)![1]);
    // The date keeps what it promises, and one unit less would not.
    expect(100 * below((v.promise! - v.length!) / v.sd!)).toBeGreaterThanOrEqual(level);
    expect(100 * below((v.promise! - 1 - v.length!) / v.sd!)).toBeLessThan(level);
  }));

  it('penalty: the decision follows from the two averages', () => sweep(unit(2), (s) => {
    const gs = guesses(s);
    const v = values(s);
    const [, id, sure, cost] = /do activity ([A-F]) in exactly (\d+) .* for (₹ [\d,]+) more/.exec(s.prompt.text)!;
    const x = gs.find((g) => g.id === id)!;
    expect(mean(x)).toBe(Number(sure));
    expect(v.length).toBe(sum(gs));
    const date = Number(/more than (\d+) (?:days|weeks)/.exec(s.prompt.text)![1]);
    const amount = num(/penalty of (₹ [\d,]+)/.exec(s.prompt.text)![1]!);
    const late = (sd: number) => (Math.round((1 - below((date - v.length!) / sd)) * 1e4) / 1e4) * amount;
    expect(v.sd).toBe(Math.sqrt(spread(gs)));
    expect(v.later).toBe(Math.sqrt(spread(gs.filter((g) => g !== x))));
    expect(v.before!).toBeCloseTo(late(v.sd!), 0);
    expect(v.after!).toBeCloseTo(late(v.later!), 0);
    expect(v.total).toBe(v.after! + num(cost!));
    expect(all(s)).toContain(v.total! < v.before! ? 'The firm should accept.' : 'The firm should decline.');
  }));

  it('penalty: both decisions come up', () => {
    const yes = Array.from({ length: 60 }, (_, i) => all(deskSheet(unit(2), i + 1))).filter((t) => t.includes('should accept')).length;
    expect(yes).toBeGreaterThan(12);
    expect(yes).toBeLessThan(48);
  });

  it('two paths: the shorter one is the greater danger', () => sweep(unit(3), (s) => {
    const gs = guesses(s);
    const start = gs.findIndex((g, i) => i > 0 && g.before.length === 0);
    const [p, q] = [gs.slice(0, start), gs.slice(start)];
    for (const c of [p, q]) for (const [i, g] of c.entries()) expect(g.before).toEqual(i === 0 ? [] : [c[i - 1]!.id]);
    const v = values(s);
    expect([v.first, v.second]).toEqual([sum(p), sum(q)]);
    const date = Number(/finished within (\d+)/.exec(s.prompt.text)![1]);
    const [a, b] = [p, q].map((c) => below((date - sum(c)) / Math.sqrt(spread(c)))) as [number, number];
    expect(v.first!).toBeGreaterThan(v.second!);
    expect(a - b).toBeGreaterThan(0.045);
    expect([v.one, v.two]).toEqual([Math.round(100 * a), Math.round(100 * b)]);
    expect(Math.abs(v.both! - 100 * a * b)).toBeLessThan(0.51);
  }));
});

describe('worked by hand from the printed figures', () => {
  it('network', () => {
    const s = deskSheet(unit(1), 5);
    expect(first(s)).toEqual(['None | 2 | 8 | 14', 'A | 3 | 12 | 15', 'A | 9 | 15 | 21', 'B | 4 | 13 | 16', 'C, D | 10 | 16 | 22']);
    expect(s.prompt.text).toMatch(/an end within 45 days.*\n.*at least 95%\? For 95%, z is 1\.65/);
    // Times 8, 11, 15, 12, 16; A-B-D-E 47. Four ranges of 12: 4 × 4. z = −0.5: 0.5 − 0.1915. 47 + 6.6 = 53.6.
    expect(values(s)).toEqual({ length: 47, variance: 16, sd: 4, chance: 31, promise: 54 });
  });

  it('penalty', () => {
    const s = deskSheet(unit(2), 5);
    expect(first(s)).toEqual(['5 | 20 | 29', '8 | 14 | 26']);
    expect(s.prompt.text).toMatch(/more than 36 weeks, a fixed penalty of ₹ 8,90,000/);
    expect(s.prompt.text).toMatch(/activity B in exactly 15 weeks, for ₹ 19,000 more/);
    // 19 + 15. √(16 + 9). z 0.4: 0.3446 × 8,90,000. Without B: 4, z 0.5: 0.3085 × 8,90,000. Plus 19,000.
    expect(values(s)).toEqual({ length: 34, sd: 5, before: 306694, later: 4, after: 274565, total: 293565 });
  });

  it('two paths', () => {
    const s = deskSheet(unit(3), 5);
    expect(first(s)).toEqual(['None | 8 | 11 | 14', 'A | 6 | 9 | 12', 'B | 6 | 9 | 12', 'C | 6 | 9 | 12', 'None | 6 | 12 | 18', 'E | 2 | 5 | 26', 'F | 9 | 15 | 33']);
    expect(s.prompt.text).toContain('finished within 40 weeks');
    // 11 + 27 = 38, deviation 2, z 1. 12 + 8 + 17 = 37, √(4 + 16 + 16) = 6, z 0.5. 0.8413 × 0.6915 = 0.5818.
    expect(values(s)).toEqual({ first: 38, second: 37, spread: 6, one: 84, two: 69, both: 58 });
  });
});

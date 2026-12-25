import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T15';
import type { DeskSheet } from '@/desk/types';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T15.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const plans = (size: number): number[][] => (size === 1 ? [[0]] : plans(size - 1).flatMap((p) => Array.from({ length: size }, (_, i) => [...p.slice(0, i), size - 1, ...p.slice(i)])));
const FOUR = plans(4);
const FIVE = plans(5);
const numbers = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number));
/** Every table of the method: no figure below nil, a zero wherever it must be, and the last one gives the plan. */
const lastTable = (s: DeskSheet, part: number) => {
  const ts = s.answer.flatMap((a) => a.tables ?? []).filter((t) => /^After/.test(t.caption!));
  const cut = ts.map((t) => t.caption).lastIndexOf('After the row operation');
  const mine = part === 1 || cut === 0 ? (cut === 0 ? ts : ts.slice(0, cut)) : ts.slice(cut);
  for (const t of mine) for (const r of t.rows) for (const c of r.slice(1)) expect(c).toMatch(/^(\d+|M)$/);
  return mine.at(-1)!.rows.map((r) => r.slice(1).map((c) => (c === 'M' ? Infinity : Number(c))));
};
const zeros = (t: number[][], ps: number[][]) => ps.filter((p) => p.every((c, r) => t[r]![c] === 0));

describe('every plan is tried', () => {
  it('hours: both plans are the only best ones, and the last tables show them', () => sweep(unit(2), (s) => {
    const t = numbers(s);
    const [name, col] = /that \w+ ([A-D]) .*? (\d), so this pair/.exec(s.prompt.text)!.slice(1);
    const [r, c] = ['ABCD'.indexOf(name!), Number(col) - 1];
    const sums = FOUR.map((p) => ({ p, z: add(p.map((j, i) => t[i]![j]!)) })).sort((a, b) => a.z - b.z);
    expect(sums[0]!.z).toBe(values(s).z);
    expect(sums[1]!.z).toBeGreaterThan(sums[0]!.z);
    expect(sums[0]!.p[r]).toBe(c);
    const rest = sums.filter((x) => x.p[r] !== c);
    expect(rest[0]!.z).toBe(values(s).z2);
    expect(rest[1]!.z).toBeGreaterThan(rest[0]!.z);
    expect(zeros(lastTable(s, 1), FOUR)).toEqual([sums[0]!.p]);
    expect(zeros(lastTable(s, 2), FOUR)).toEqual([rest[0]!.p]);
    for (const x of [sums[0]!, rest[0]!]) expect(all(s)).toContain(x.p.map((j, i) => `${'ABCD'[i]}–${j + 1}`).join(', '));
  }));

  it('sales: the best plan is the only one, and the one left over is named', () => {
    const free = new Set<string>();
    sweep(unit(3), (s) => {
      const t = numbers(s).map((r) => [...r, 0]);
      const sums = FIVE.map((p) => ({ p, z: add(p.map((j, i) => t[i]![j]!)) })).sort((a, b) => b.z - a.z);
      expect(sums[0]!.z).toBe(values(s).z);
      expect(sums[1]!.z).toBeLessThan(sums[0]!.z);
      expect(zeros(lastTable(s, 1), FIVE)).toEqual([sums[0]!.p]);
      const name = 'ABCDE'[sums[0]!.p.indexOf(4)]!;
      expect(all(s)).toContain(`**${name}** gets the dummy`);
      free.add(name);
    });
    expect(free.size).toBe(5);
  });

  it('points: the changed job goes up now and then, and down now and then', () => {
    const seen = { up: 0, down: 0 };
    sweep(unit(1), (s) => { seen[values(s).new! > values(s).px! ? 'up' : 'down'] += 1; });
    expect(Math.min(seen.up, seen.down), JSON.stringify(seen)).toBeGreaterThan(10);
  });

  it('round trips: the assignment is in two parts, and all six round trips are longer', () => sweep(unit(5), (s) => {
    const t = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => (c === '—' ? Infinity : Number(c))));
    const sums = FOUR.map((p) => ({ p, z: add(p.map((j, i) => t[i]![j]!)) })).sort((a, b) => a.z - b.z);
    expect(sums[0]!.z).toBe(values(s).legs);
    expect(sums[1]!.z).toBeGreaterThan(sums[0]!.z);
    expect(sums[0]!.p.every((j, i) => sums[0]!.p[j] === i)).toBe(true);
    const single = sums.filter(({ p }) => p[0] !== 0 && p[p[0]!] !== 0 && p[p[p[0]!]!] !== 0 && p[p[p[p[0]!]!]!] === 0);
    expect(single).toHaveLength(6);
    expect(single[0]!.z).toBe(values(s).round);
    expect(single[1]!.z).toBeGreaterThan(single[0]!.z);
    expect(single.map((x) => x.z)).toContain(values(s).near);
    expect(zeros(lastTable(s, 1), FOUR)).toEqual([sums[0]!.p]);
  }));

  it('theory: a small firm and a large one get different advice', () => {
    const seen = new Set<boolean>();
    sweep(unit(4), (s) => {
      const few = /Ranking by several judges/.test(all(s));
      expect(/(nine|seven) different jobs/.test(s.prompt.text)).toBe(few);
      seen.add(few);
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('points', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['50 | 1 | 5 | 2 | 4', '15 | 3 | 2 | 5 | 2', '25 | 1 | 4 | 4 | 2', '10 | 3 | 2 | 4 | 2']);
    expect(s.prompt.text).toMatch(/₹ 13,000 a month .* ₹ 23,000 .*effort falls from 5 to 3, .* rises from 4 to 5/s);
    // 100 + 75 + 100 + 40; 200 + 30 + 50 + 20; 10,000 ÷ (400 − 150); then 30 points less and 25 more.
    expect(values(s)).toEqual({ x: 315, y: 300, rate: 40, px: 13_000 + 165 * 40, py: 13_000 + 150 * 40, new: 19_600 - 200 });
  });

  it('hours', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['22 | 17 | 17 | 6', '15 | 17 | 17 | 15', '16 | 24 | 6 | 22', '13 | 28 | 8 | 26']);
    // A–4, B–2, C–3, D–1: 6 + 17 + 6 + 13. Without B–2: A–2, B–4, C–3, D–1: 17 + 15 + 6 + 13.
    expect(values(s)).toEqual({ a: 1, z: 42, cost: 42 * 140, z2: 51, more: 9 * 140 });
  });
});

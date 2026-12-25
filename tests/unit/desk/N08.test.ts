import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N08';
import type { DeskSheet } from '@/desk/types';
import { brings, prove, turn } from '../content/N08.kit';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace('−', '-').replace(/[₹%,*\s]/g, ''));
const grid = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const names = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r[0]!);
const heads = (s: DeskSheet) => s.prompt.tables![0]!.head.slice(1);
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const lows = (m: number[][]) => m.map((r) => Math.min(...r));
const highs = (m: number[][]) => turn(m).map((c) => Math.max(...c));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    });
  });

  it('negative figures stand in brackets after a sign, and slips go back into the box', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [all(s), ...tables(s).flatMap((x) => x.rows.flat())]) expect(t, u.id).not.toMatch(/[−×+÷] −\d/);
    });
    sweep(unit(1), (s) => expect(all(s)).toContain('each slip goes back after the draw'), 5);
  });

  it('season: both mixes hold against every single answer, and the plays are whole', () => sweep(unit(1), (s) => {
    const [m, c] = [grid(s), values(s)];
    const p = prove(m);
    const plays = read(s, /has (\d+) plays/);
    expect(c.low).toBe(Math.max(...lows(m)));
    expect(c.high).toBe(Math.min(...highs(m)));
    expect(c.low! < p.value && p.value < c.high!).toBe(true);
    expect(c.first).toBeCloseTo(p.rows[0]! * plays, 9);
    expect(c.value).toBeCloseTo(p.value * 1000, 6);
    expect(c.season).toBeCloseTo(p.value * 1000 * plays, 5);
    expect(c.more).toBeCloseTo((p.value - c.low!) * 1000 * plays, 5);
    const shares = s.answer[1]!.tables![0]!.rows.map((r) => num(r[2]!) / 100);
    [...p.rows, ...p.cols].forEach((x, i) => expect(shares[i]).toBeCloseTo(x, 9));
  }));

  it('wage dispute: the mixes hold against all four choices of the full table', () => sweep(unit(2), (s) => {
    const [m, c] = [grid(s), values(s)];
    const p = prove(turn(m));
    const [workers, days] = [read(s, /its ([\d,]+) /), read(s, /year of (\d+)/)];
    expect([c.low, c.high]).toEqual([Math.max(...lows(turn(m))), Math.min(...m.map((r) => Math.max(...r)))]);
    expect(c.year).toBeCloseTo(p.value * workers * days, 4);
    expect(c.saved).toBeCloseTo((c.high! - p.value) * workers * days, 4);
    const [move, offer] = [/move “(.+?)”/, /offer “(.+?)”/].map((re, i) => re.exec(s.checkpoints[2 + i]!.label)![1]!) as [string, string];
    expect(c.union! / 100).toBeCloseTo(p.rows[heads(s).indexOf(move)]!, 9);
    expect(c.share! / 100).toBeCloseTo(p.cols[names(s).indexOf(offer)]!, 9);
    // The offers named as useless are those with no share, and the fixed offer is the one with the lowest high.
    const never = names(s).filter((_, i) => p.cols[i] === 0);
    expect(never).toHaveLength(2);
    expect(all(s)).toContain(`${never.join(' and ')} should not be offered at all`);
    expect(all(s)).toContain(`the fixed offer ${names(s)[m.findIndex((r) => Math.max(...r) === c.high)]} limits`);
    // Dominance: each line goes for a line that is still there and better in each place that is still there.
    let [rows, cols] = [[0, 1, 2, 3], [0, 1, 2, 3]];
    for (const l of s.answer[2]!.text.split('\n').filter((x) => /^\d\. /.test(x))) {
      const [, kind, gone, by] = /^\d\. (Move|Offer) of the \w+ \*\*(.+?)\*\* .+? as \*\*(.+?)\*\*/.exec(l)!;
      const row = kind === 'Move';
      const list = row ? heads(s) : names(s);
      const [g, b] = [list.indexOf(gone!), list.indexOf(by!)];
      expect(row ? rows : cols).toEqual(expect.arrayContaining([g, b]));
      for (const o of row ? cols : rows) expect(row ? m[o]![b]! - m[o]![g]! : m[g]![o]! - m[b]![o]!, l).toBeGreaterThan(0);
      if (row) rows = rows.filter((x) => x !== g); else cols = cols.filter((x) => x !== g);
    }
    expect([rows.length, cols.length]).toEqual([2, 2]);
  }));

  it('two rows by graph: heights of the lines, the pair that meets, and the rest above it', () => sweep(unit(3), (s) => {
    const [m, c] = [grid(s), values(s)];
    const p = prove(m);
    expect(c.share! / 100).toBeCloseTo(p.rows[0]!, 9);
    expect(c.value).toBeCloseTo(p.value * 1000, 6);
    expect(c.year).toBeCloseTo(p.value * 1000 * read(s, /in (\d+) weeks/), 4);
    const mine = heads(s).findIndex((h) => s.checkpoints[3]!.label.includes(`“${h}”`));
    expect(c.theirs! / 100).toBeCloseTo(p.cols[mine]!, 9);
    for (const r of s.answer[1]!.tables![0]!.rows) {
      const k = num(r[0]!) / 100;
      const h = brings(m, [k, 1 - k]);
      h.forEach((x, i) => expect(num(r[i + 1]!)).toBeCloseTo(x, 9));
      expect(num(r.at(-1)!)).toBeCloseTo(Math.min(...h), 9);
    }
    const used = heads(s).filter((_, j) => p.cols[j]! > 0);
    expect(s.answer[2]!.text).toContain(`**${used[0]}** and **${used[1]}** meet`);
    brings(m, p.rows).forEach((h, j) => { if (p.cols[j] === 0) expect(h).toBeGreaterThan(p.value + 1e-9); });
  }));

  it('two columns by graph: the side that pays holds its loss to the value', () => sweep(unit(4), (s) => {
    const [m, c] = [grid(s), values(s)];
    const p = prove(m);
    expect(c.high).toBe(Math.min(...highs(m)));
    // “The better fixed choice” is one, not two.
    expect(highs(m)[0]).not.toBe(highs(m)[1]);
    expect(c.share! / 100).toBeCloseTo(p.cols[0]!, 9);
    expect(c.value).toBeCloseTo(p.value * 1000, 6);
    expect(c.saved).toBeCloseTo((c.high! - p.value) * 12000, 4);
    expect(c.half).toBeCloseTo(Math.max(...m.map((r) => (r[0]! + r[1]!) / 2)) * 1000, 6);
    const used = names(s).filter((_, i) => p.rows[i]! > 0);
    expect(s.answer[2]!.text).toContain(`**${used[0]}** and **${used[1]}** meet`);
  }));

  it('linear programme: shares hold on the rows, and the rival has shares that hold the value down', () => {
    const games = new Set<string>();
    sweep(unit(5), (s) => {
      const [m, c] = [grid(s), values(s)];
      games.add(m.flat().sort((a, b) => a - b).join());
      const xs = [...s.prompt.text.matchAll(/= (\d+)\/(\d+)/g)].map((x) => Number(x[1]) / Number(x[2]));
      const shares = xs.map((x) => x * c.big!);
      expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      const v = c.big! - c.k!;
      for (const g of brings(m, shares)) expect(g).toBeCloseTo(v, 9);
      // Duality: some mix of the columns in whole tenths costs exactly the value against every row.
      const tenths = Array.from({ length: 121 }, (_, n) => [Math.floor(n / 11), n % 11]).filter(([a, b]) => a! + b! <= 10).map(([a, b]) => [a! / 10, b! / 10, (10 - a! - b!) / 10]);
      expect(tenths.some((q) => brings(turn(m), q).every((x) => Math.abs(x - v) < 1e-9))).toBe(true);
      expect(Math.min(...m.flat()) + c.k!).toBe(1);
      // No dominance, not even by an average.
      for (const lines of [m, turn(m).map((r) => r.map((x) => -x))]) lines.forEach((x, i) => {
        const [a, b] = lines.filter((_, k) => k !== i) as [number[], number[]];
        for (const y of [a, b, a.map((q, k) => (q + b[k]!) / 2)]) expect(y.every((q, k) => q >= x[k]!)).toBe(false);
      });
      const weeks = read(s, /in (\d+) weeks/);
      expect([c.total, c.more]).toEqual([v * weeks, (v - Math.max(...lows(m))) * weeks]);
      // Each printed constraint reaches exactly 1 with the printed unknowns.
      for (const l of s.answer[2]!.text.split('\n').filter((x) => x.includes('≥ 1 '))) {
        const sum = [...l.matchAll(/(\d*)x([₁₂₃])/g)].reduce((t, x) => t + (x[1] === '' ? 1 : Number(x[1])) * xs['₁₂₃'.indexOf(x[2]!)]!, 0);
        expect(sum, l).toBeCloseTo(1, 9);
      }
    });
    expect(games.size).toBeGreaterThan(9);
  });
});

import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N03';
import type { DeskSheet } from '@/desk/types';
import { aimIn, bestOf, figuresOf, printedOnes, rowsIn, uses, type Row } from '../content/N01.kit';
import { behind, faultsOf, gridOf, type Grid } from '../content/N02.kit';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const X = ['x₁', 'x₂', 'x₃'];
const Y = ['y₁', 'y₂', 'y₃'];
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const plain = (s: string) => Number(s.replace(/[₹,*\s]/g, ''));
const read = (s: DeskSheet, re: RegExp) => plain(re.exec(s.prompt.text)![1]!);
const cells = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain));
const row = (takes: number[], sense: Row['sense'], rhs: number): Row => ({ takes, sense, rhs });
const raise = (rows: Row[], i: number, by: number) => rows.map((r, k) => (k === i ? { ...r, rhs: r.rhs + by } : r));
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
/** Lines of the dual as printed in the answer, with the figures of its objective. */
const dualIn = (s: DeskSheet, n: number) => {
  const part = all(s).split(/\*\*(?:The dual|Dual):\*\*/)[1]!;
  const worth = figuresOf(/W = ([^\n]+?),? with/.exec(part)![1]!.replace(/(\d),(\d{3})/g, '$1$2'), Y.slice(0, n));
  return { worth, rows: rowsIn(part.split('≥ 0')[0]!.replace(/, y₂.*/g, ''), Y.slice(0, n)).filter((r) => r.rhs > 0) };
};
const near = (a: number[], b: number[]) => { expect(a).toHaveLength(b.length); a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 4)); };

describe('N03 written units, worked again from the printed figures', () => {
  it('tables have at most seven columns and are whole, and signs do not meet', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) {
        expect(t.head.length, u.id).toBeLessThanOrEqual(7);
        if (t.head[0]!.startsWith('Basis')) expect(faultsOf(gridOf(t)), u.id).toEqual([]);
      }
      expect(all(s), u.id).not.toMatch(/[−×+÷] −\d/);
    }, 60);
  });

  it('offer: plan and prices by all corners, the printed dual has the same value, and the hours taken are the best number', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const head = s.prompt.text.split('\n\n')[0]!;
      const [rows, worth] = [rowsIn(head, X.slice(0, 2)), aimIn(head, X.slice(0, 2)).worth];
      const z = (r: Row[]) => bestOf(r, worth, 'max').value;
      const base = z(rows);
      const g = gridOf(s.prompt.tables![0]!);
      expect(g.z).toBeCloseTo(base, 4);
      const names = [...head.matchAll(/\((\S+) hours\)/g)].map((m) => m[1]!);
      const i = names.indexOf(/For which (\S+) hours/.exec(s.prompt.text)![1]!);
      const p = [0, 1, 2].map((r) => Math.round((z(raise(rows, r, 0.01)) - base) * 100));
      expect(p[i]).toBe(c.y);
      const dual = dualIn(s, 3);
      expect(dual.worth).toEqual(rows.map((r) => r.rhs));
      expect(dual.rows).toHaveLength(2);
      expect(bestOf(dual.rows, dual.worth, 'min').value).toBeCloseTo(base, 4);
      expect(uses(dual.worth, p)).toBeCloseTo(base, 4);
      // The price just inside and just outside both ends.
      const slope = (d: number) => (z(raise(rows, i, d + 0.01)) - z(raise(rows, i, d))) * 100;
      const [lo, hi] = [c.low! - rows[i]!.rhs, c.high! - rows[i]!.rhs];
      expect(slope(lo)).toBeCloseTo(c.y!, 2);
      expect(slope(hi - 0.01)).toBeCloseTo(c.y!, 2);
      expect(Math.abs(slope(hi) - c.y!)).toBeGreaterThan(0.5);
      expect(Math.abs(slope(lo - 0.01) - c.y!)).toBeGreaterThan(0.01);
      const rate = read(s, /hours at ₹ ([\d,]+) an hour on top/);
      const net = Array.from({ length: read(s, /up to (\d+) further/) + 1 }, (_, e) => z(raise(rows, i, e)) - base - e * rate);
      expect(Math.max(...net)).toBeCloseTo(c.net!, 4);
      expect(net[c.take!]).toBeCloseTo(c.net!, 4);
      // The new product as a third column of the problem.
      const h = /take (\d+) \S+, (\d+) \S+ and (\d+) /.exec(s.prompt.text)!.slice(1).map(Number);
      const with3 = bestOf(rows.map((r, k) => ({ ...r, takes: [...r.takes, h[k]!] })), [...worth, read(s, /bring a contribution of ₹ ([\d,]+)/)], 'max').value;
      const add = all(s).includes(', and add the ');
      expect(add).toBe(with3 > base + 1e-6);
      seen.add(add);
    });
    expect(seen.size).toBe(2);
  });

  it('contract: the plan over all corners, the free price by one piece more, and both signs of it', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [c, t] = [values(s), cells(s)];
      const [K, H, d] = [read(s, /exactly (\d+) pieces/), read(s, /There are ([\d,]+) /), read(s, /would like (\d+) pieces/)];
      const rows = [row(t.map((r) => r[0]!), '<=', H), row([1, 1, 1], '=', K)];
      const worth = t.map((r) => r[1]!);
      const best = bestOf(rows, worth, 'max');
      expect(best.at).toHaveLength(1);
      const used = best.at[0]!.map((v, j) => ({ v, a: t[j]![0]! })).filter((u) => u.v > 1e-6).sort((p, q) => q.a - p.a);
      near(used.map((u) => u.v), [c.xb!, c.xs!]);
      expect(c.z).toBeCloseTo(best.value, 4);
      const z = (h: number, k: number) => bestOf([row(rows[0]!.takes, '<=', h), row([1, 1, 1], '=', k)], worth, 'max').value;
      expect(c.y1).toBeCloseTo((z(H + 0.01, K) - best.value) * 100, 2);
      const y2 = Math.round((z(H, K + 0.01) - best.value) * 100);
      expect(c.y2).toBe(Math.abs(y2));
      expect(c.change).toBeCloseTo(Math.abs(z(H, K + d) - best.value), 4);
      expect(all(s).includes(`**${y2 < 0 ? '−' : ''}₹ ${Math.abs(y2)}**`)).toBe(true);
      expect(all(s).includes('**Advice:** agree')).toBe(y2 > 0);
      const dual = dualIn(s, 2);
      expect(dual.worth).toEqual([H, K]);
      for (const l of dual.rows) expect(uses(l.takes, [c.y1!, y2])).toBeGreaterThanOrEqual(l.rhs - 1e-9);
      expect(uses(dual.worth, [c.y1!, y2])).toBeCloseTo(best.value, 4);
      seen.add(y2 > 0);
    });
    expect(seen.size).toBe(2);
  });

  it('through the dual: the cheapest corner of the problem itself, before and after the higher need', () => sweep(unit(3), (s) => {
    const [c, t] = [values(s), cells(s)];
    const [p, q, least] = t as [number[], number[], number[]];
    const rows = (d: number, j: number) => [0, 1, 2].map((r) => row([p[r]!, q[r]!], '>=', least[r]! + (r === j ? d : 0)));
    const worth = [p[3]!, q[3]!];
    const best = bestOf(rows(0, -1), worth, 'min');
    expect(best.at).toHaveLength(1);
    near(best.at[0]!, [c.x1!, c.x2!]);
    expect(c.cost).toBeCloseTo(best.value, 4);
    const j = s.prompt.tables![0]!.head.map((h) => h.toLowerCase()).indexOf(/need for (\S+) rises/.exec(s.prompt.text)![1]!) - 1;
    const later = bestOf(rows(read(s, /rises by (\d+) units/), j), worth, 'min');
    expect(c.later).toBeCloseTo(later.value, 4);
    const told = /to ([\d,/]+) kg and ([\d,/]+) kg\.$/.exec(all(s))!.slice(1).map((v) => { const [a, b] = v.replace(/,/g, '').split('/').map(Number); return a! / (b ?? 1); });
    near(told, later.at[0]!);
    const last = gridOf(s.answer.flatMap((a) => a.tables ?? []).at(-1)!);
    expect(last.index.every((v) => v <= 1e-9)).toBe(true);
    expect(last.z).toBeCloseTo(best.value, 4);
  }));

  it('claims: each one judged by solving the changed problem; all four mixtures of judgements come up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const [c, g] = [values(s), gridOf(s.prompt.tables![0]!)];
      const goods = /makes (\S+) \(x₁\), (\S+) \(x₂\) and (\S+) \(x₃\)/.exec(s.prompt.text)!.slice(1);
      const which = (w: string) => goods.findIndex((x) => x.slice(0, 3) === w.slice(0, 3));
      const cut = /cut the price of a (\S+) by ₹ (\d+)\. .+ would pay ₹ ([\d,]+)/.exec(s.prompt.text)!;
      const up = /raise the price of a (\S+) by ₹ (\d+)/.exec(s.prompt.text)!;
      const move = /move (\d+) hours from (\S+) to (\S+),/.exec(s.prompt.text)!;
      const [j, out] = [which(cut[1]!), which(up[1]!)];
      const z = (grid: Grid, k: number, by: number, rows = behind(grid).rows) => bestOf(rows, grid.cj.map((v, n) => (n === k ? v + by : v)), 'max');
      const base = z(g, 0, 0);
      const same = (by: number) => { const b = z(g, j, by); return b.at.some((p) => p.every((v, n) => Math.abs(v - base.at[0]![n]!) < 1e-6)); };
      const low = c.low! - g.cj[j]!;
      expect([same(low), same(low - 0.5)]).toEqual([true, false]);
      expect(c.loss).toBeCloseTo(base.value - z(g, j, -Number(cut[2])).value, 4);
      expect(c.net).toBeCloseTo(Math.abs(plain(cut[3]!) - c.loss!), 6);
      const need = c.need! - g.cj[out]!;
      expect(z(g, out, need).value).toBeCloseTo(base.value, 4);
      expect(z(g, out, need + 1).value).toBeGreaterThan(base.value + 1e-6);
      const names = /slacks of the (\S+) and the (\S+) hours/.exec(s.conventions.join(' '))!.slice(1);
      const col = (d: string) => g.names.indexOf(['s₁', 's₂'][names.indexOf(d)]!);
      const moved = behind(g).rows.map((r) => ({ ...r, rhs: r.rhs + Number(move[1]) * (r.takes[col(move[3]!)]! - r.takes[col(move[2]!)]!) }));
      expect(c.gain).toBeCloseTo(z(g, 0, 0, moved).value - base.value, 4);
      const says = [all(s).includes('**Accept proposal one**'), all(s).includes('**Follow proposal two**')];
      expect(says).toEqual([plain(cut[3]!) > c.loss!, Number(up[2]) > need]);
      seen.add(says.join());
    });
    expect(seen.size).toBe(4);
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const u of units) sweep(u, (s, seed) => expect(printedOnes(s), `${u.id} ${seed}`).toEqual([]));
  });

  it('offer: after the range an hour is worth nothing in some sheets and something in others', () => {
    let some = 0;
    sweep(unit(1), (s) => { if (all(s).includes('it brings only ₹')) some += 1; }, 100);
    expect(some).toBeGreaterThan(30);
    expect(some).toBeLessThan(70);
  });
});

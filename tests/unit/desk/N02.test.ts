import { describe, expect, it } from 'vitest';
import type { Table } from '@/content/types';
import { units } from '@/desk/P16/N02';
import { simplexIn } from '@/desk/P16/N02.kit';
import type { DeskSheet } from '@/desk/types';
import { aimIn, bestOf, figuresOf, printedOnes, rowsIn, uses, type Row } from '../content/N01.kit';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const BIG = 1e7;
const NAMES = ['x₁', 'x₂'];
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const plain = (s: string) => Number(s.replace(/[₹,\s]/g, ''));
const read = (s: DeskSheet, re: RegExp) => plain(re.exec(s.prompt.text)![1]!);
const row = (takes: number[], sense: Row['sense'], rhs: number): Row => ({ takes, sense, rhs });
/** A printed cell as a number, with M as a very large one: '−5M/6 + 55/6', '7/3', '1,240'. */
function cell(text: string): number {
  const t = text.replace('Z = ', '').replace(/,/g, '').replace(/−/g, '-').replace(/\s/g, '');
  return (t.match(/[+-]?[^+-]+/g) ?? []).reduce((sum, part) => {
    const m = /^([+-]?)(\d*)(M?)(?:\/(\d+))?$/.exec(part);
    if (!m) throw new Error(`cannot read ${text}`);
    return sum + ((m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2])) * (m[3] ? BIG : 1)) / Number(m[4] ?? 1);
  }, 0);
}
interface Grid { names: string[]; basis: string[]; cb: number[]; cj: number[]; rows: number[][]; rhs: number[]; index: number[]; z: number }
function grid(t: Table): Grid {
  const body = t.rows.slice(1, -1);
  const heads = body.map((r) => /^(\S+) \((.+)\)$/.exec(r[0]!)!);
  const last = t.rows.at(-1)!;
  return {
    names: t.head.slice(1, -1), basis: heads.map((h) => h[1]!), cb: heads.map((h) => cell(h[2]!)), cj: t.rows[0]!.slice(1, -1).map(cell),
    rows: body.map((r) => r.slice(1, -1).map(cell)), rhs: body.map((r) => cell(r.at(-1)!)), index: last.slice(1, -1).map(cell), z: cell(last.at(-1)!),
  };
}
/** Every table must agree with itself: unit columns, last row, total, and no quantity below nil. */
function check(g: Grid, id: string) {
  g.basis.forEach((b, i) => {
    const j = g.names.indexOf(b);
    if (j >= 0) expect(g.rows.map((r) => r[j]), id).toEqual(g.basis.map((_, k) => (k === i ? 1 : 0)));
    expect(g.rhs[i], id).toBeGreaterThanOrEqual(0);
  });
  g.names.forEach((_, j) => expect(Math.abs(g.cj[j]! - g.rows.reduce((z, r, i) => z + g.cb[i]! * r[j]!, 0) - g.index[j]!), id).toBeLessThan(1e-3));
  expect(Math.abs(g.rhs.reduce((z, v, i) => z + v * g.cb[i]!, 0) - g.z), id).toBeLessThan(1e-3);
}
const answerGrids = (s: DeskSheet) => simplexIn({ ...s, prompt: { text: '' } }).map(grid);
const plan = (g: Grid, n: number) => Array.from({ length: n }, (_, j) => { const i = g.basis.indexOf(`x${'₁₂₃'[j]}`); return i < 0 ? 0 : g.rhs[i]!; });
const near = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 4));

describe('N02 written units, worked again from the printed figures', () => {
  it('tables have at most seven columns and agree with themselves, and signs do not meet', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const g of answerGrids(s)) check(g, u.id);
      expect(all(s), u.id).not.toMatch(/[−×+÷] −\d/);
    }, 60);
  });

  it('wish: the last table is the best corner, with and without the wish; both kinds of advice come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [rows, z, c] = [rowsIn(s.prompt.text, NAMES), aimIn(s.prompt.text, NAMES).worth, values(s)];
      const [one, two] = [bestOf(rows, z, 'max'), bestOf(rows.slice(0, 2), z, 'max')];
      expect(one.at).toHaveLength(1);
      near(one.at[0]!, [c.x!, c.y!]);
      expect(c.z).toBeCloseTo(one.value, 4);
      expect(c.free).toBeCloseTo(two.value, 4);
      const grids = answerGrids(s);
      near(plan(grids.at(-2)!, 2), one.at[0]!);
      near(plan(grids.at(-1)!, 2), two.at[0]!);
      const accept = all(s).includes('**Advice:** accept');
      expect(accept).toBe(read(s, /at least (\d+)/) * read(s, /pay ₹ ([\d,]+)/) > two.value - one.value);
      seen.add(accept);
      // One more unit asked for costs what the answer says.
      const more = bestOf([...rows.slice(0, 2), { ...rows[2]!, rhs: rows[2]!.rhs + 1 }], z, 'max');
      expect(one.value - more.value).toBeCloseTo(plain(/cost a further ₹ ([\d,]+)/.exec(all(s))![1]!), 4);
    });
    expect(seen.size).toBe(2);
  });

  it('gaps: the filled table and the next one, against all corners of the same rows', () => sweep(unit(2), (s) => {
    const c = values(s);
    const t = simplexIn(s)[0]!;
    const fill = (v: string) => (v === 'p' ? String(c.p) : v === 'q' ? String(c.q) : v === 'Z = r' ? `Z = ${c.r}` : v);
    const g = grid({ ...t, rows: t.rows.map((r) => r.map(fill)) });
    check(g, 'gaps');
    const best = bestOf(g.rows.map((r, i) => row(r, '=', g.rhs[i]!)), g.cj, 'max');
    expect(best.at).toHaveLength(1);
    expect(c.best).toBeCloseTo(best.value, 4);
    near(plan(answerGrids(s)[0]!, 3), best.at[0]!.slice(0, 3));
    const last = answerGrids(s)[0]!;
    expect(last.index.every((v) => v <= 1e-9)).toBe(true);
    expect(last.index[t.rows[0]!.indexOf('p') - 1]).toBe(-c.loss!);
  }));

  it('batch: the cheapest corner, and the price from which the third material comes in', () => sweep(unit(3), (s) => {
    const body = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain));
    const [N, least, c] = [read(s, /exactly (\d+) kg/), read(s, /at least (\d+) units/), values(s)];
    const rows = [row([1, 1, 1], '=', N), row(body.map((r) => r[0]!), '>=', least * N)];
    const price = body.map((r) => r[1]!);
    const best = bestOf(rows, price, 'min');
    expect(best.at).toHaveLength(1);
    expect(c.cost).toBeCloseTo(best.value, 4);
    near(plan(answerGrids(s).at(-1)!, 3), best.at[0]!);
    near([c.one!, c.two!], best.at[0]!.filter((v) => v > 1e-9));
    const out = best.at[0]!.findIndex((v) => v < 1e-9);
    const at = (p: number) => bestOf(rows, price.map((v, j) => (j === out ? p : v)), 'min').value;
    expect(at(c.price!)).toBeCloseTo(best.value, 4);
    expect(at(c.price! - 1)).toBeLessThan(best.value - 1e-6);
  }));

  it('two best plans: both are best corners of the printed rows, and the mixture earns the same', () => sweep(unit(4), (s) => {
    const [g, c] = [grid(simplexIn(s)[0]!), values(s)];
    check(g, 'choice');
    const rows = g.rows.map((r, i) => row(r, '=', g.rhs[i]!));
    const best = bestOf(rows, g.cj, 'max');
    expect(best.at).toHaveLength(2);
    expect(best.value).toBeCloseTo(g.z, 4);
    const e = /: (\d+) for x₁, (\d+) for x₂ and (\d+) for x₃/.exec(s.prompt.text)!.slice(1).map(Number);
    near(best.at.map((p) => uses(e, p.slice(0, 3))).sort((a, b) => a - b), [c.now!, c.then!].sort((a, b) => a - b));
    const col = g.names.findIndex((x, j) => !g.basis.includes(x) && g.index[j] === 0);
    const K = read(s, /exactly (\d+) /);
    const fixed = bestOf([...rows, row(g.names.map((_, j) => (j === col ? 1 : 0)), '=', K)], g.cj, 'max');
    expect(fixed.value).toBeCloseTo(best.value, 4);
    expect(fixed.at[0]!.some((v) => Math.abs(v - c.mix!) < 1e-6)).toBe(true);
    // The advice names the plan with the lower use.
    const low = best.at.find((p) => Math.abs(uses(e, p.slice(0, 3)) - Math.min(c.now!, c.then!)) < 1e-6)!;
    near((/make ([^.]+)\./.exec(all(s).split('**Advice:**')[1]!)![1]!.match(/[\d,]+/g) ?? []).map(plain), low.slice(0, 3).filter((v) => v > 1e-9));
  }));

  it('contract: no corner keeps it, and the last table shows how much is missing; both ways out come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(5), (s) => {
      const [rows, z, c] = [rowsIn(s.prompt.text, NAMES), aimIn(s.prompt.text, NAMES).worth, values(s)];
      expect(bestOf(rows, z, 'max').at).toHaveLength(0);
      expect(c.made).toBeCloseTo(bestOf(rows.slice(0, 2), [0, 1], 'max').value, 6);
      expect(c.missing).toBe(rows[2]!.rhs - c.made!);
      const last = answerGrids(s).at(-1)!;
      expect(last.index.every((v) => v <= 1e-9)).toBe(true);
      expect(last.rhs[last.basis.indexOf('A₃')]).toBe(c.missing);
      // With the further hours the contract can just be kept.
      expect(bestOf([{ ...rows[0]!, rhs: rows[0]!.rhs + c.hours! }, ...rows.slice(1)], z, 'max').at.length).toBeGreaterThan(0);
      expect(bestOf([{ ...rows[0]!, rhs: rows[0]!.rhs + c.hours! - 0.5 }, ...rows.slice(1)], z, 'max').at).toHaveLength(0);
      const over = all(s).includes('**Advice:** work overtime');
      expect(over).toBe(c.over! > c.buy!);
      seen.add(over);
    });
    expect(seen.size).toBe(2);
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const u of units) sweep(u, (s, seed) => expect(printedOnes(s), `${u.id} ${seed}`).toEqual([]));
  });

  it('two best plans: the buyer asks for two pieces or more', () => sweep(unit(4), (s) => expect(read(s, /exactly (\d+) /)).toBeGreaterThan(1)));

  it('contract: no mixture of overtime, buying and the other product beats the advice', () => sweep(unit(5), (s) => {
    const [m, c] = [rowsIn(s.prompt.text, NAMES), values(s)];
    const [x, y] = figuresOf(/Maximise Z = (.+)/.exec(s.prompt.text)![1]!, NAMES) as [number, number];
    const [rate, share] = [read(s, /Overtime, at ₹ ([\d,]+)/), read(s, /leaves a contribution of ₹ ([\d,]+)/)];
    const [h, need] = [m[0]!, m[2]!.rhs];
    // x₁, own x₂, bought x₂ and overtime hours, with the contract kept from both sources of x₂.
    const best = bestOf([
      { takes: [h.takes[0]!, h.takes[1]!, 0, -1], sense: '<=', rhs: h.rhs }, { takes: [m[1]!.takes[0]!, m[1]!.takes[1]!, 0, 0], sense: '<=', rhs: m[1]!.rhs },
      { takes: [0, 1, 1, 0], sense: '=', rhs: need },
    ], [x, y, share, -rate], 'max');
    expect(best.value).toBeCloseTo(y * c.made! + Math.max(c.over!, c.buy!), 4);
  }, 60));
});

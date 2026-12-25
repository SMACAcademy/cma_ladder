import { describe, expect, it } from 'vitest';
import { amount, dualModel, enter, freeColumns, limitReach, priceOf, solveModel, worthReach, type Model } from '@/engine/operations/programme';
import { makeRng } from '@/generators/rng';
import { bestOf, cornersOf, grows, type Row } from '../../content/N01.kit';

const rowsOf = (m: Model): Row[] => m.needs.map((n) => ({ takes: [...n.takes], sense: n.sense, rhs: n.rhs }));
/** Many small programmes with limits of all kinds. */
function* models(count: number, sizes: [number, number][], senses: Row['sense'][] = ['<=', '<=', '>=', '=']): Generator<Model> {
  const rng = makeRng('N0-programme');
  for (let i = 0; i < count; i++) {
    const [n, m] = rng.pick(sizes);
    yield {
      aim: rng.bool() ? 'max' : 'min',
      worth: Array.from({ length: n }, () => rng.int(1, 12)),
      needs: Array.from({ length: m }, () => ({ takes: Array.from({ length: n }, () => rng.int(-1, 6)), sense: rng.pick(senses), rhs: rng.int(4, 40) })),
    };
  }
}
const SIZES: [number, number][] = [[2, 2], [2, 3], [3, 2], [3, 3]];

describe('programme: the big M method against all corners', () => {
  it('names no plan, no end and the best value as the corners do', () => {
    const seen = { best: 0, none: 0, endless: 0 };
    for (const m of models(600, SIZES)) {
      const s = solveModel(m);
      const rows = rowsOf(m);
      seen[s.ending] += 1;
      if (s.ending === 'none') { expect(cornersOf(rows)).toHaveLength(0); continue; }
      expect(cornersOf(rows).length).toBeGreaterThan(0);
      const worth = [...m.worth];
      expect(grows(rows, worth, m.aim)).toBe(s.ending === 'endless');
      if (s.ending === 'best') {
        expect(s.last.z.m.toNumber()).toBe(0);
        expect(s.last.z.k.toNumber()).toBeCloseTo(bestOf(rows, worth, m.aim).value, 5);
      }
    }
    expect(Math.min(seen.best, seen.none, seen.endless)).toBeGreaterThan(20);
  });

  it('a free column gives a second plan of the same worth', () => {
    let n = 0;
    for (const m of models(1500, SIZES)) {
      const s = solveModel(m);
      if (s.ending !== 'best') continue;
      const [col] = freeColumns(s.last);
      const other = col === undefined ? null : enter(s.last, col);
      if (!other) continue;
      n += 1;
      expect(other.z.k.eq(s.last.z.k)).toBe(true);
      const x = m.worth.map((_, j) => amount(other.table, `x${['₁', '₂', '₃'][j]}`).toNumber());
      if (m.worth.length === 2 || other.table.names.includes('x₁')) expect(m.worth.reduce((t, c, j) => t + c * x[j]!, 0)).toBeCloseTo(s.last.z.k.toNumber(), 6);
    }
    expect(n).toBeGreaterThan(5);
  });
});

describe('programme: prices and ranges against solving again', () => {
  const plain = (m: Model) => { const s = solveModel(m); return s.ending === 'best' && !s.tie && s.last.table.rhs.every((v) => v.toNumber() > 0) && s.last.index.every((w, j) => s.last.table.basis.includes(j) || w.m.toNumber() !== 0 || w.k.toNumber() !== 0); };
  const zOf = (m: Model) => bestOf(rowsOf(m), [...m.worth], m.aim).value;

  it('the price holds up to both ends of its range, and not beyond', () => {
    let n = 0;
    for (const m of models(700, SIZES, ['<=', '<=', '>='])) {
      if (!plain(m)) continue;
      const s = solveModel(m).last;
      m.needs.forEach((need, i) => {
        const price = priceOf(s, m.needs, i)!.toNumber();
        const { down, up } = limitReach(s, m.needs, i);
        const move = (by: number) => zOf({ ...m, needs: m.needs.map((x, k) => (k === i ? { ...x, rhs: x.rhs + by } : x)) });
        const ends = [up === null ? 5 : up.toNumber(), down === null ? -Math.min(5, need.rhs) : -Math.min(down.toNumber(), need.rhs)];
        for (const by of ends) expect(move(by * 0.98)).toBeCloseTo(zOf(m) + price * by * 0.98, 4);
        // A little further, the straight line no longer holds.
        if (up !== null) { const z = move(up.toNumber() + 2); expect(Number.isNaN(z) || Math.abs(z - (zOf(m) + price * (up.toNumber() + 2))) > 1e-9).toBe(true); }
        n += 1;
      });
    }
    expect(n).toBeGreaterThan(150);
  });

  it('the plan stays best up to both ends of the range of a contribution', () => {
    let n = 0;
    for (const m of models(700, SIZES, ['<=', '<=', '>='])) {
      if (!plain(m)) continue;
      const s = solveModel(m).last;
      const plan = (w: number[]) => bestOf(rowsOf(m), w, m.aim).at.map((p) => p.map((v) => Math.round(v * 1e6) / 1e6 + 0));
      const now = plan([...m.worth])[0]!;
      m.worth.forEach((c, j) => {
        const { down, up } = worthReach(s, j);
        const at = (k: number) => plan(m.worth.map((v, i) => (i === j ? k : v)));
        for (const [far, sign] of [[up, 1], [down, -1]] as const) {
          if (far === null) { if (sign === 1) expect(at(c + 50)).toContainEqual(now); continue; }
          const k = far.toNumber();
          if (k > 0.02) expect(at(c + sign * k * 0.98)).toEqual([now]);
          // At a price below nil, a cost could fall without end: that is no longer a question of corners.
          if (c + sign * (k + 0.05) > 0) expect(at(c + sign * (k + 0.05))).not.toContainEqual(now);
        }
        n += 1;
      });
    }
    expect(n).toBeGreaterThan(150);
  });
});

describe('programme: the dual', () => {
  it('has the same best value, with a free price for an equation', () => {
    let n = 0;
    for (const m of models(500, SIZES)) {
      const s = solveModel(m);
      if (s.ending !== 'best') continue;
      const d = dualModel(m);
      // A free price is written as the difference of two prices of nil or more.
      const wide = (xs: number[]) => xs.flatMap((v, i) => (d.free[i] ? [v, 0 - v] : [v]));
      const rows: Row[] = d.limits.map((l) => ({ takes: wide(l.takes), sense: l.sense, rhs: l.rhs }));
      expect(d.aim).not.toBe(m.aim);
      expect(bestOf(rows, wide(d.worth), d.aim).value).toBeCloseTo(s.last.z.k.toNumber(), 5);
      n += 1;
    }
    expect(n).toBeGreaterThan(100);
  });
  it('a variable that may have either sign gives an equation', () => {
    const d = dualModel({ aim: 'max', worth: [3, 5], needs: [{ takes: [1, 2], sense: '<=', rhs: 8 }, { takes: [1, 1], sense: '>=', rhs: 2 }] }, [false, true]);
    expect(d).toEqual({ aim: 'min', worth: [8, -2], free: [false, false], limits: [{ takes: [1, -1], sense: '>=', rhs: 3 }, { takes: [2, -1], sense: '=', rhs: 5 }] });
  });
});

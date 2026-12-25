import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T14';
import type { DeskSheet } from '@/desk/types';
import { cheapest } from '../engine/operations/transport.brute';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const n = (c: string) => Number(c.replace(/,/g, ''));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const problem = (s: DeskSheet) => {
  const rows = s.prompt.tables![0]!.rows;
  return { cost: rows.slice(0, 3).map((r) => r.slice(1, -1).map(n)), supply: rows.slice(0, 3).map((r) => n(r.at(-1)!)), demand: rows.at(-1)!.slice(1, -1).map(n) };
};
/** The printed plans must keep every total, and be worth what the answer says. */
const planTables = (s: DeskSheet) => s.answer.flatMap((a) => a.tables ?? []).filter((t) => /plan \(/i.test(t.caption ?? '')).map((t) => {
  const body = t.rows.slice(0, -1).map((r) => r.slice(1, -1).map((c) => (c === '—' ? [0, 0] : c.split(' × ').map(n))));
  expect(body.map((r) => add(r.map((c) => c[0]!)))).toEqual(t.rows.slice(0, -1).map((r) => n(r.at(-1)!)));
  expect(body[0]!.map((_, j) => add(body.map((r) => r[j]![0]!)))).toEqual(t.rows.at(-1)!.slice(1, -1).map(n));
  return add(body.flat().map(([x, k]) => x! * k!));
});

describe('no plan is better: every split in steps of 5 is tried', () => {
  it('Vogel', () => sweep(unit(1), (s) => {
    const p = problem(s);
    expect(cheapest(p.cost, p.supply, p.demand, 5)).toBe(values(s).best);
    expect(planTables(s)).toEqual([values(s).first, values(s).best]);
  }, 80));

  it('totals that differ, with both kinds of dummy', () => {
    const seen = { shop: 0, plant: 0 };
    sweep(unit(2), (s) => {
      const p = problem(s);
      const gap = add(p.supply) - add(p.demand);
      expect(Math.abs(gap)).toBe(values(s).gap);
      seen[gap > 0 ? 'shop' : 'plant'] += 1;
      expect(all(s)).toContain(gap > 0 ? 'A **dummy shop**' : 'A **dummy plant**');
      const z = gap > 0 ? cheapest(p.cost.map((r) => [...r, 0]), p.supply, [...p.demand, gap], 5) : cheapest([...p.cost, [0, 0, 0]], [...p.supply, -gap], p.demand, 5);
      expect(z).toBe(values(s).best);
      expect(planTables(s)).toEqual([values(s).first, values(s).best]);
    }, 80);
    expect(Math.min(seen.shop, seen.plant)).toBeGreaterThan(20);
  });

  it('a route too few: the nil load, and no plan is cheaper', () => sweep(unit(4), (s) => {
    const p = problem(s);
    expect(cheapest(p.cost, p.supply, p.demand, 5)).toBe(values(s).best);
    expect(planTables(s)).toEqual([values(s).first, values(s).best]);
    const plan = s.answer.flatMap((a) => a.tables ?? [])[0]!.rows.slice(0, 3).map((r) => r.slice(1, 4));
    expect(plan.flat().filter((c) => c !== '—')).toHaveLength(4);
    const put = /\*\*([ABC])–([PQR])\*\* at/.exec(all(s))!;
    expect(plan['ABC'.indexOf(put[1]!)]!['PQR'.indexOf(put[2]!)]).toBe('—');
  }, 80));

  it('highest profit', () => sweep(unit(3), (s) => {
    const rows = s.prompt.tables![0]!.rows;
    const gain = rows.slice(0, 3).map((r) => [1, 2, 3].map((j) => n(rows[3]![j]!) - n(r[4]!) - n(r[j]!)));
    const [supply, demand] = [rows.slice(0, 3).map((r) => n(r[5]!)), [1, 2, 3].map((j) => n(rows[4]![j]!))];
    const gap = add(demand) - add(supply);
    expect(-cheapest([...gain.map((r) => r.map((k) => -k)), [0, 0, 0]], [...supply, gap], demand, 5)).toBe(values(s).z);
    // The missed profits add up to what the highest profit on every order would bring, less the true profit.
    expect(planTables(s)).toEqual([values(s).top! * add(demand) - values(s).z!]);
  }, 80));
});

describe('worked by hand from the printed figures', () => {
  it('Vogel', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['10 | 8 | 23 | 65', '17 | 11 | 7 | 50', '12 | 8 | 21 | 50', '45 | 30 | 90 | —']);
    // B–R 50, C–Q 30, A–P 45, A–R 20, C–R 20: 350 + 240 + 450 + 460 + 420. A–Q: 8 − 23 + 21 − 8 = −2 for 20 cartons.
    expect(values(s)).toEqual({ first: 1920, per: 2, moved: 20, best: 1880, toll: 1880 + 65 * 4 });
  });

  it('totals that differ', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['15 | 8 | 21 | 90', '4 | 15 | 13 | 40', '7 | 21 | 18 | 30', '35 | 65 | 90 | —']);
    // B–P 35, A–Q 65, B–R 5, C–R 30, A–R 25: 140 + 520 + 65 + 540 + 525. C–P: 7 − 18 + 13 − 4 = −2 for 30 cartons.
    expect(values(s)).toEqual({ gap: 30, first: 1790, less: 60, best: 1730, all: 1730 + 30 * 2 });
  });

  it('a route too few', () => {
    const s = deskSheet(unit(4), 1);
    expect(cells(s)).toEqual(['14 | 13 | 17 | 40', '7 | 19 | 4 | 60', '12 | 15 | 5 | 60', '25 | 40 | 95 | —']);
    // B–R 60, C–R 35, C–P 25, A–Q 40; nil on A–P. B–P: 7 − 4 + 5 − 12 = −4 for 25 bales.
    expect(values(s)).toEqual({ first: 240 + 175 + 300 + 520, per: 4, moved: 25, less: 100, best: 1135 });
  });

  it('highest profit', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['11 | 8 | 13 | 44 | 60', '7 | 17 | 20 | 58 | 25', '16 | 14 | 15 | 60 | 25', '103 | 96 | 92 | — | —', '40 | 30 | 65 | — | —']);
    // A–P 15 × 48, A–Q 30 × 44, A–R 15 × 35, B–P 25 × 38, C–R 25 × 17.
    expect(values(s)).toEqual({ top: 48, gap: 25, z: 720 + 1320 + 525 + 950 + 425, fee: 125, net: 3940 + 125 - 550 });
  });
});

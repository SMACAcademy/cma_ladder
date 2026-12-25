import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K33';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K33.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const row = (s: Sheet, r: number) => s.prompt.tables![0]!.rows[r]!.slice(1).map((x) => num(x)) as [number, number, number];
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('K33 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('three firms: every line worked again, and the first step is the larger gain', () => {
    const first = new Set<string>();
    const places: Record<string, number> = {};
    sweep(unit(1), (s) => {
      const v = values(s);
      const [u, kg, material, wages, over, use] = [row(s, 0), row(s, 1), row(s, 2), row(s, 3), row(s, 4), row(s, 5)];
      const machines = g(s, /machines cost ₹ ([\d,]+)/);
      const mine = over[0] + g(s, /let for ₹ ([\d,]+)/) + g(s, /manager would cost ₹ ([\d,]+)\./) + machines / 25;
      expect(v.over).toBeCloseTo(mine, 4);
      expect(v.p).toBeCloseTo((material[0] + wages[0] + mine) / u[0], 2);
      const q = (material[1] + wages[1] + over[1] - g(s, /has ₹ ([\d,]+) of interest/)) / u[1];
      expect(v.q).toBeCloseTo(q, 2);
      const price = g(s, /material: ₹ ([\d,]+) a kg/);
      expect(material[0]).toBeCloseTo(u[0] * kg[0] * price, 0);
      expect(v.saving).toBeCloseTo((kg[0] - kg[1]) * price * u[0], 2);
      const idle = (mine / u[0]) * (1 - use[0] / use[1]);
      expect(v.idle).toBeCloseTo(idle, 4);
      const stuff = (kg[0] - kg[1]) * price;
      const looks = /\*\*Do first:\*\* (look into|find orders)/.exec(all(s))![1]!;
      expect(looks).toBe(stuff > idle ? 'look into' : 'find orders');
      first.add(looks);
      // The books always flatter Firm P. By the rules it may be the cheapest, in the middle or the dearest.
      const r = (material[2] + wages[2] + over[2]) / u[2];
      const books = [0, 1, 2].map((i) => (material[i]! + wages[i]! + over[i]!) / u[i]!);
      expect(books[0]!).toBeLessThan(Math.min(books[1]!, books[2]!));
      const place = [q, r].filter((x) => x < v.p!).length;
      const said = ['Firm P is the cheapest of the three, but by less', `Firm ${q < r ? 'Q' : 'R'} is.**`, 'but the dearest'][place]!;
      expect(all(s)).toContain(said);
      places[said] = (places[said] ?? 0) + 1;
    });
    expect(Object.keys(places)).toHaveLength(4);
    for (const k of Object.values(places)) expect(k).toBeGreaterThan(20);
    expect(first.size).toBe(2);
  });

  it('one price: all profits together are the promised return, and the answer fits a loss or a small profit', () => {
    const ends = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const [u, c, k] = [row(s, 0), row(s, 1), row(s, 2)];
      const pct = g(s, /give (\d+)% on the average/);
      const profit = u.map((x, i) => x * (v.price! - c[i]!));
      expect(profit.reduce((a, b) => a + b, 0)).toBeCloseTo((k.reduce((a, b) => a + b, 0) * pct) / 100, 0);
      expect(v.p).toBeCloseTo(Math.abs(profit[0]!), 1);
      expect(all(s).includes('might close')).toBe(profit[0]! < 0);
      expect((100 * profit[1]!) / k[1]).toBeGreaterThan(pct);
      ends.add(profit[0]! < 0);
      const plea = c[0] + (k[0] * pct) / 100 / u[0];
      expect(v.burden).toBeCloseTo((plea - v.price!) * (u[0] + u[1] + u[2]), 1);
    });
    expect(ends.size).toBe(2);
  });

  it('prints every case of the theory unit', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => seen.add(s.prompt.text.split(' asks ')[0]!));
    expect(seen.size).toBe(3);
  });
});

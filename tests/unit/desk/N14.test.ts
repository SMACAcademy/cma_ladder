import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N14';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s]/g, '').replace('−', '-'));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
/** Coefficient of a term of a function printed in bold. */
const coef = (s: DeskSheet, name: string, term: string): number => {
  const body = new RegExp(`\\*\\*${name} = ([^*]+)\\*\\*`).exec(s.prompt.text)![1]!;
  for (const part of body.replace(/ − /g, '|−').replace(/ \+ /g, '|').split('|')) {
    const m = /^(−?)([\d,.]*)(.*)$/.exec(part)!;
    if (m[3] === term) return (m[1] ? -1 : 1) * (m[2] ? num(m[2]) : 1);
  }
  return 0;
};

describe('N14 written units, worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    });
  });

  it('plant: every whole output tried, three plans, and all three advised at times', () => {
    const verdicts = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [A, B, F] = [coef(s, 'p', ''), -coef(s, 'p', 'x'), coef(s, 'C', '')];
      const P = (x: number) => A * x - B * x * x - (x ** 3 + coef(s, 'C', 'x²') * x * x + coef(s, 'C', 'x') * x + F);
      const [cap, rent, more] = [read(s, /at most (\d+) tonnes/), read(s, /rented for ₹ ([\d,]+) thousand/), read(s, /up to (\d+) tonnes/)];
      const all25 = Array.from({ length: 26 }, (_, x) => P(x));
      expect(all25.indexOf(Math.max(...all25))).toBe(c.best);
      expect(Math.min(...all25.slice(0, c.best! + 1))).toBe(P(c.low!));
      expect([c.price, c.profit]).toEqual([A - B * c.best!, P(c.best!)]);
      // Within the small plant nothing beats both the limit and a standstill.
      expect(Math.max(...all25.slice(0, cap + 1))).toBe(Math.max(P(0), P(cap)));
      expect(more).toBeGreaterThan(c.best!);
      const plans = { extend: P(c.best!) - rent, fill: P(cap), stop: -F };
      const best = (Object.keys(plans) as (keyof typeof plans)[]).reduce((a, k) => (plans[k] > plans[a] ? k : a));
      verdicts.add(best);
      expect(all(s)).toContain({ extend: 'rent the second line and make', fill: 'do not rent the second line. Fill', stop: 'make nothing for the time being' }[best]);
      expect([c.small, c.wide]).toEqual([Math.abs(plans.fill), Math.abs(plans.extend)]);
      expect(P(cap)).not.toBe(P(0));
      // Marginal cost is positive at every output that the functions cover.
      for (let x = 0; x <= 25; x++) expect(3 * x * x + 2 * coef(s, 'C', 'x²') * x + coef(s, 'C', 'x')).toBeGreaterThan(0);
      expect(A - B * 25).toBeGreaterThan(0);
    });
    expect(verdicts.size).toBe(3);
  });

  it('order size: other lots cost more, the small store is best when full, and the advice changes', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [D, O, u, h] = [read(s, /uses ([\d,]+)/), read(s, /order costs ₹ ([\d,]+)/), read(s, /carriage of ₹ ([\d,]+)/), read(s, /for a year costs ₹ ([\d,]+)/)];
      const [room, rent] = [read(s, /holds only ([\d,]+)/), read(s, /further room for ₹ ([\d,]+)/)];
      const T = (q: number) => (D * O) / q + D * u + (h * q) / 2;
      expect(c.lot).toBeCloseTo(Math.sqrt((2 * D * O) / h), 6);
      for (const q of [c.lot! - 1, c.lot! + 1, c.lot! / 2, c.lot! * 2]) expect(T(q)).toBeGreaterThan(c.least!);
      for (let q = 10; q < room; q += 10) expect(T(q)).toBeGreaterThan(c.small!);
      expect([c.least, c.small, c.rent]).toEqual([T(c.lot!), T(room), T(room) - T(c.lot!)]);
      verdicts.add(rent < c.rent!);
      expect(all(s)).toContain(rent < c.rent! ? '**Advice:** take the room' : '**Advice:** do not take the room');
    });
    expect(verdicts.size).toBe(2);
  });

  it('duty or fee: whole outputs tried, shares of the duty add up, and both forms are chosen at times', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [A, B, F, k, d] = [coef(s, 'p', ''), -coef(s, 'p', 'x'), coef(s, 'C', ''), coef(s, 'C', 'x'), coef(s, 'C', 'x²')];
      const [t, fee] = [read(s, /duty of ₹ ([\d,]+)/), read(s, /licence fee of ₹ ([\d,]+)/)];
      const P = (x: number, duty: number) => (A - B * x) * x - F - k * x - d * x * x - duty * x;
      for (const [x, duty] of [[c.x0!, 0], [c.x1!, t]] as const) for (const y of [x - 1, x + 1, x - 7, x + 7]) expect(P(y, duty)).toBeLessThan(P(x, duty));
      expect([c.now, c.duty, c.tax]).toEqual([P(c.x0!, 0), P(c.x1!, t), t * c.x1!]);
      const net = c.now! - fee - c.duty!;
      expect(c.gap).toBe(Math.abs(net));
      verdicts.add(net > 0);
      expect(all(s)).toContain(net > 0 ? 'choose the licence fee' : 'choose the duty');
      const [, buyers, firm] = /= \*\*₹ ([\d,]+)\*\* of the ₹ [\d,]+\. The other ₹ ([\d,]+)/.exec(all(s))!;
      expect(num(buyers!) + num(firm!)).toBe(t);
      expect(num(buyers!)).toBe(B * (c.x0! - c.x1!));
      expect(A - B * c.x1!).toBeLessThanOrEqual(1200);
      // What the duty costs the firm: the tax, and the profit lost because output is no longer the best one.
      const lost = num(/paid to the state, and ₹ ([\d,]+) of profit that is lost/.exec(all(s))![1]!);
      expect(c.tax! + lost).toBe(c.now! - c.duty!);
      expect(c.duty!).toBeGreaterThan(0);
      expect(c.now! - fee).toBeGreaterThan(0);
    });
    expect(verdicts.size).toBe(2);
  });

  it('advertising: the best spending by a search over whole thousands, and three kinds of advice', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const [a, k, m] = [coef(s, 'S', ''), coef(s, 'S', ' ln y'), read(s, /contribution is (\d+)%/) / 100];
      const [from, until] = [read(s, /between ₹ ([\d,]+)/) / 1000, /between ₹ [\d,]+ and ₹ ([\d,]+)/.exec(s.prompt.text)!.slice(1).map((x) => num(x) / 1000)[0]!];
      const [now, to] = [read(s, /firm spends ₹ ([\d,]+)/) / 1000, read(s, /if the firm spent ₹ ([\d,]+)/) / 1000];
      const Z = (y: number) => m * (a + k * Math.log(y)) - y;
      const tried = Array.from({ length: 1200 }, (_, i) => Z(i + 1));
      expect(tried.indexOf(Math.max(...tried)) + 1).toBe(c.best);
      expect(c.next).toBeCloseTo((m * k * 1000) / now, 6);
      expect(Math.abs((Z(to) - Z(now)) * 1000 - c.gain!)).toBeLessThan(40);
      expect(now).toBeGreaterThanOrEqual(from);
      expect(now).toBeLessThanOrEqual(until);
      // The advice never leaves the range that has been tried, and is the best point inside it.
      expect(to).toBe(Math.min(c.best!, until));
      expect(to).toBeGreaterThanOrEqual(from);
      const kind = to < now ? 'cut the spending' : c.best! > until ? 'the highest sum that has been tried' : 'raise the spending';
      verdicts.add(kind);
      expect(all(s)).toContain(kind);
    });
    expect(verdicts.size).toBe(3);
  });
});

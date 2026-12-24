import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K15';
import type { DeskSheet } from '@/desk/types';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['K15.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const num = (x: string | undefined) => Number((x ?? 'none').replace(/[₹,\s]/g, ''));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('answers hold together over many seeds', () => {
  it('has two whole questions', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 14, 7, 7]);
  });

  it('hours: no other plan beats the one given, and the charge leads each buyer to it', () => {
    const marginal = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const [out, parts] = s.prompt.tables!.map((t) => t.rows.map((r) => r.slice(1).map((c) => num(c))));
      const total = read(s, /has ([\d,]+) machine hours/);
      const need = [read(s, /Division needs ([\d,]+)/), num(/Division needs ([\d,]+) [a-z ]+\. The/.exec(s.prompt.text)?.[1])];
      const [a, b] = out as [number[], number[]];
      const [p, q] = parts as [number[], number[]];
      const most = [a[0]!, b[0]!, need[0]!, need[1]!];
      const hours = [a[1]!, b[1]!, p[0]!, q[0]!];
      const each = [a[2]!, b[2]!, p[2]! - p[1]!, q[2]! - q[1]!];
      const now = a[0]! * a[2]! + b[0]! * b[2]!;
      // Try the three first uses at nothing, half and full, in every order, and fill up with the fourth: corners of the plan.
      let top = 0;
      const orders = (xs: number[]): number[][] => (xs.length < 2 ? [xs] : xs.flatMap((x) => orders(xs.filter((y) => y !== x)).map((r) => [x, ...r])));
      for (const order of orders([0, 1, 2, 3])) {
        let [left, worth] = [total, 0];
        for (const i of order) {
          const units = Math.min(most[i]!, left / hours[i]!);
          left -= units * hours[i]!;
          worth += units * each[i]!;
        }
        top = Math.max(top, worth);
      }
      expect(top - now).toBeCloseTo(v.rise!, 4);
      // A buyer whose outside price is above the transfer price is served in full, and one below it not at all.
      const got = (label: string) => line(s, /^Hours given/, new RegExp(`^${label}`), 2);
      for (const [i, t] of [[0, v.one!], [1, v.two!]] as const) {
        const label = s.prompt.tables![1]!.rows[i]![0]!;
        const limit = parts![i]![2]!;
        if (t < limit) expect(got(label)).toBe(need[i]);
        else if (t > limit) expect(got(label)).toBe(0);
        else marginal.add('sister');
      }
      expect(line(s, /^Hours given/, /^Total/, 3)).toBe(total);
      expect(line(s, /^Hours given/, /^Total/, 4) - line(s, /^Sister divisions first/, /^Total/, 4)).toBe(v.lost);
    });
  });

  it('offer: both inside plans win at times, and no number of inside units costs less', () => {
    const wins = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const [need, idle, rent] = [read(s, /needs ([\d,]+)/), read(s, /capacity for ([\d,]+) and/), read(s, /year at ₹ ([\d,]+)\. If/)];
      const [low, high, lorry] = [read(s, /parts at ₹ ([\d,]+) each/), read(s, /and at ₹ ([\d,]+) each/), read(s, /them costs ₹ ([\d,]+)/)];
      const [mc, c] = s.prompt.tables![0]!.rows.map((r) => num(r[1])) as [number, number];
      const best = Math.min(v.two!, v.three!);
      for (let x = 100; x < need; x += 100) expect(x * mc + Math.max(0, x - idle) * c + (need - x) * high + lorry).toBeGreaterThanOrEqual(best);
      expect(need * low + lorry - rent).toBe(v.one);
      const t = (c2: number) => ['Parts bought', 'Lorry', 'Marginal cost', 'Contribution given', 'Rent'].reduce((sum, l) => sum + line(s, /^Yearly cost/, new RegExp(`^${l}`), c2), 0);
      expect([t(1), t(2), t(3)]).toEqual([v.one, v.two, v.three]);
      wins.add(v.two! < v.three! ? 'part' : 'all');
    });
    expect(wins.size).toBe(2);
  });

  it('output: every output is tried, for the manager and for the company', () => {
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const [a, b] = [read(s, /P = ([\d,]+) −/), read(s, /Q ÷ (\d+)/)];
      const [t, w] = [read(s, /transfer price is ₹ ([\d,]+)/), num(/same .+? at ₹ ([\d,]+)/.exec(s.prompt.text)?.[1])];
      const [mc, own] = s.prompt.tables![0]!.rows.map((r) => num(r[1])) as [number, number];
      const top = (cost: number) => {
        let [units, earns] = [0, 0];
        for (let q = 0; q <= 8000; q += 10) if (q * (a - q / b - own - cost) > earns) [units, earns] = [q, q * (a - q / b - own - cost)];
        return { units, earns };
      };
      expect([top(t).units, top(mc).units]).toEqual([v.one, v.two]);
      expect(top(mc).earns).toBeCloseTo(v.best!, 4);
      expect(top(w).earns).toBeCloseTo(v.left!, 4);
      expect(v.left!).toBeLessThan(v.now!);
      const c = (l: RegExp, k: number) => line(s, /^Contribution of a year/, l, k);
      for (const l of [/^Present/, /^Outside/, /^Offer/, /^Marginal/]) expect(c(l, 4) + c(l, 5)).toBe(c(l, 6));
    }, 60);
  });

  it('tax: the statement adds up, and the weaker market pays the group but not the manager', () => {
    const worse = new Set<boolean>();
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      for (const [c, k] of [[1, 'n0'], [2, 'n1'], [3, 'n2']] as const) {
        const rows = s.answer[0]!.tables![0]!.rows.map((r) => num((r[c] ?? '').replace(/\*/g, '')));
        expect(rows[0]! + rows[1]!).toBe(rows[2]);
        expect(rows[2]! - rows[3]! - rows[4]!).toBe(rows[5]);
        expect(rows[5]).toBe(v[k]);
      }
      expect(line(s, /^Profit of the group/, /^Before tax/, 1)).toBe(line(s, /^Profit of the group/, /^Before tax/, 2));
      worse.add(v.n2! < v.n0!);
    });
    expect(worse.size).toBe(2);
  });

  it('the article before a product or a part is right', () => {
    for (const k of [1, 2, 3, 4]) sweep(unit(k), (s) => expect(`${s.prompt.text} ${all(s)}`).not.toMatch(/\b[Aa] [aeio]\w+/), 100);
  });

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' is run')[0]!));
    expect(firms.size).toBe(3);
  });
});

describe('worked by hand from the printed figures (seed 11)', () => {
  it('offer', () => {
    // 52,00,000 + 60,000 − 60,000; 26,40,000 + 21,00,000 + 60,000; 44,00,000 + 2,00,000.
    expect(values(deskSheet(unit(2), 11))).toEqual({ one: 5_200_000, two: 4_800_000, three: 4_600_000, save: 600_000, most: 526 });
  });
  it('output', () => {
    // Half of 10 × 280, 480 and 320; 1,400 × 340; 2,400 × 240; 1,600 × 160.
    expect(values(deskSheet(unit(3), 11))).toEqual({ one: 1400, now: 476_000, two: 2400, best: 576_000, left: 256_000, fee: 320_000 });
  });
  it('tax', () => {
    // 80% of 9,50,000 + 60% of 14,35,000; 80% of 17,10,000 + 60% of 6,75,000; 80% of 14,40,000 + 60% of 7,20,000.
    expect(values(deskSheet(unit(4), 11))).toEqual({ n0: 1_621_000, n1: 1_773_000, saved: 152_000, n2: 1_584_000, lost: 189_000 });
  });
});

describe('K15: advice that both managers would accept', () => {
  it('output: the fee leaves each manager better off than matching the offer', () => {
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const matched = line(s, /^Contribution of a year/, /^Offer matched/, 4);
      const [, low, high] = /yearly fee between ₹ ([\d,]+) and ₹ ([\d,]+)/.exec(all(s))!;
      const middle = num(/about ₹ ([\d,]+), leaves both/.exec(all(s))?.[1]);
      expect([num(low), num(high)]).toEqual([matched, v.fee]);
      expect(middle).toBeGreaterThan(matched);
      expect(v.best! - middle).toBeGreaterThan(line(s, /^Contribution of a year/, /^Offer matched/, 5));
    });
  });
  it('tax: a lower formal price keeps the weaker market and saves a part of the tax only', () => {
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      const part = num(/the tax saved would then be ₹ ([\d,]+) instead/.exec(all(s))?.[1]);
      const formal = num(/A formal price of only ₹ ([\d,]+)/.exec(all(s))?.[1]);
      const [from, to] = [read(s, /is ₹ ([\d,]+)\. The group/), read(s, /raise it to ₹ ([\d,]+)/)];
      expect(part).toBeCloseTo((v.saved! * (formal - from)) / (to - from), 6);
      expect(part).toBeLessThan(v.saved!);
    });
  });
  it('hours: warns of lost outside orders only when the plan cuts them', () => {
    const kinds = new Set<boolean>();
    sweep(unit(1), (s) => {
      const names = s.prompt.tables![0]!.rows.map((r) => [r[0]!, num(r[1])] as const);
      const cut = names.some(([name, units]) => {
        const row = s.answer.flatMap((p) => p.tables ?? []).find((t) => /^Hours given/.test(t.caption ?? ''))!.rows.find((r) => r[0] === name);
        return num(row?.[2]) < units;
      });
      expect(all(s).includes('Before orders of outside customers are cut')).toBe(cut);
      kinds.add(cut);
    });
    expect(kinds.size).toBeGreaterThan(0);
  });
});

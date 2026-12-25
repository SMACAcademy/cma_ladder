/** Examiner's probe for V14: what is said of the common gain is tried out in figures, trials lie on both sides of the price, and plans bring the price back. */
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V14';
import { answerOf, build, cap, n, pc, rs } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 2001);
const over = (id: string) => SEEDS.map((s) => build<McqQuestion>(templates, id, s));
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const level = (pct: number, y: number) => (1 - pow(pct, y)) / (pct / 100);

interface Side { price: number; end: number; care: number; tax: number; k: number }
/** Rent before tax at which owning, or letting, is worth nothing on balance. */
const limit = (s: Side, y: number) => {
  const t = s.tax / 100;
  const cost = s.price - (s.price / y) * t * level(s.k, y) + s.care * (1 - t) * level(s.k, y) - s.end * (1 - t) * pow(s.k, y);
  return cost / level(s.k, y) / (1 - t);
};

describe('V14, examined again', () => {
  it('equal sides have no room, and a rent moves money without making any, if tax and rate are the same', () => {
    const same: Side = { price: 10_00_000, end: 1_50_000, care: 40_000, tax: 30, k: 9 };
    expect(limit(same, 5)).toBe(limit({ ...same }, 5));
    // Upkeep alone can make the difference, so it has to be named among the things that are equal.
    expect(limit(same, 5) - limit({ ...same, care: 25_000 }, 5)).toBeCloseTo(15_000, 6);
    const gain = (rent: number, a: Side, b: Side) => (limit(a, 5) - rent) * (1 - a.tax / 100) * level(a.k, 5) + (rent - limit(b, 5)) * (1 - b.tax / 100) * level(b.k, 5);
    const cheap = { ...same, price: 9_00_000 };
    expect(gain(2_40_000, same, cheap)).toBeCloseTo(gain(2_60_000, same, cheap), 4);
    // With other tax rates or other rates the common gain does change with the rent.
    expect(Math.abs(gain(2_40_000, same, { ...cheap, tax: 40 }) - gain(2_60_000, same, { ...cheap, tax: 40 }))).toBeGreaterThan(1000);
    const said = new Set(over('V14.true-of-the-room-to-bargain').flatMap((q) => q.options.map((o) => o.text)));
    for (const s of said) {
      if (/common gain (as it is|\.)|raises their common gain/.test(s)) expect(s).toContain('pay the same tax and discount at the same rate');
      if (/room to gain/.test(s)) expect(s).toContain('pay the same for upkeep');
    }
    expect([...said].filter((s) => /common gain/.test(s))).toHaveLength(2);
  });

  it('a dearer return or a higher tax rate raises the floor of a lessor who pays the same price', () => {
    for (const n5 of [4, 5]) for (const end of [80_000, 1_50_000]) {
      const at = (tax: number, k: number) => limit({ price: 10_00_000, end, care: 0, tax, k }, n5);
      for (const tax of [25, 30, 40]) expect(at(tax, 11)).toBeGreaterThan(at(tax, 9));
      for (const k of [8, 10, 12]) expect(at(40, k)).toBeGreaterThan(at(25, k));
    }
  });

  it('two trials: the price lies between the values, the answer lies near the true rate, and both halves occur', () => {
    const half = [0, 0];
    for (const q of over('V14.implicit-rate-between-two-trials')) {
      const [price, rent, end] = rs(q) as [number, number, number];
      const y = cap(q, /for (\d) years/);
      const [low, high] = pc(q) as [number, number];
      const worth = (r: number) => rent * level(r, y) + end * pow(r, y);
      expect(worth(low)).toBeGreaterThan(price);
      expect(worth(high)).toBeLessThan(price);
      let [a, b] = [low, high];
      for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (worth(m) > price) a = m; else b = m; }
      const got = n(answerOf(q));
      expect(Math.abs(got - a), q.id).toBeLessThan(0.04);
      for (const o of q.options) if (o.id !== q.answer) expect(Math.abs(n(o.text) - a), `${q.id}: ${o.text}`).toBeGreaterThan(0.05);
      half[got < (low + high) / 2 ? 0 : 1]!++;
    }
    expect(Math.min(...half)).toBeGreaterThan(80);
  });

  it('the rule for two trials in the lesson and its figures hold', () => {
    const example = pack.lesson.find((b) => b.type === 'example')!;
    const md = example.type === 'example' ? example.md : '';
    expect(md).toContain('14 + 2 × 19,795 ÷ 40,425 = **14.98%**');
    expect([level(14, 4), level(16, 4)]).toEqual([expect.closeTo(2.9137, 4), expect.closeTo(2.7982, 4)]);
    expect([3_50_000 * 2.9137, 3_50_000 * 2.7982].map(Math.round)).toEqual([10_19_795, 9_79_370]);
    expect(14 + (2 * 19_795) / 40_425).toBeCloseTo(14.98, 2);
  });

  it('rates and shapes: each plan brings back the price with interest on what is still owed', () => {
    const run = (price: number, rate: number, rents: readonly number[], early = false) => rents.reduce((owed, r) => (early ? (owed - r) * (1 + rate / 100) : owed * (1 + rate / 100) - r), price);
    const shut = (price: number, left: number, id: string) => expect(Math.abs(left), id).toBeLessThan(0.0008 * price);
    for (const q of over('V14.first-of-the-rising-rents')) {
      const [rise, rate] = pc(q) as [number, number];
      const first = n(answerOf(q));
      shut(rs(q)[0]!, run(rs(q)[0]!, rate, Array.from({ length: cap(q, /for (\d) years/) }, (_, i) => first * (1 + rise / 100) ** i)), q.id);
    }
    for (const q of over('V14.large-payment-at-the-end')) {
      const [price, small] = rs(q) as [number, number];
      const y = cap(q, /rent in year (\d)/);
      shut(price, run(price, pc(q)[0]!, [...Array.from({ length: y - 1 }, () => small), n(answerOf(q))]), q.id);
    }
    const late = new Set<number>();
    for (const q of over('V14.rents-that-start-late')) {
      const y = q.prompt.tables![0]!.rows.length;
      const free = q.prompt.text.includes('years 1 and 2') ? 2 : 1;
      late.add(free);
      shut(rs(q)[0]!, run(rs(q)[0]!, pc(q)[0]!, Array.from({ length: y }, (_, i) => (i < free ? 0 : n(answerOf(q))))), q.id);
    }
    expect(late.size).toBe(2);
    for (const q of over('V14.rent-at-the-start-of-each-year')) {
      const [price, end] = rs(q) as [number, number];
      shut(price, run(price, pc(q)[0]!, Array.from({ length: cap(q, /The (\d) rents/) }, () => n(answerOf(q))), true) - end, q.id);
    }
  });

  it('the lessee’s limit from the facts names the rate at which the firm discounts', () => {
    for (const q of over('V14.lessees-highest-rent-from-the-facts').slice(0, 40)) expect(q.conventions!.join(' ')).toContain('the firm discounts at this rate');
  });
});

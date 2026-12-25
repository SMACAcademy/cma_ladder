/** Examiner's probe for V15: a lease back run year by year against keeping, the seller's written-down value as the law has it, and dollars paid for one by one. */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V15';
import { units } from '@/desk/P14/V15';
import { sweep, values } from '../desk/C22.kit';
import { answerOf, build, cap, n, pc, rs } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 2001);
const over = (id: string) => SEEDS.map((s) => build<McqQuestion>(templates, id, s));
const row = (q: McqQuestion, start: string) => n(q.prompt.tables!.flatMap((t) => t.rows).find((r) => r[0]!.startsWith(start))![1]);
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const years = (y: number) => Array.from({ length: y }, (_, i) => i + 1);

describe('V15, examined again', () => {
  it('sell or keep: the same winner if a loan of the same cash is run beside the lease back', () => {
    const won = { sell: 0, keep: 0 };
    for (const q of over('V15.does-the-deal-pay')) {
      const [price, rent] = rs(q) as [number, number];
      const y = cap(q, /for (\d) years/);
      const [book, dep, end, tax, loan] = ['Written', 'Depreciation', 'Sale after', 'Tax rate', 'Loan rate'].map((s) => row(q, s)) as [number, number, number, number, number];
      const t = tax / 100;
      // The firm that keeps the asset borrows today what the seller has after tax, and repays it with what it does not pay in rents.
      let owed = price - (price - book) * t;
      for (const i of years(y)) owed = owed * (1 + (loan * (1 - t)) / 100) - rent * (1 - t) - dep * t - (i === y ? end * (1 - t) : 0);
      const gain = owed * pow(loan * (1 - t), y);
      expect(Math.abs(Math.abs(gain) - n(answerOf(q))), q.id).toBeLessThan(0.0006 * price);
      expect(answerOf(q).startsWith(gain > 0 ? 'Sell' : 'Keep'), q.id).toBe(true);
      won[gain > 0 ? 'sell' : 'keep']++;
    }
    expect(Math.min(won.sell, won.keep)).toBeGreaterThan(60);
  });

  it('the new owner writes off the seller’s value only where both conditions of the law are printed', () => {
    for (const q of over('V15.new-owners-tax-saving')) {
      expect(q.prompt.text).toContain('used it in its business and claimed depreciation on it');
      expect(q.prompt.text).toContain('leases it back');
      expect(q.conventions!.join(' ')).toContain('December 2026');
      const [first, book, price] = rs(q) as [number, number, number];
      expect(book < price && price < first).toBe(true);
    }
    for (const q of over('V15.rent-that-the-new-owner-needs')) expect(q.prompt.text).toMatch(/For tax, it may only write off the ₹ [\d,]+ at which the seller had it/);
    sweep(units[0]!, (s) => {
      const c = values(s);
      expect(s.prompt.text).toMatch(/For tax, it may write off only the ₹ [\d,]+/);
      const ask = (x: RegExp) => n(x.exec(s.prompt.text)![1]);
      const [price, y, book, end, tax, want] = [ask(/for ₹ ([\d,]+) and to lease/), ask(/back for (\d) years/), ask(/may write off only the ₹ ([\d,]+)/), ask(/for ₹ ([\d,]+) at the end/), ask(/pays tax at (\d+)% and wants/) / 100, ask(/wants (\d+)% a year/)];
      // At its lowest rent the buyer’s money grows by just the wanted return.
      let owed = price;
      for (const i of years(y)) owed = owed * (1 + want / 100) - c.low! * (1 - tax) - (book / y) * tax - (i === y ? end * (1 - tax) : 0);
      expect(Math.abs(owed)).toBeLessThan(0.0008 * price);
    });
  });

  it('dollars are always bought at the ask, and the breaking point of the two currencies is exact', () => {
    const buys = { pay: 0, get: 0 };
    for (const q of over('V15.rupees-for-a-dollar-rent')) {
      const [, bid, ask] = q.prompt.tables![0]!.rows[0]!.map((x) => Number(x)) as [number, number, number];
      expect(ask).toBeGreaterThan(bid);
      const sum = n(/US \$ ([\d,]+)/.exec(q.prompt.text)![1]);
      const gets = q.prompt.text.includes('receives');
      expect(n(answerOf(q))).toBeCloseTo(sum * (gets ? bid : ask), 0);
      buys[gets ? 'get' : 'pay']++;
    }
    expect(Math.min(buys.pay, buys.get)).toBeGreaterThan(40);
    const kinds = new Set<boolean>();
    for (const q of over('V15.dollar-rate-and-rupee-rate')) {
      const [f, x] = pc(q) as [number, number];
      const whole = q.prompt.text.includes('counted in rupees');
      kinds.add(whole);
      const got = n(answerOf(q));
      const [usd, inr] = whole ? [(1 + f / 100) * (1 + x / 100), 1 + got / 100] : [(1 + f / 100) * (1 + got / 100), 1 + x / 100];
      expect(Math.abs(usd - inr), q.id).toBeLessThan(0.0001);
    }
    expect(kinds.size).toBe(2);
  });
});

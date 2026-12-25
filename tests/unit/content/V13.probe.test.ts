/** Examiner's probe for V13: both ways of paying run year by year with a real loan account, one kind of contract for each case, and one home for each flow. */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V13';
import { answerOf, build, cap, n, pc, rs } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 2001);
const over = (id: string) => SEEDS.map((s) => build<McqQuestion>(templates, id, s));
const cellAt = (q: McqQuestion, start: string) => n(q.prompt.tables!.flatMap((t) => t.rows).find((r) => r[0]!.startsWith(start))![1]);
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const level = (pct: number, y: number) => (1 - pow(pct, y)) / (pct / 100);

/** What an owner pays, year by year: instalments of a loan of the full price, less the tax saved on interest and depreciation, less the sale. */
function owner(price: number, end: number, years: number, loan: number, tax: number, care = 0) {
  const inst = price / level(loan, years);
  let owed = price;
  const out: number[] = [];
  for (let y = 1; y <= years; y++) {
    const interest = (owed * loan) / 100;
    owed += interest - inst;
    out.push(inst + care - ((interest + (price - end) / years + care) * tax) / 100 - (y === years ? end : 0));
  }
  expect(Math.abs(owed)).toBeLessThan(0.01);
  return { out, worth: out.reduce((s, x, i) => s + x * pow(loan * (1 - tax / 100), i + 1), 0) };
}

describe('V13, examined again', () => {
  it('the short way for the cost of owning gives what a loan account gives, year by year', () => {
    for (const q of over('V13.cost-of-owning-without-the-loan-table')) {
      const [price, end] = rs(q) as [number, number];
      const [loan, tax] = pc(q) as [number, number];
      const { worth } = owner(price, end, cap(q, /over (\d) years/), loan, tax);
      expect(Math.abs(worth - n(answerOf(q))), q.id).toBeLessThan(0.0004 * price);
    }
    for (const q of over('V13.net-cash-of-the-buyer-in-a-year')) {
      const price = rs(q)[0]!;
      const [loan, tax] = pc(q) as [number, number];
      const { out } = owner(price, 0, cap(q, /over (\d) years/), loan, tax);
      expect(Math.abs(out[cap(q, /buying in year (\d)/) - 1]! - n(answerOf(q))), q.id).toBeLessThan(0.0004 * price);
    }
  });

  it('lease or buy: the winner and the sum hold with rents and a loan run side by side', () => {
    const won = { Lease: 0, 'Buy, ': 0 };
    for (const q of over('V13.lease-or-buy-in-one-table')) {
      const [price, end, rent, tax] = ['Price', 'Sale', 'Rent', 'Tax'].map((x) => cellAt(q, x)) as [number, number, number, number];
      const years = cap(q, /for (\d) years/);
      const k = Number(/at ([\d.]+)%/.exec(q.prompt.tables![0]!.rows.find((r) => r[0]!.startsWith('Annuity'))![0]!)![1]);
      const gain = owner(price, end, years, k / (1 - tax / 100), tax).worth - rent * (1 - tax / 100) * level(k, years);
      expect(Math.abs(Math.abs(gain) - n(answerOf(q))), q.id).toBeLessThan(0.0006 * price);
      expect(answerOf(q).startsWith(gain > 0 ? 'Lease' : 'Buy'), q.id).toBe(true);
      won[gain > 0 ? 'Lease' : 'Buy, ']++;
    }
    expect(Math.min(...Object.values(won))).toBeGreaterThan(60);
    for (const q of over('V13.lessor-who-pays-for-upkeep')) {
      const [rent, price, care, both] = rs(q) as [number, number, number, number];
      const tax = pc(q)[0]!;
      const k = Number(/costs ([\d.]+)% after tax/.exec(q.conventions.join(' '))![1]);
      const years = cap(q, /for (\d) years at/);
      const gain = owner(price, 0, years, k / (1 - tax / 100), tax, care).worth - rent * (1 - tax / 100) * level(k, years);
      expect(Math.abs(Math.abs(gain) - n(answerOf(q))), q.id).toBeLessThan(0.0006 * price);
      expect(answerOf(q).startsWith(gain > 0 ? 'Lease' : 'Buy'), q.id).toBe(true);
      expect(both).toBeGreaterThan(0);
    }
  });

  it('the rate of discount or the rule for it is always printed', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (const seed of SEEDS.slice(0, 40)) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const all = [q.prompt.text, ...(q.conventions ?? []), ...(q.prompt.tables ?? []).flatMap((x) => [...x.head, ...x.rows.flat()])].join(' ');
        if (/money of today/.test(q.prompt.text) && /^₹ [\d,]+$|cheaper by/.test(answerOf(q))) expect(all, q.id).toMatch(/discounts? at|loan costs [\d.]+% after tax|At [\d.]+%, the factor/i);
      }
    }
  });

  it('a right to buy at a token price is never offered as a finance lease beside a hire purchase', () => {
    const kinds = new Map<string, string>();
    for (const q of over('V13.what-kind-of-contract')) {
      kinds.set(q.prompt.text, answerOf(q));
      if (/may buy/.test(q.prompt.text)) expect(answerOf(q)).not.toBe('Finance lease');
    }
    expect(kinds.size).toBe(12);
    const clinic = [...kinds].find(([k]) => k.startsWith('A clinic'))!;
    expect(clinic[1]).toBe('Finance lease');
    expect(clinic[0]).toContain('After that it goes back.');
  });

  it('each flow has one home: sums that are the same both ways are not mixed up with sums already spent', () => {
    const homes = new Map<string, string>();
    for (const q of over('V13.which-flow-belongs-where')) {
      homes.set(q.prompt.text.split('\n')[0]!, answerOf(q));
      expect(q.options.map((o) => o.text).join(' ')).not.toContain('can be left out');
    }
    expect(homes.size).toBe(14);
    const home = (start: string) => [...homes].find(([k]) => k.startsWith(start))![1];
    expect(home('A study of the market')).toBe('No cash flow from now on');
    expect(home('A share of head office')).toBe('No cash flow from now on');
    expect(home('Power for the machine')).toBe('A future cash flow, the same in both cases');
  });

  it('the manager’s sheet is wrong in each of its lines at times', () => {
    const wrong = new Set<string>();
    for (const q of over('V13.one-wrong-line-in-the-managers-sheet')) {
      const rows = q.prompt.tables![0]!.rows;
      const tax = pc(q)[0]! / 100;
      const [a, f] = [cellAt(q, 'Annuity'), cellAt(q, 'Factor')];
      const base = (i: number) => n(/₹ [\d,]+/.exec(rows[i]![1]!)![0]);
      const end = n(rows[0]![2]) - base(2) * cap(q, /lease of (\d) years/);
      const right = [base(1) * (1 - tax) * a, base(2) * tax * a, end * f];
      right.forEach((x, i) => { if (Math.abs(x - n(rows[i + 1]![2])) > 1) wrong.add(rows[i + 1]![0]!); });
    }
    expect([...wrong].sort()).toEqual(['Less: Depreciation given up', 'Less: Rents', 'Less: Sale given up']);
  });
});

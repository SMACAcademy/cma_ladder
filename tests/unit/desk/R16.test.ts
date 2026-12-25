import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R16';
import { SEEN } from '@/desk/P14/R16.theory';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R16.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, ''));
const pick = (t: string, re: RegExp) => read(re.exec(t)![1]!);

describe('worked by hand from the printed figures', () => {
  it('the plan: the rate of (a) keeps the gain in goods, the rate of today does not', () => {
    sweep(unit(1), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const rows = s.prompt.tables![0]!.rows.map((r) => [1 + parseFloat(String(r[1])) / 100, 1 + parseFloat(String(r[2])) / 100] as const);
      const [price, cost, spot] = [pick(t, /brings \*\*\D+([\d,]+)\*\*/), pick(t, /costs the firm \*\*(₹ [\d,]+)\*\*/), pick(t, /rate is \*\*(₹ [\d.]+)\*\*/)];
      let [rate, p, c] = [spot, price, cost];
      for (const [h, f] of rows) { rate = (rate * h) / f; p *= f; c *= h; }
      expect(Math.abs(v.third! - rate * 1e4)).toBeLessThan(0.6);
      expect(Math.abs(v.cost! - c)).toBeLessThan(0.6);
      expect(Math.abs(v.gain! - (p * rate - c))).toBeLessThan(1.1);
      expect(Math.abs(v.gain! / (price * spot - cost) - c / cost)).toBeLessThan(1e-4);
      expect(Math.abs(v.flat! - Math.abs(p * spot - c))).toBeLessThan(1.1);
      expect(Math.abs((v.even! / 1e4) * p - c)).toBeLessThan(c * 1e-6);
      expect(v.even!).toBeLessThan(v.third!);
      expect(s.answer[2]!.text.includes('a loss')).toBe(p * spot < c);
    });
  });

  it('the table: prices and interest lead to the same rates, and the bank is off in both directions', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const cell = (r: number, c: number) => parseFloat(String(s.prompt.tables![0]!.rows[r]![c]));
      const real = (1 + cell(0, 1) / 100) / (1 + cell(0, 2) / 100);
      expect(Math.abs(v.real! - (real - 1) * 1e4)).toBeLessThan(0.51);
      // The first rate from interest, the second from prices: the other way than in the answer.
      const abroad = real * (1 + cell(1, 2) / 100);
      expect(Math.abs((cell(1, 3) * (1 + cell(0, 1) / 100)) / abroad - v.one! / 1e4)).toBeLessThan(1e-4);
      const prices = (1 + cell(2, 1) / 100) / real;
      expect(Math.abs((cell(2, 3) * (1 + cell(0, 2) / 100)) / prices - v.two! / 1e4)).toBeLessThan(1e-4);
      const market = pick(t, /at \*\*(₹ [\d.]+)\*\*/);
      const dear = market * 1e4 > v.one!;
      expect(s.answer[3]!.text.includes(dear ? 'dear' : 'cheap')).toBe(true);
      expect(s.answer[3]!.text.includes('would borrow rupees')).toBe(dear);
      ways.add(dear);
    });
    expect(ways.size).toBe(2);
  });

  it('the look back: index, gain and price tell the same story', () => {
    const ways = new Set<boolean>();
    sweep(unit(3), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const worse = v.index! < 1000;
      expect(v.gain! < v.wanted!).toBe(worse);
      const price = pick(t, / for \*\*\D+([\d,]+)\*\*/) * (1 + pick(t, /and by \*\*(\d+)%/) / 100);
      expect(v.need! > price).toBe(worse);
      expect(Math.abs((price / v.need!) * 1000 - v.index!)).toBeLessThan(1.2);
      expect(t.includes(`is it ${worse ? 'above' : 'below'} the price`)).toBe(true);
      expect(s.answer[1]!.text.includes('**The statement is wrong**')).toBe(worse);
      ways.add(worse);
    });
    expect(ways.size).toBe(2);
  });

  it('observations: every one comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => SEEN.filter((x) => s.prompt.text.includes(x.seen)).forEach((x) => seen.add(x.seen)));
    expect(seen.size).toBe(SEEN.length);
  });
});

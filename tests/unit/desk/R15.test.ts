import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R15';
import { REMARKS } from '@/desk/P14/R15.theory';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R15.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, ''));
const quotes = (t: string) => [...t.matchAll(/bid (\d+\.\d+), ask (\d+\.\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const pick = (t: string, re: RegExp) => read(re.exec(t)![1]!);

describe('worked by hand from the printed figures', () => {
  it('covered arbitrage: one direction gains and the other loses, both come up', () => {
    const ways = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [spot, fwd] = quotes(t);
      const part = /Delivery in one year/.test(t) ? 1 : pick(t, /Delivery in (\d+) months/) / 12;
      const rates = [...t.matchAll(/([\d.]+)% on rupees, ([\d.]+)% on/g)].map((m) => [1 + (Number(m[1]) / 100) * part, 1 + (Number(m[2]) / 100) * part] as const);
      const [loan, deposit] = [rates[0]!, rates[1]!];
      const [sum, n] = [pick(t, /either \*\*₹ ([\d,]+)/), pick(t, /or \*\*\D+([\d,]+)\*\*/)];
      expect(sum / spot![1]).toBeCloseTo(n, 6);
      const home = n * deposit[1] * fwd![0] - sum * loan[0];
      const abroad = n * spot![0] * deposit[0] - n * loan[1] * fwd![1];
      expect(home * abroad).toBeLessThan(0);
      expect(Math.abs(Math.abs(home) - v.one!)).toBeLessThan(1.1);
      expect(Math.abs(Math.abs(abroad) - v.two!)).toBeLessThan(1.1);
      // The range agrees with the results.
      expect(fwd![0] * 1e4 > v.high!).toBe(home > 0);
      expect(fwd![1] * 1e4 < v.low!).toBe(abroad > 0);
      expect(v.low!).toBeLessThan(v.high!);
      expect(s.answer[4]!.text.includes('should borrow rupees')).toBe(home > 0);
      ways.add(home > 0);
    });
    expect(ways.size).toBe(2);
  });

  it('the card: premium and discount come up, and the bank is safe on each day', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [spot] = quotes(t);
      const p = s.prompt.tables![0]!.rows.map((r) => [read(String(r[1])), read(String(r[2]))] as const);
      const up = p[0]![0] < p[0]![1];
      const rate = (i: number, k: 0 | 1) => Math.round(spot![k] * 1e4) + (up ? p[i]![k] : -p[i]![k]);
      expect(s.answer[1]!.text).toContain((rate(1, 0) / 1e4).toFixed(4));
      expect(v.c! <= rate(1, 0) && v.c! <= rate(2, 0)).toBe(true);
      expect(v.d! >= rate(0, 1) && v.d! >= rate(1, 1)).toBe(true);
      expect(Math.min(rate(1, 1), rate(2, 1)) < v.b! && v.b! < Math.max(rate(1, 1), rate(2, 1))).toBe(true);
      expect(Math.abs(v.yearly! - (p[2]![0] / spot![0]) * 4)).toBeLessThan(0.51);
      expect(s.answer[0]!.text.includes(up ? '**add**' : '**take off**')).toBe(true);
      ways.add(up);
    });
    expect(ways.size).toBe(2);
  });

  it('spare rupees: both places win at times, and the balance rate explains it', () => {
    const ways = new Set<boolean>();
    sweep(unit(3), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [, fwd] = quotes(t);
      const abroad = v.covered! > v.home!;
      expect(fwd![0] * 1e4 > v.even!).toBe(abroad);
      expect(v.yield! > pick(t, /in rupees at \*\*([\d.]+)%/) * 100).toBe(abroad);
      expect(v.open!).toBeLessThan(v.home!);
      expect(Math.abs((v.covered! / fwd![0]) * pick(t, /only \*\*₹ ([\d.]+)\*\*/) - v.open!)).toBeLessThan(2);
      expect(s.answer[4]!.text.startsWith(`**(e) Advice**\n**${abroad ? 'The covered' : 'The deposit in rupees'}`)).toBe(true);
      ways.add(abroad);
    });
    expect(ways.size).toBe(2);
  });

  it('remarks: every one comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => REMARKS.filter((r) => s.prompt.text.includes(r.says)).forEach((r) => seen.add(r.says)));
    expect(seen.size).toBe(REMARKS.length);
  });
});

import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V10';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V10.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('two rights: a copy with part of the plant and a loan gives the same worth; the promise is paid for at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [t, c] = [s.prompt.text, values(s)];
      const [v, good, bad] = [read(t, /are worth ₹ ([\d,]+) today/), read(t, /will be ₹ ([\d,]+) if/), read(t, /well and ₹ ([\d,]+) if not/)];
      const [cost, share, price, fee, r] = [read(t, / for ₹ ([\d,]+), a price/), read(t, /by (\d+)%\. This right/), read(t, /plant for ₹ ([\d,]+) if/), read(t, /pay ₹ ([\d,]+) today/), read(t, /rate is (\d+)%/) / 100];
      const copy = (g: number, b: number) => { const h = (g - b) / (good - bad); return h * v + (b - h * bad) / (1 + r); };
      expect(Math.abs(copy((share / 100) * good - cost, 0) - c.grow!)).toBeLessThan(1.5);
      expect(Math.abs(copy(0, price - bad) - c.sell!)).toBeLessThan(1.5);
      expect((share / 100) * bad).toBeLessThan(cost);
      const pays = c.sell! > fee;
      expect(s.answer[4]!.text.includes('Go ahead and pay for the promise.')).toBe(pays);
      seen.add(pays);
    });
    expect(seen.size).toBe(2);
  });

  it('three dates: waits at times and builds at others, and the choice after a rise differs too', () => {
    const [today, later] = [new Set<string>(), new Set<string>()];
    sweep(unit(2), (s) => {
      const c = values(s);
      const waits = s.answer[6]!.text.includes('**Wait.**');
      expect(c.wait! > c.now!).toBe(waits);
      today.add(String(waits));
      const row = s.answer[2]!.tables![0]!.rows[4]!;
      later.add(row[1]!.slice(2, 6));
      // The plan that waits is a claim on two points of year 1.
      const r = read(s.prompt.text, /rate is (\d+)%/) / 100;
      expect(Math.abs(((c.chance! / 100) * c.high! + (1 - c.chance! / 100) * c.low!) / (1 + r) - c.wait!)).toBeLessThan(1);
    });
    expect(today.size).toBe(2);
    expect(later.size).toBe(2);
  });

  it('two stages: the lower volatility gives the lower worth, and the advice holds only at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      expect(c.weak!).toBeLessThan(c.right!);
      expect(c.plan!).toBe(c.right! - c.loss!);
      const holds = c.weak! > c.loss!;
      expect(s.answer[4]!.text.includes('**Build the first stage.**')).toBe(holds);
      seen.add(holds);
    });
    expect(seen.size).toBe(2);
  });
});

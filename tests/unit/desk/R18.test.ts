import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R18';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R18.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-').replace('+', ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const cell = (s: DeskSheet, t: number, r: number, c: number) => read(s.prompt.tables![t]!.rows[r]![c]!);
const MONTHS: Record<string, number> = { three: 3, four: 4, six: 6 };

describe('worked by hand from the printed figures', () => {
  it('whole question: each way is played through to the due date, and limits decide at times', () => {
    const [advice, options, blocked] = [new Set<string>(), new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const m = MONTHS[/be paid in (\w+) months/.exec(s.prompt.text)![1]!]!;
      const [n, limit, budget, strike, premium, low, high] = [/The bill of \D*([\d,]*\d)/, /at most ₹ ([\d,]+\d)/, /no more than ₹ ([\d,]+\d)/, /due date at ₹ (\d+) per/, /premium of ₹ ([\d.]+\d) per/, /is then worth ₹ ([\d.]+\d)/, /and of ₹ ([\d.]+\d) on the due/].map((x) => pick(s, x)) as [number, number, number, number, number, number, number];
      const [ask, fwd, borrow, place] = [cell(s, 0, 0, 2), cell(s, 0, 1, 2), cell(s, 1, 0, 2), cell(s, 1, 1, 1)];
      expect(Math.abs(v.forward! - n * fwd)).toBeLessThan(0.51);
      // The dollars bought today grow to the bill, and nothing is left over.
      const bought = v.today! / ask;
      expect(Math.abs(bought + (bought * place * m) / 1200 - n)).toBeLessThan(0.02);
      expect(Math.abs(v.today! * (1 + (borrow * m) / 1200) - v.money!)).toBeLessThan(0.6);
      expect(Math.abs(n * premium * (1 + (borrow * m) / 1200) - v.premium!)).toBeLessThan(0.51);
      expect(v.cap! - v.premium!).toBe(Math.round(n * strike));
      expect(Math.abs(v.cheap! - v.premium! - n * low)).toBeLessThan(0.51);
      expect(low).toBeLessThan(strike);
      expect(high).toBeGreaterThan(strike);
      const even = read(/\*\*₹ ([\d.]+)\*\*/.exec(s.answer[3]!.text)![1]!);
      expect(Math.abs(n * even + v.premium! - v.forward!)).toBeLessThan(n * 0.0001 + 1);
      const said = /take the ([\w ]+)\./.exec(s.answer[4]!.text)![1]!;
      const fits = v.today! <= limit;
      expect(said).toBe(v.money! < v.forward! && fits ? 'money market' : 'forward contract');
      expect(s.answer[4]!.text.includes('ruled out.** It could cost')).toBe(v.cap! > budget);
      expect(n * high).toBeGreaterThan(budget);
      advice.add(said); options.add(v.cap! > budget); blocked.add(v.money! < v.forward! && !fits);
    });
    expect([advice.size, options.size, blocked.size]).toEqual([2, 2, 2]);
  });

  it('early money: at the largest discount both ways bring the same, and every way wins at times', () => {
    const best: string[] = [];
    sweep(unit(2), (s) => {
      const v = values(s);
      const m = MONTHS[/has (\w+) months to pay/.exec(s.prompt.text)![1]!]!;
      const [n, loan, d, abroad] = [/buyer owes \D*([\d,]*\d)/, /rupee loan at (\d+)%/, /discount of ([\d.]+)%/, /borrows [A-Za-z ]+ at (\d+)%/].map((x) => pick(s, x)) as [number, number, number, number];
      const [bid, fwd] = [cell(s, 0, 0, 1), cell(s, 0, 1, 1)];
      const keep = 1 + (loan * m) / 1200;
      expect(Math.abs(v.cash! - n * bid * (1 - d / 100))).toBeLessThan(0.51);
      expect(Math.abs(v.early! - v.cash! * keep)).toBeLessThan(0.51);
      expect(Math.abs(v.forward! - n * fwd)).toBeLessThan(0.51);
      expect(Math.abs(v.money! / keep / bid * (1 + (abroad * m) / 1200) - n)).toBeLessThan(0.1);
      const other = Math.max(v.forward!, v.money!);
      expect(Math.abs((n * bid * keep * (1 - v.most! / 10000)) / other - 1)).toBeLessThan(0.0001);
      expect(v.early! > other).toBe(d < v.most! / 100);
      const said = /Best is ([\w ]+)\*\*/.exec(s.answer[1]!.text)![1]!;
      expect(said).toBe(v.early! > other ? 'payment today with the discount' : v.forward! > v.money! ? 'the forward sale' : 'the money market');
      best.push(said);
    });
    for (const w of ['payment today with the discount', 'the forward sale', 'the money market']) expect(best.filter((x) => x === w).length, w).toBeGreaterThan(20);
  });

  it('netting: payments settle every debt, and the company buys or sells its net sum', () => {
    const sides = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const owes = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => (x === '—' ? 0 : read(x))));
      const net = owes.map((r, i) => owes.reduce((a, q) => a + q[i]!, 0) - r.reduce((a, b) => a + b, 0));
      expect(net.reduce((a, b) => a + b, 0)).toBe(0);
      expect(s.answer[0]!.tables![0]!.rows.slice(0, 4).map((r) => read(r[3]!))).toEqual(net);
      expect(v.before).toBe(owes.flat().reduce((a, b) => a + b, 0));
      expect(v.after).toBe(net.map(Math.abs).reduce((a, b) => a + b, 0) / 2);
      const fee = pick(s, /costs ([\d.]+)% of the sum/);
      expect(Math.abs(v.saving! - ((v.before! - v.after!) * 1000 * fee) / 100)).toBeLessThan(1e-6);
      const [bid, ask] = [cell(s, 1, 1, 1), cell(s, 1, 1, 2)];
      const gets = owes.reduce((a, q) => a + q[0]!, 0) * 1000;
      const pays = owes[0]!.reduce((a, b) => a + b, 0) * 1000;
      expect(Math.abs(v.sum! - Math.abs(gets - pays) * (gets > pays ? bid : ask))).toBeLessThan(0.51);
      const now = gets > pays ? v.sum! : -v.sum!;
      expect(Math.abs(now - (gets * bid - pays * ask) - v.lost!)).toBeLessThan(1.1);
      sides.add(gets > pays);
    });
    expect(sides.size).toBe(2);
  });

  it('owners: every case comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});

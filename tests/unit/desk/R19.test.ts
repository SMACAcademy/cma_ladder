import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R19';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R19.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/^[A-Z$€£₹ ]+(?=\d)/, '').replace(/[₹,%\s*]/g, '').replace('−', '-').replace('+', ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const cell = (s: DeskSheet, t: number, r: number, c: number) => read(s.prompt.tables![t]!.rows[r]![c]!);
const MONTHS: Record<string, number> = { two: 2, three: 3, four: 4 };

describe('worked by hand from the printed figures', () => {
  it('whole question: the books of the firm close in foreign money, and the rupees agree', () => {
    const [wise, signs] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const [n, k, a, b, c, loan] = [/sold \D*([\d,]*\d) forward/, /30 June, at ₹ ([\d.]+\d) per/, /Buyer A pays \D*([\d,]*\d)/, /Buyer B, who owed \D*([\d,]*\d)/, /Buyer C, who owes \D*([\d,]*\d)/, /loan at (\d+)% a year/].map((x) => pick(s, x)) as [number, number, number, number, number, number];
      expect(a + b + c).toBe(n);
      const rate = Number(/interest at (\d+)%/.exec(s.conventions[1]!)![1]);
      const [bid1, ask2, spotAsk, nextBid] = [cell(s, 0, 0, 1), cell(s, 0, 1, 2), cell(s, 0, 2, 2), cell(s, 0, 3, 1)];
      // Part A: spot sale and cancellation, less interest on the outlay.
      const plainWay = a * (bid1 + k - ask2);
      expect(Math.abs(v.early! - (plainWay - (a * (k - bid1) * rate) / 600))).toBeLessThan(2);
      const diff = k - spotAsk;
      expect(Math.abs(v.closed! - Math.abs(b * diff))).toBeLessThan(0.51);
      expect(Math.abs(v.moved! - Math.abs(c * diff))).toBeLessThan(0.51);
      expect(Math.abs(v.later! - c * nextBid)).toBeLessThan(0.51);
      expect(Math.abs(v.all! - (plainWay - (a * (k - bid1) * rate) / 600 + (b + c) * diff + c * nextBid))).toBeLessThan(4);
      const rows = s.answer[2]!.tables![0]!.rows;
      expect(rows.slice(0, 3).reduce((t, r) => t + read(r[4]!), 0)).toBe(v.all);
      expect(read(rows[1]![2]!)).toBe(diff > 0 ? v.closed : -v.closed!);
      const good = v.early! * (1 + loan / 600) > a * k;
      expect(s.answer[4]!.text.includes('was wise')).toBe(good);
      wise.add(good); signs.add(diff > 0);
    });
    expect([wise.size, signs.size]).toEqual([2, 2]);
  });

  it('late ship: both ways are carried to the new date, and each wins at times', () => {
    const [ways, gains] = [[] as boolean[], new Set<boolean>()];
    sweep(unit(2), (s) => {
      const v = values(s);
      const m = MONTHS[/arrive only in (\w+) months/.exec(s.prompt.text)![1]!]!;
      const [n, k, loan] = [/bought \D*([\d,]*\d) forward/, /its bank at ₹ ([\d.]+\d) per/, /borrows them at (\d+)%/].map((x) => pick(s, x)) as [number, number, number];
      const [bid, fwd] = [cell(s, 0, 0, 1), cell(s, 0, 1, 2)];
      const g = 1 + (loan * m) / 1200;
      expect(Math.abs(v.cash! - Math.abs(n * (bid - k)))).toBeLessThan(0.51);
      expect(Math.abs(v.roll! - n * (fwd + (k - bid) * g))).toBeLessThan(1.6);
      expect(Math.abs(v.pay! - n * k * g)).toBeLessThan(1.1);
      expect(v.gap).toBe(Math.abs(v.pay! - v.roll!));
      // The contract rate drops out of the choice: only interest on the spot rate against the way to the forward rate counts.
      expect(Math.abs(v.pay! - v.roll! - n * (bid * g - fwd))).toBeLessThan(2.6);
      const extend = s.answer[3]!.text.includes('Advice: extend');
      expect(extend).toBe(v.roll! < v.pay!);
      ways.push(extend); gains.add(bid > k);
    });
    expect(ways.filter(Boolean).length).toBeGreaterThan(40);
    expect(ways.filter((x) => !x).length).toBeGreaterThan(20);
    expect(gains.size).toBe(2);
  });

  it('drawer: each contract is closed by the opposite deal, and gains are kept back', () => {
    sweep(unit(3), (s) => {
      const v = values(s);
      let [kept, silence] = [0, 0];
      s.prompt.tables![0]!.rows.forEach((r, i) => {
        const [n, k, swap] = [read(r[2]!), read(r[3]!), read(r[4]!)];
        const rates = s.prompt.tables![1]!.rows[i]!.slice(1).map(read);
        expect(r[2]!.startsWith(s.prompt.tables![1]!.rows[i]![0]!)).toBe(true);
        const result = (bid: number, ask: number) => (r[1] === 'sold' ? n * k - n * ask : n * bid - n * k);
        const [x, y] = [result(rates[0]!, rates[1]!), result(rates[2]!, rates[3]!)];
        const charge = v[`c${i + 1}`]!;
        expect(Math.abs(charge - n * swap - (y < 0 ? -y : 0))).toBeLessThan(0.51);
        kept += y > 0 ? y : 0;
        silence += x + charge;
      });
      expect(v.total).toBe(v.c1! + v.c2! + v.c3!);
      expect(Math.abs(v.cost! - silence)).toBeLessThan(2);
      expect(Math.abs(read(/gains of (₹ [\d,]+)/.exec(s.answer[3]!.text)![1]!) - kept)).toBeLessThan(2);
      const [a, b, sign, c, d] = /Check: ([\d,]+) \+ ([\d,]+) ([−+]) ([\d,]+) = ([\d,]+)\./.exec(s.answer[3]!.text)!.slice(1).map((x) => (/\d/.test(x) ? read(x) : x)) as [number, number, string, number, number];
      // Each charge is rounded once, as loss and swap together.
      expect(Math.abs(a + b + (sign === '+' ? c : -c) - d)).toBeLessThanOrEqual(0);
    });
  });

  it('counter: every request comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});

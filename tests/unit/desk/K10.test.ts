import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K10';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const text = (s: Sheet) => s.answer.map((a) => a.text).join('\n');
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;
const near = (s: Sheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const v = (s: Sheet) => values(s) as Record<string, number>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));

describe('the written questions of K10 hold together', () => {
  it('sizes: two whole questions and two halves', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 14, 7]));

  it('three parts: the statement adds up, either part may win, and the note picks the part that cannot do it', () => {
    const best = new Set<string>();
    sweep(unit(1), (s) => {
      const t = /^Cost of buying/;
      for (const c of [1, 2]) expect(line(s, t, /^Extra price/, c) - line(s, t, /^Less: Hire/, c) - line(s, t, /^Less: Rent/, c)).toBe(line(s, t, /^Net cost/, c));
      const rows = s.prompt.tables![0]!.rows;
      const [want, now] = [near(s, /whole need of ([\d,]+)/), near(s, /full at ([\d,]+)/)];
      const rate = near(s, /overhead of ₹ ([\d,]+)/);
      for (const r of rows) expect(num(r[2]) + rate * num(r[1])).toBe(num(r[3]));
      const saved = rows.map((r) => num(r[3]) - num(r[4]));
      expect(saved[2]).toBe(Math.max(...saved));
      expect(num(rows[2]![1]) * want).toBeLessThan(v(s).missing!);
      const b = v(s).first! < v(s).second! ? 0 : 1;
      best.add(rows[b]![0]!);
      expect(text(s)).toContain(`**Buy the ${rows[b]![0]!.toLowerCase()}.**`);
      // With the turning price in the table the two parts cost the same.
      expect(Math.min(v(s).first!, v(s).second!) + want * (v(s).turn! - num(rows[b]![4]))).toBe(Math.max(v(s).first!, v(s).second!));
      expect((want - now) * near(s, /contribution of ₹ ([\d,]+)/) - Math.min(v(s).first!, v(s).second!)).toBe(v(s).rise);
    });
    expect(best.size).toBe(2);
  });

  it('two departments: each plan may win, and the turning price does what it says', () => {
    const best = new Set<string>();
    sweep(unit(2), (s) => {
      // Straps with sewing sent out can be cheaper than all three, so mixtures are ruled out.
      expect(s.prompt.text).toContain('no two can be mixed');
      const c = [v(s).one!, v(s).two!, v(s).three!];
      const k = c.indexOf(Math.min(...c));
      best.add(String(k));
      expect(text(s)).toContain(`**Plan ${k + 1} is best.**`);
      const [kv, kp] = [near(s, /It costs ₹ ([\d,]+) to make/), near(s, /variable cost, and ₹ ([\d,]+) to buy/)];
      expect((c[0]! / (kp - kv)) * (v(s).turn! - kv)).toBe(Math.min(c[1]!, c[2]!));
    });
    expect(best.size).toBe(3);
  });

  it('vans: columns and rows add up, and both answers come up', () => {
    const good = new Set<boolean>();
    sweep(unit(3), (s) => {
      const [a, b] = [/^Vans kept/, /^Carrier/];
      for (const c of [1, 2, 3, 4]) {
        const kept = [/^Drivers/, /^Diesel/, /^Rent/, /^Overhaul/].reduce((t, re) => t + line(s, a, re, c), 0) - line(s, a, /^Less/, c);
        expect(line(s, a, /^Net/, c)).toBe(kept);
      }
      const paid = [/^Fee/, /^Clerk/, /^Pay on/].reduce((t, re) => t + line(s, b, re, 4), 0) - line(s, b, /^Less/, 4);
      expect(paid).toBe(v(s).hand);
      expect([1, 2, 3].reduce((t, c) => t + line(s, a, /^Net/, c), 0)).toBe(v(s).kept);
      expect([1, 2, 3].reduce((t, c) => t + line(s, b, /^Fee/, c), 0)).toBe(line(s, b, /^Fee/, 4));
      const cheap = v(s).hand! < v(s).kept!;
      good.add(cheap);
      expect(text(s)).toContain(cheap ? 'Take the contract.' : 'Keep the vans, unless');
      // The manager always sees a saving, right or wrong.
      const fee = near(s, /3 years: ₹ ([\d,]+) a trip/);
      expect(near(s, /come to ₹ ([\d,]+) a trip/)).toBeGreaterThan(fee);
      expect(v(s).limit! > fee).toBe(cheap);
    });
    expect(good.size).toBe(2);
  });

  it('hotel order: either lot may be better, and at the turning price both are equal', () => {
    const better = new Set<boolean>();
    sweep(unit(4), (s) => {
      const [units4, cost, lot] = [near(s, /for ([\d,]+) brass/), near(s, /cost of a lamp is ₹ ([\d,]+)/), near(s, /smaller lot of ([\d,]+)/)];
      expect(units4 * (v(s).level! - cost) - v(s).cost!).toBe(v(s).small);
      expect(lot).toBeLessThan(units4);
      expect(s.prompt.text).toContain('but no other number');
      const whole = v(s).whole! > v(s).small!;
      better.add(whole);
      expect(text(s)).toContain(whole ? 'Take the whole order.' : 'Offer the smaller lot.');
      expect(text(s)).toContain(`**${inr(v(s).level!)}**`);
    });
    expect(better.size).toBe(2);
  });
});

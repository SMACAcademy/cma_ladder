import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V23';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V23.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));
const num = (s: string | undefined) => (s!.startsWith('−') ? -1 : 1) * Number(s!.replace(/[^\d.]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('plan and single payment: parts of the money at each NAV, and both outcomes occur', () => {
    const [wins, losses] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const c = values(s);
      const [paid, out] = s.prompt.tables!.map((t) => t.rows.map((r) => num(r[1])));
      const now = read(s.prompt.text, /NAV is ₹ (\d+)\./);
      const [each, w] = [read(s.prompt.text, /put ₹ ([\d,]+) into/), read(s.prompt.text, /takes out ₹ ([\d,]+) at/)];
      // Worth without counting units: each instalment grows with the NAV.
      expect(c.plan).toBeCloseTo(paid!.reduce((t, x) => t + (each * now) / x, 0), 6);
      expect(c.once).toBeCloseTo((4 * each * now) / paid![0]!, 6);
      // The money left, month by month.
      let [money, nav] = [c.plan!, now];
      for (const x of out!) { money = (money * x) / nav - w; nav = x; }
      expect(c.rest).toBeCloseTo(money, 4);
      const text = s.answer.map((a) => a.text).join('\n');
      expect(/ahead\./.test(text)).toBe(c.plan! > c.once!);
      wins.add(c.plan! > c.once!);
      losses.add(c.plan! < 4 * each);
    });
    expect(wins.size + losses.size).toBe(4);
  });

  it('three options: growth less the tax and what it would have earned is the reinvestment option', () => {
    const lead = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const g = s.prompt.tables![0]!.rows.map((r) => 1 + num(r[1]) / 100);
      const d = s.prompt.tables![0]!.rows.map((r) => (r[2] === 'none' ? 0 : num(r[2])));
      const [start, n, tax, e] = [read(t, /NAV of ₹ (\d+): growth/), read(t, /got ([\d,]+) units/), read(t, /holds back (\d+)%/) / 100, read(t, /grown by ([\d.]+) percentage/) / 100];
      expect(Math.abs(c.growth! - n * start * g[0]! * g[1]! * g[2]!)).toBeLessThan(0.03 * n);
      const a1 = start * g[0]! - d[0]!;
      const a2 = a1 * g[1]! - d[1]!;
      expect(Math.abs(c.payout! - n * (a2 * g[2]! + (d[0]! + d[1]!) * (1 - tax)))).toBeLessThan(0.03 * n);
      // Each reinvestment multiplies the holding by the NAV before it, less the tax, over the NAV after it.
      const again = n * a2 * g[2]! * (1 + (d[0]! * (1 - tax)) / a1) * (1 + (d[1]! * (1 - tax)) / a2);
      expect(Math.abs(c.again! - again)).toBeLessThan(0.04 * n);
      expect(Math.abs(c.gap! + c.growth! - n * start * (g[0]! + e) * (g[1]! + e) * (g[2]! + e))).toBeLessThan(1);
      expect(c.growth!).toBeGreaterThan(c.again!);
      lead.add(c.growth! > c.payout!);
    });
    expect(lead.size).toBe(2);
  });

  it('three options: the reason for the lag of the payout option fits the figures, and one point is one point', () => {
    const [reasons, points] = [new Set<string>(), new Set<string>()];
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const answer = s.answer.map((a) => a.text).join('\n');
      const tax = read(t, /holds back (\d+)%/) / 100;
      // Without any tax, the payout investor would have the payouts in full.
      const untaxed = c.payout! + (c.cash! * tax) / (1 - tax);
      const reason = /is ahead/.test(answer) ? 'ahead' : /only because of the tax/.test(answer) ? 'tax' : 'growth';
      expect(reason).toBe(c.payout! > c.growth! ? 'ahead' : untaxed > c.growth! ? 'tax' : 'growth');
      reasons.add(reason);
      const [, e, word] = /grown by ([\d.]+) (percentage points?) more/.exec(t)!;
      expect(word).toBe(e === '1' ? 'percentage point' : 'percentage points');
      points.add(e!);
    });
    expect(reasons.size).toBe(3);
    expect(points.has('1')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R14';
import { DISPUTES } from '@/desk/P14/R14.theory';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R14.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*USA$€£+]/g, '').replace('−', '-'));
const quotes = (t: string) => [...t.matchAll(/bid (\d+\.\d+), ask (\d+\.\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const pick = (t: string, re: RegExp) => read(re.exec(t)![1]!);

describe('worked by hand from the printed figures', () => {
  it('the round: both directions are played through, and the advice goes both ways', () => {
    const [ways, advice] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [r, u, d] = quotes(t);
      const [money, fee] = [pick(t, /can use \*\*₹ ([\d,]+)/), pick(t, /charges \*\*₹ ([\d,]+)/)];
      const one = ((money / r![1] / u![1]) * d![0]);
      const two = ((money / d![1]) * u![0] * r![0]);
      expect(Math.abs(Math.max(one, two) - v.end!)).toBeLessThan(0.6);
      expect(Math.abs(Math.min(one, two) - v.other!)).toBeLessThan(0.6);
      // The two quotations do not overlap, and the loss is larger than the gain.
      expect(d![0] > r![1] * u![1] || d![1] < r![0] * u![0]).toBe(true);
      expect(money - v.other!).toBeGreaterThan(v.end! - money);
      const deal = v.end! - money - 3 * fee > 0;
      expect(s.answer[4]!.text.includes('**The dealer should make the round.**')).toBe(deal);
      expect(deal).toBe(v.smallest! < money);
      expect(Math.abs((v.smallest! * (v.end! - money)) / money / (3 * fee) - 1)).toBeLessThan(0.01);
      // Middle amounts of the table lead to the end.
      const rows = s.answer[1]!.tables![0]!.rows.map((x) => read(x[2]!));
      expect(Math.abs(rows[2]! * (one > two ? d![0] : r![0]) - v.end!)).toBeLessThan(2);
      ways.add(one > two);
      advice.add(deal);
    });
    expect([ways.size, advice.size]).toEqual([2, 2]);
  });

  it('the importer: paying out of dollars always wins, and each way in rupees wins at times', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [r, l, d] = quotes(t);
      const [receipt, owed] = [pick(t, /received \*\*US \$ ([\d,]+)/), pick(t, /must pay \*\*\D+([\d,]+)\*\*/)];
      expect(v.dollars! * l![0]).toBeCloseTo(owed, 4);
      const inRupees = [owed * d![1], v.dollars! * r![1]];
      const best = receipt * r![0] - Math.min(...inRupees);
      expect(Math.abs((receipt - v.dollars!) * r![0] - best - v.gain!)).toBeLessThan(2);
      const dollar = inRupees[1]! < inRupees[0]!;
      expect(s.answer[1]!.text.includes('The way through the dollar is cheaper')).toBe(dollar);
      ways.add(dollar);
    });
    expect(ways.size).toBe(2);
  });

  it('two places: the gain, the smallest sum and the loss after the move', () => {
    const ways = new Set<boolean>();
    sweep(unit(3), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [h, a] = quotes(t);
      const [amount, fee, move] = [pick(t, /can move \*\*\D+([\d,]+)\*\*/), pick(t, /costs \*\*₹ ([\d,]+)/), pick(t, /sale is ₹ ([\d.]+\d) lower/)];
      const here = amount * (100 / a![1]) - amount * h![1];
      const there = amount * h![0] - amount * (100 / a![0]);
      expect(here > 0 && there > 0).toBe(false);
      const gain = Math.max(here, there);
      expect(Math.abs(gain - 2 * fee - v.net!)).toBeLessThan(0.6);
      expect(Math.abs(gain - amount * move - 2 * fee + v.hurt!)).toBeLessThan(1.1);
      expect(Math.abs((v.smallest! * gain) / amount / (2 * fee) - 1)).toBeLessThan(0.011);
      ways.add(here > there);
    });
    expect(ways.size).toBe(2);
  });

  it('disputes: every one comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => DISPUTES.filter((d) => s.prompt.text.includes(`On ${d.on}.`)).forEach((d) => seen.add(d.on)));
    expect(seen.size).toBe(DISPUTES.length);
  });
});

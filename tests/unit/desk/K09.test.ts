import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K09';
import { CASES } from '@/desk/P16/K09.notes';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K09.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const text = (s: Sheet) => s.answer.map((a) => a.text).join('\n');
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;
const near = (s: Sheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const v = (s: Sheet) => values(s) as Record<string, number>;

describe('the written questions of K09 hold together', () => {
  it('sizes: two whole questions and two halves', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 14, 7]));

  it('contract: the statement adds up, the estimate shows a loss, and the advice follows the figures', () => {
    const after = new Set<boolean>();
    sweep(unit(1), (s) => {
      const t = s.answer[0]!.tables![0]!;
      const nums = t.rows.map((r) => Number(r[1]!.replace(/[*,]/g, '')));
      expect(nums.slice(0, 8).reduce((a, b) => a + b, 0)).toBe(nums[8]);
      const price = near(s, /is offered ₹ ([\d,]+)/);
      expect(price - nums[8]!).toBe(v(s).gain);
      expect(near(s, /It comes to ₹ ([\d,]+)/)).toBeGreaterThan(price);
      // The lowest price is above the offer just when the longer hours turn the answer.
      const holds = v(s).safe! < price;
      after.add(holds);
      expect(Math.abs(price - v(s).safe!)).toBe(v(s).after);
      expect(text(s)).toContain(holds ? 'The contract is still worth taking.' : 'The contract is no longer worth taking');
      expect(text(s)).toContain(holds ? `Take the contract at ${inr(price)}` : `Ask for at least ${inr(v(s).safe!)}`);
      expect(cells(s)).toHaveLength(9);
    });
    expect(after.size).toBe(2);
  });

  it('half-made machine: columns add up, and the best choice is named', () => {
    const best = new Set<string>();
    sweep(unit(2), (s) => {
      const t = /^What each choice/;
      const nets = [1, 2, 3].map((c) => line(s, t, /^Price/, c) - line(s, t, /^Less: Material/, c) - line(s, t, /^Less: New/, c) - line(s, t, /^Less: Fitters/, c));
      expect([1, 2, 3].map((c) => line(s, t, /^Net gain/, c))).toEqual(nets);
      const [a, b, c] = nets as [number, number, number];
      const top = Math.max(a, b, c);
      expect(top).not.toBe(c);
      const name = top === a ? 'Finish it' : 'Convert it';
      best.add(name);
      expect(text(s)).toContain(`**${name}.** It is ${inr(v(s).gap!)} better than`);
      expect([a, b, c].sort((x, y) => y - x)[1]).toBe(top - v(s).gap!);
      // The owner would turn down every price on offer.
      const back = near(s, /We still have ₹ ([\d,]+)/);
      for (const col of [1, 2, 3]) expect(line(s, t, /^Price/, col)).toBeLessThan(back);
    });
    expect(best.size).toBe(2);
  });

  it('coaches: whole buses, the cheaper source, and the further people judged by one more bus', () => {
    const [source, agree] = [new Set<string>(), new Set<string>()];
    sweep(unit(3), (s) => {
      const t = /^For one month/;
      const sum = (c: number) => line(s, t, /^Fuel/, c) + line(s, t, /^Casual/, c) + line(s, t, /^(Town|Hired)/, c);
      expect(sum(2)).toBe(v(s).cost);
      expect(sum(1) * 25).toBe(sum(2));
      expect((v(s).buses! - 1) * near(s, /A bus has (\d+)/)).toBeLessThan(near(s, /bring ([\d,]+)/));
      const [asked, pay] = [near(s, /send (\d+) more people/), near(s, /and offers ₹ ([\d,]+) a month for each/)];
      expect(asked >= v(s).heads!).toBe(asked * pay > v(s).one!);
      expect(text(s)).toContain(asked >= v(s).heads! ? 'so the firm should agree' : 'so the firm should not agree at this price');
      // One more bus takes them, and the free seats do not.
      const seats = near(s, /A bus has (\d+)/);
      const spare = seats * v(s).buses! - near(s, /bring ([\d,]+)/);
      expect(asked).toBeGreaterThan(spare);
      expect(asked).toBeLessThanOrEqual(seats + spare);
      // Filling the free seats alone would be better still, so the question rules it out.
      expect(spare).toBeGreaterThanOrEqual(2);
      expect(s.prompt.text).toContain('all of them travel or none');
      const least = /ask for at least ₹ ([\d,]+) a head/.exec(text(s))?.[1];
      if (least !== undefined) {
        const head = Number(least.replace(/,/g, ''));
        expect(head * asked).toBeGreaterThanOrEqual(v(s).one!);
        expect((head - 1) * asked).toBeLessThan(v(s).one!);
      }
      source.add(/(Take the bus|Hire the bus)/.exec(text(s))![1]!);
      agree.add(String(asked >= v(s).heads!));
      // The manager's sum is above the offer.
      expect(near(s, /days cost ₹ ([\d,]+)/)).toBeGreaterThan(near(s, /It offers ₹ ([\d,]+)/));
    });
    expect([source.size, agree.size]).toEqual([2, 2]);
  });

  it('contract by hand from the printed facts, for one seed', () => {
    const s = deskSheet(unit(1), 4);
    const w = (near(s, /contract needs ([\d,]+) hours/) - near(s, /and ([\d,]+) of these/)) * near(s, /which earn ₹ ([\d,]+)/);
    expect(w).toBe(v(s).welders);
  });

  it('notes: each case has rights and wrongs, and both cases come up', () => {
    for (const c of CASES) {
      expect(c.lines.filter((l) => l.right).length).toBeGreaterThanOrEqual(4);
      expect(c.lines.filter((l) => !l.right).length).toBeGreaterThanOrEqual(5);
      expect(new Set(c.lines.map((l) => l.note)).size).toBe(c.lines.length);
    }
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(s.prompt.text.slice(0, 12)));
    expect(seen.size).toBe(2);
  });
});

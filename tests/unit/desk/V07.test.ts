import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V07';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V07.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const cell = (x: string) => (/^[(−]/.test(x.replace(/\*/g, '')) ? -1 : 1) * Number(x.replace(/[^\d.]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('two plans: both win at times, the methods differ at times, and the text follows the table', () => {
    const [wins, orders] = [new Set<string>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const c = values(s);
      const [cs, fs] = s.prompt.tables!;
      const rf = fs!.rows[0]!.slice(1, 5).map(Number);
      const flows = /each year: ₹ ([\d,]+) for Plan A and ₹ ([\d,]+)/.exec(s.prompt.text)!.slice(1).map(cell);
      const pv = (i: number) => cs!.rows[i]!.slice(1).reduce((a, x, y) => a + Number(x) * flows[i]! * rf[y]!, 0);
      expect(c.sureA!).toBeCloseTo(pv(0), 4);
      expect(c.sureB!).toBeCloseTo(pv(1), 4);
      const differ = c.sureA! > c.sureB! !== c.rateA! > c.rateB!;
      expect(s.answer.some((p) => p.text.includes('a different order'))).toBe(differ);
      orders.add(differ);
      wins.add(/\*\*Choose (Plan [AB])\./.exec(s.answer.at(-1)!.text)![1]!);
      // The board trusts the years of the contract more than the rate does.
      expect(Number(cs!.rows[1]![4])).toBeGreaterThan(Number(/or \*\*(\d+)%\*\*/.exec(s.answer.map((p) => p.text).join(' '))![1]) / 100);
    });
    expect(wins.size).toBe(2);
    expect(orders.size).toBe(2);
  });

  it('group: the two rates average to the rate of the group, and the known trade varies', () => {
    const known = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const share = Number(/(\d+)% of the value of the group/.exec(t)![1]) / 100;
      const [rf, m, bg] = [/rate is (\d+)%/, /premium is (\d+)%/, /shares a beta of (\d\.\d+)/].map((r) => Number(r.exec(t)![1])) as [number, number, number];
      expect(share * c.known! + (1 - share) * c.other!).toBeCloseTo(rf + bg * m, 6);
      known.add(c.known! < c.other!);
      expect(c.cost).toBe(c.p! + c.q!);
    });
    expect(known.size).toBe(2);
  });

  it('rate or fixed cut: both pictures and both verdicts come up, and the hidden rates lie on both sides of the rate', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const k = Number(/at (\d+)% a year/.exec(s.prompt.text)![1]);
      expect(c.one!).toBeGreaterThan(k);
      expect(c.four!).toBeLessThan(k);
      const last = s.answer.at(-1)!.text;
      seen.add(`${last.includes('of the board fit')} ${last.includes('**Accept')}`);
    });
    expect(seen.size).toBe(4);
  });
});

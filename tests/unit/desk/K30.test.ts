import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K30';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('K30 written units', () => {
  it('belong to Paper 16, one of them a whole question, and the answer gives each directed box in its direction', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) {
      expect(u.paperId).toBe('P16');
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          if (way) expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
        }
      });
    }
  });

  it('worked by hand: more made than sold', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 600 | ₹ 595', '₹ 420 | ₹ 15,36,000 for all that was made', '3 hours at ₹ 40 | ₹ 4,44,000']);
    expect(s.prompt.text).toMatch(/make and sell 3,600\. .* 3,200 were sold at ₹ 595\. The works made 3,700 in 11,300 hours/);
    const marginal = 3200 * 595 - (1_536_000 - 500 * 420) - 444_000;
    expect(values(s)).toEqual({ budget: 3600 * 60, atProfit: 400 * 60, atContribution: 400 * 180, volume: 100 * 120, absorption: marginal + 500 * 120, marginal });
    // A slip in the budgeted profit runs through to both ends.
    for (const [id, own] of [['absorption', { budget: 200_000, atProfit: 24_000, volume: 12_000 }], ['marginal', { budget: 200_000, atContribution: 72_000 }]] as const) {
      expect(s.checkpoints.find((c) => c.id === id)!.fromOwn!(own)).toBe(values(s)[id]! - 16_000);
    }
  });

  it('worked by hand: three models in a changed market', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['4,500 | 3,850 | 480 | 300 | 150', '1,800 | 1,580 | 600 | 400 | 70', '2,700 | 2,070 | 830 | 560 | 180']);
    expect(s.prompt.text).toMatch(/9,000 pieces in all, a share of 25% .* came to 32,000 pieces/);
    const volume = 650 * 180 + 220 * 200 + 630 * 270;
    expect(values(s)).toEqual({ mix: volume - 1500 * 211, size: 1000 * 211, share: 500 * 211, quantity: 1500 * 211, volume, atProfit: 180 * 90 - 100 * 30 - 80 * 130 });
    let turned = 0;
    sweep(unit(2), (x) => { if (/It has the opposite direction/.test(JSON.stringify(x.answer))) turned++; });
    expect(turned).toBeGreaterThan(0);
  });

  it('worked by hand: two offers and a region without one', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['1,500 | 1,980', '1,500 | 1,840', '1,500 | 1,460']);
    expect(s.prompt.text).toMatch(/at ₹ 590\. The variable cost is ₹ 350/);
    expect(values(s)).toEqual({ volNorth: 480 * 240, cut: 1980 * 15, volSouth: 340 * 240, paid: 1840 * 40, effNorth: 1980 * 225 - 1460 * 240, effSouth: 1840 * 200 - 1460 * 240 });
    const ends = new Set<string>();
    sweep(unit(3), (x) => ends.add(/Choice: ([^.*]+)\./.exec(JSON.stringify(x.answer))![1]!));
    expect(ends).toEqual(new Set(['the price cut', 'the commission', 'neither offer']));
  });

  it('worked by hand: more sold and less profit, in every sheet', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['nil | 340', '2,360 | 1,740', '2,020 | 2,080']);
    expect(values(s)).toEqual({ m1: 2020 * 280 - 264_000, m2: 2080 * 280 - 264_000, v1: 160 * 120, a1: 2020 * 160 + 160 * 120, a2: 2080 * 160 - 460 * 120, paid: 0.05 * (342_400 - 320_000) });
    sweep(unit(4), (x) => {
      const v = values(x);
      expect(v.a1! + v.a2!).toBe(v.m1! + v.m2!);
      expect(v.m2!).toBeGreaterThan(v.m1!);
      expect(v.a2!).toBeLessThan(v.a1!);
    });
  });

  it('the two units that reject many draws build for every seed', () => {
    for (const n of [1, 3]) sweep(units[n]!, (s) => expect(units[n]!.verify(s)).toBe(true), 1500);
  });
});

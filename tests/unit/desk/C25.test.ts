import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C25';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C25.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const signed = (x = '') => (/^Nil$/.test(x.replace(/\*/g, '')) ? 0 : (/adverse/.test(x) ? -1 : 1) * Number(/[\d,]+/.exec(x)![0].replace(/,/g, '')));
/** The lines of the table of variances, with adverse amounts below zero; the last figure of a line is its total. */
const variances = (s: DeskSheet) => s.answer.flatMap((a) => a.tables ?? []).find((t) => t.caption?.startsWith('Material variances'))!.rows.map((r) => r.slice(1).map(signed));

describe('answers hold together over many seeds', () => {
  it('two materials: every line and column of the table adds up', () => {
    sweep(unit(1), (s) => {
      const [price, usage, cost] = variances(s) as [number[], number[], number[]];
      for (const l of [price, usage, cost]) expect(l[0]! + l[1]!).toBe(l[2]);
      for (const c of [0, 1, 2]) expect(price[c]! + usage[c]!).toBe(cost[c]);
      expect(Math.abs(cost[2]!)).toBe(values(s).cost);
    });
  });

  it('mix and yield: lines add up, and the parts make the usage and cost variances', () => {
    sweep(unit(2), (s) => {
      const [price, mix, yields] = variances(s) as [number[], number[], number[]];
      for (const l of [price, mix, yields]) expect(l[0]! + l[1]! + l[2]!).toBe(l[3]);
      expect(Math.abs(mix[3]! + yields[3]!)).toBe(values(s).usage);
      expect(Math.abs(price[3]! + mix[3]! + yields[3]!)).toBe(values(s).cost);
    });
  });

  it('worked back: price and usage always point opposite ways, and the firm gains in some months and loses in others', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const [price, usage] = s.prompt.tables![0]!.rows.slice(-2).map((r) => signed(r[1]!.replace('₹ ', ''))) as [number, number];
      expect(Math.sign(price)).toBe(-Math.sign(usage));
      expect(/\*\*gained\*\*/.test(all(s))).toBe(price + usage > 0);
      seen.add(price + usage > 0);
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('two materials with stock left', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toContain('made 600 units');
    expect(cells(s)).toEqual(['4 kg | 2 kg', '₹ 33 a kg | ₹ 80 a kg', '3,050 kg | 1,270 kg', '₹ 1,09,800 | ₹ 1,06,680', '550 kg | 100 kg']);
    // Paid 36 and 84. At standard, purchases are 1,00,650 + 1,01,600 = 2,02,250 against 2,16,480: 14,230. Stock holds 550 x 3 + 100 x 4 = 2,050 of it.
    // Standard cost 600 x (132 + 160) = 1,75,200; used 2,500 x 36 + 1,170 x 84 = 1,88,280.
    expect(values(s)).toEqual({ early: 14_230, gap: 2050, price: 12_180, cost: 13_080, usage: 900 });
  });

  it('mix and yield', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toContain('output was 2,052 kg');
    expect(s.conventions[0]).toContain('5% of input');
    expect(cells(s)).toEqual(['40 kg | ₹ 17 | 860 kg | ₹ 20', '35 kg | ₹ 31 | 755 kg | ₹ 29', '25 kg | ₹ 78 | 585 kg | ₹ 79']);
    // 100 kg of the mix cost 680 + 1,085 + 1,950 = 3,715. Needed 2,160 kg: 80,244. In the standard mix 2,200 kg: 81,730.
    // Used at standard prices: 14,620 + 23,405 + 45,630 = 83,655. Paid: 17,200 + 21,895 + 46,215 = 85,310.
    expect(values(s)).toEqual({ price: 85_310 - 83_655, mix: 83_655 - 81_730, yield: 81_730 - 80_244, usage: 83_655 - 80_244, cost: 85_310 - 80_244 });
  });

  it('figures worked back', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['5 kg', '₹ 53 a kg', '1,200', '₹ 2,76,000', '₹ 28,750 favourable', '₹ 13,250 adverse']);
    // 5,750 kg at 48 = 2,76,000 and at 53 = 3,04,750. 1,100 units need 5,500 kg, or 2,91,500.
    expect(values(s)).toEqual({ used: 5750, paid: 48, standard: 5500, units: 1100, cost: 15_500 });
    expect(5750 * 53 - 276_000).toBe(28_750);
    expect((5750 - 5500) * 53).toBe(13_250);
  });
});

describe('directions', () => {
  it('every box for a variance names the direction that the answer gives, so a wrong one cannot pass unseen', () => {
    const seen = new Set<string>();
    for (const n of [1, 2, 3])
      sweep(unit(n), (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints.filter((x) => /variance|variances|^Net effect/i.test(x.label) && !/^Difference/.test(x.label))) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
    expect(seen.size).toBe(2);
  });
});

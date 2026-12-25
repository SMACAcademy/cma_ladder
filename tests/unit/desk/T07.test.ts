import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T07';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T07.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string) => Number(x.replace(/[*,₹ ]/g, ''));

describe('answers hold together over many seeds', () => {
  it('rhythm: both costs are equal at the economic batch, and the present batch may be too small or too large', () => {
    let small = 0;
    sweep(unit(1), (s) => {
      const rows = s.answer[3]!.tables![0]!.rows;
      expect(rows[1]![1]).toBe(rows[3]![1]);
      expect(num(rows[4]![2]!) - num(rows[4]![1]!)).toBe(values(s).gap);
      if (num(rows[0]![2]!) > num(rows[0]![1]!)) small++;
    });
    expect(small).toBeGreaterThan(40);
    expect(small).toBeLessThan(160);
  });

  it('set-up: the new batch always saves more than the old one, and pays back sooner', () => {
    sweep(unit(2), (s) => {
      const rows = s.answer[3]!.tables![0]!.rows;
      expect(num(rows[2]![2]!)).toBeGreaterThan(num(rows[2]![1]!));
      expect(parseFloat(rows[3]![2]!)).toBeLessThan(parseFloat(rows[3]![1]!));
    });
  });

  it('machine: with the stretched batches, the hours are just enough', () => {
    sweep(unit(3), (s) => {
      const runs = [...s.answer[3]!.text.matchAll(/in ([\d,]+) runs/g)].map((m) => num(m[1]!));
      const c = cells(s).map((r) => r.split(' | ').map(num));
      const need = c.reduce((t, r, i) => t + r[0]! / r[1]! + runs[i]! * r[2]!, 0);
      expect(need).toBeCloseTo(num(/can work ([\d,]+) hours/.exec(s.prompt.text)![1]!), 6);
    });
  });

  it('machine: no other pair of batches that fits is cheaper than the stretched one', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = deskSheet(unit(3), seed);
      const c = cells(s).map((r) => r.split(' | ').map(num));
      const rate = num(/setting up costs ₹ ([\d,]+)/.exec(s.prompt.text)![1]!);
      const room = num(/can work ([\d,]+) hours/.exec(s.prompt.text)![1]!) - c.reduce((t, r) => t + r[0]! / r[1]!, 0);
      const best = values(s).cost! + values(s).extra!;
      // Share out the hours for set-ups between the two kinds in all ways.
      for (let part = 0.02; part < 1; part += 0.01) {
        const cost = [part, 1 - part].reduce((t, x, i) => {
          const [d, , h, hold] = c[i]!;
          const batch = d! / ((x * room) / h!);
          return t + x * room * rate + (batch / 2) * hold!;
        }, 0);
        expect(cost).toBeGreaterThanOrEqual(best - 1e-6);
      }
    }
  });
});

describe('worked by hand from the printed figures', () => {
  it('rhythm', () => {
    const s = deskSheet(unit(1), 1);
    expect(s.prompt.text).toMatch(/sells 88 .*its 300 working.*makes 220 a day.*costs ₹ 440, .* ₹ 8 a year.*batches of 4,400/s);
    // √(2 × 26,400 × 440 ÷ 4.8). ÷ 220. 25 − 10. 132 × 10. 12 × 440 × 2. 2,640 + 1,320 × 8 − 10,560.
    expect(values(s)).toEqual({ ebq: 2200, making: 10, free: 15, top: 1320, cost: 10560, gap: 2640 });
  });

  it('set-up', () => {
    const s = deskSheet(unit(2), 1);
    expect(s.prompt.text).toMatch(/needs 9,000 .*set-up costs ₹ 1,875.*stock costs ₹ 15 .*for ₹ 32,400.*by 64%.*upkeep of ₹ 900/s);
    // √22,50,000. × 15. 11,250 × 64%. 1,500 × 0.6. × 15. 22,500 − 13,500 − 900.
    expect(values(s)).toEqual({ old: 1500, before: 22500, keep: 7200, new: 900, after: 13500, net: 8100 });
    expect(s.answer[4]!.text).toContain('after **4 years**');
  });

  it('machine', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['81,000 | 90 | 9 | 18', '27,000 | 40 | 2 | 12']);
    expect(s.prompt.text).toMatch(/can work 1,740 hours.*costs ₹ 250/s);
    // √(2 × 81,000 × 2,250 ÷ 18). √(2 × 27,000 × 500 ÷ 12). 18 × 11. 1,575 + 198 − 1,740. 81,000 + 18,000. 49,500 × (1.2 + 1 ÷ 1.2 − 2).
    expect(values(s)).toEqual({ one: 4500, two: 1500, set: 198, missing: 33, cost: 99000, extra: 1650 });
  });
});

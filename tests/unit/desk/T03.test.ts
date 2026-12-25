import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T03';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T03.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('answers hold together over many seeds', () => {
  it('line: any stage can be the bottleneck', () => {
    const seen = new Set<number>();
    sweep(unit(1), (s) => {
      const each = s.prompt.tables![0]!.rows.map((r) => Number(r[1]) * Number(r[2]));
      seen.add(each.indexOf(values(s).line!));
    });
    expect(seen.size).toBe(4);
  });

  it('machines: the programme never makes buying needless altogether, and always pays', () => {
    sweep(unit(2), (s) => {
      const v = values(s);
      expect(v.need! - v.gap!).toBeLessThan(v.then!);
      expect(v.save).toBeGreaterThan(0);
    });
  });

  it('steps: both answers occur, one machine sometimes cannot break even, and the best profit beats the others', () => {
    let [three, never] = [0, 0];
    sweep(unit(5), (s) => {
      const v = values(s);
      const sold = Number(/can sell ([\d,]+) units/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const k = Number(s.prompt.tables![0]!.rows[0]![1]!.replace(/,/g, ''));
      const text = s.answer[3]!.text;
      expect(text.includes('**three machines')).toBe(sold > v.pays!);
      if (sold > v.pays!) three++;
      if (v.one! > k) never++;
      expect(s.answer[1]!.text.includes('with one machine')).toBe(v.one! <= k);
      expect(v.two!).toBeGreaterThan(k);
      expect(v.two!).toBeLessThan(2 * k);
      expect(v.three!).toBeGreaterThan(2 * k);
      expect(v.pays!).toBeLessThan(3 * k);
      expect(s.prompt.text).not.toContain('loaves');
    });
    for (const n of [three, never]) {
      expect(n).toBeGreaterThan(30);
      expect(n).toBeLessThan(170);
    }
  });

  it('expansion: the last year is held at the new capacity', () => {
    sweep(unit(3), (s) => {
      expect(values(s).last).toBe(Number(/capacity for ([\d,]+) units/.exec(s.prompt.text)![1]!.replace(/,/g, '')));
      expect(values(s).first!).toBeLessThan(values(s).last!);
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('line', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['4 | 30', '4 | 35', '5 | 25', '2 | 45']);
    expect(s.prompt.text).toMatch(/open 20 hours a day\. In 4 of.*finished 1,224 units.*for ₹ 8,400 a day.*contribution of ₹ 21,/s);
    // 120, 140, 125, 90. 90 × 16. 1,224 of 1,800 and of 1,440. 135 at wrapping, so 120. 30 × 16 × 21 = 10,080.
    expect(values(s)).toEqual({ line: 90, effective: 1440, use: 68, eff: 85, wider: 120, gain: 1680 });
  });

  it('steps in fixed cost', () => {
    const s = deskSheet(unit(5), 1);
    expect(cells(s)).toEqual(['400 | ₹ 55,200', '800 | ₹ 88,800', '1,200 | ₹ 1,10,400']);
    expect(s.prompt.text).toMatch(/sells for ₹ 230, and its variable cost is ₹ 110\..*can sell 900 units/s);
    // ÷ 120. Two full machines 96,000 − 88,800, three at 900 units 1,08,000 − 1,10,400. 800 + 21,600 ÷ 120.
    expect(values(s)).toEqual({ one: 460, two: 740, three: 920, profit: 7200, pays: 980 });
  });

  it('machines', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['50,000 | 18,000 | 20,000', '18 | 24 | 9', '500 | 300 | 200', '14 | 4 | 6']);
    // 15,000 + 7,200 + 3,000 and 1,400 + 240 + 600. ÷ 3,000 = 9.1; 7 owned. 26,320 ÷ 3,000 = 8.8. 4,20,000 − 2,30,000.
    expect(values(s)).toEqual({ hours: 27440, need: 10, gap: 3, after: 26320, then: 9, save: 190000 });
  });

  it('expansion', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['37,000 | 0.909', '41,000 | 0.826', '43,000 | 0.751', '48,000 | 0.683']);
    // 2,000, 6,000, 8,000 and 12,000 at ₹ 110, less 1,40,000 each: 72,720 + 4,29,520 + 5,55,740 + 8,05,940.
    expect(values(s)).toEqual({ first: 2000, last: 12000, flowFirst: 80000, flowLast: 1180000, pv: 1863920, npv: 363920 });
  });
});

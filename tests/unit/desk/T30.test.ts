import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T30';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T30.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string) => Number(x.replace(/[*,₹ ]/g, ''));

describe('T30: answers hold together over many seeds', () => {
  it('two systems: both decisions occur, and the table of costs adds up', () => {
    let pays = 0;
    sweep(unit(1), (s) => {
      const r = s.answer[2]!.tables![0]!.rows.map((x) => num(x[2]!));
      expect(r[0]! + r[1]! + r[2]!).toBe(r[3]);
      // At the economic order quantity, orders and cycle stock cost the same.
      expect(r[0]).toBe(r[1]);
      const last = s.answer[4]!.text;
      const saved = num(/watching, ₹ ([\d,]+)/.exec(s.prompt.text)![1]!);
      expect(last.includes('**pays**')).toBe(saved > values(s).more!);
      if (last.includes('**pays**')) pays++;
    });
    expect(pays).toBeGreaterThan(60);
    expect(pays).toBeLessThan(140);
  });

  it('two systems: the stock at the first look is one that constant watching can leave', () => {
    sweep(unit(1), (s) => {
      const [hand, late] = [/look, ([\d,]+) units/, /store, and (\d+) units/].map((r) => num(r.exec(s.prompt.text)![1]!)) as [number, number];
      const { point, lot, average } = values(s) as { point: number; lot: number; average: number };
      expect(hand + late).toBeGreaterThanOrEqual(point);
      expect(hand).toBeLessThanOrEqual(average + lot / 2);
    });
  });

  it('season: a sure forecast is worth the average loss of the best order, and the unit is a whole question', () => {
    expect([unit(3).marks, unit(3).minutes]).toEqual([14, 25]);
    sweep(unit(3), (s) => {
      const { few, many, best, worth } = values(s) as { few: number; many: number; best: number; worth: number };
      const loss = s.prompt.tables![0]!.rows.reduce((t, r) => t + (parseFloat(r[1]!) / 100) * (num(r[0]!) > best ? (num(r[0]!) - best) * few : (best - num(r[0]!)) * many), 0);
      expect(loss).toBeCloseTo(worth, 6);
    });
  });

  it('price list: the order kept under the limit of time is the cheapest of all that last short enough', () => {
    let [broken, small] = [0, 0];
    sweep(unit(2), (s, seed) => {
      const text = s.answer.map((p) => p.text).join('\n');
      const limit = num(/more than (\d+) months/.exec(s.prompt.text)![1]!);
      const [d, order, rate] = [/needs ([\d,]+)/, /order costs ₹ ([\d,]+)/, /costs (\d+)% of its price/].map((r) => num(r.exec(s.prompt.text)![1]!)) as [number, number, number];
      const bands = s.prompt.tables![0]!.rows.map((r) => [num(/^[\d,]+/.exec(r[0]!)![0]), num(r[1]!)] as const);
      const cheapest = (most: number) => {
        let best = [Infinity, 0];
        for (let q = 1; q <= most; q++) {
          const p = bands.filter((b) => b[0] <= q).at(-1)![1];
          const t = d * p + (d / q) * order + ((q / 2) * p * rate) / 100;
          if (t < best[0]! - 1e-6) best = [t, q];
        }
        return best[1]!;
      };
      if (seed > 60) return;
      const free = cheapest(d);
      const kept = cheapest(Math.floor((d * limit) / 12));
      expect(num(/\*\*([\d,]+) units\*\* at/.exec(s.answer[2]!.text)![1]!)).toBe(free);
      if (free === kept) expect(text).toContain('**answer holds**');
      else {
        broken++;
        expect(num(/\*\*([\d,]+) units\*\* at/.exec(s.answer[3]!.text)![1]!)).toBe(kept);
      }
      if (free === values(s).own) small++;
    });
    expect(broken).toBeGreaterThan(5);
    expect(small).toBeGreaterThan(10);
  });

  it('season: the highest average profit stands in the line of the best order', () => {
    sweep(unit(3), (s) => {
      const rows = s.answer[2]!.tables![0]!.rows;
      const top = rows.reduce((a, b) => (num(b[4]!) > num(a[4]!) ? b : a));
      expect(num(top[0]!)).toBe(values(s).best);
      for (const r of rows) expect(num(r[2]!) + num(r[3]!)).toBe(num(r[0]!));
    });
  });
});

describe('T30: worked by hand from the printed figures', () => {
  it('two systems', () => {
    const s = deskSheet(unit(1), 1);
    expect(s.prompt.text).toMatch(/sells 150 .*on 360 days.*of a day is 50.*costs ₹ 3,675, .*arrive 4 days.*costs ₹ 40 a year.*every 21 days.*look, 1,910 units.*and 40 units of the last delivery.*watching, ₹ 5,400/s);
    expect(s.conventions[0]).toContain('z = 1.64');
    // √(2 × 54,000 × 3,675 ÷ 40). 600 + 1.64 × 100. 1,575 + 164. 3,750 + 1.64 × 250 − 1,950. 410 − 164. × 40.
    expect(values(s)).toEqual({ lot: 3150, point: 764, average: 1739, order: 2210, extra: 246, more: 9840 });
    expect(s.answer[4]!.text).toContain('it would cost ₹ 4,440 a year more');
    expect([unit(1).marks, unit(1).minutes]).toEqual([14, 25]);
  });

  it('season', () => {
    const s = deskSheet(unit(3), 1);
    expect(s.prompt.text).toMatch(/costs ₹ 255 and is sold for ₹ 325.*sold for ₹ 75 each.*costs ₹ 25 in lost/s);
    expect(s.prompt.tables![0]!.rows).toEqual([['180', '5%'], ['200', '20%'], ['220', '35%'], ['240', '25%'], ['260', '15%']]);
    // 325 − 255. 255 − 75. 70 ÷ 250 = 28%. 9 + 40 + 220 × 75%. 214 × 70 − 6 × 180. 225 × 70 − 13,900.
    expect(values(s)).toEqual({ few: 70, many: 180, best: 220, sold: 214, profit: 13900, worth: 1850 });
    // 95 ÷ 275 is 34.5%, still below 60%.
    expect(s.answer[4]!.text).toContain('**still 220 units**');
  });

  it('price list', () => {
    const s = deskSheet(unit(2), 2);
    expect(s.prompt.text).toMatch(/needs 5,400 .*order costs ₹ 1,980.*costs 20% of its price.*more than 2 months/s);
    expect(cells(s)).toEqual(['₹ 300', '₹ 297', '₹ 294']);
    // √(1,06,920 × 1,000 ÷ 294) is 603.05. At 600: 16,03,800 + 2 × 17,820. At 1,500: 15,87,600 + 7,128 + 44,100.
    expect(values(s)).toEqual({ low: 603, own: 600, first: 1639440, last: 1638828, gap: 612 });
    // 1,500 units last for 3.3 months.
    expect(s.answer[3]!.text).toContain('**600 units** at ₹ 297 are best');
  });
});

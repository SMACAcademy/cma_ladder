import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C41';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C41 written units', () => {
  it('belong to Paper 12, and every box of a variance names the direction that the answer gives', () => {
    for (const u of units) {
      expect(u.paperId).toBe('P12');
      const seen = new Set<string>();
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints.filter((x) => /variance/i.test(x.label))) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
      expect(seen.size, u.id).toBe(2);
    }
  });

  it('worked by hand: six variances', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['45 | 45', '8 | 8', '26 | 27', 'To be found | 9,820', '2,340 | 2,360', '₹ 4,02,480 | ₹ 3,98,380']);
    // A day of 360 hours bears 4,02,480 / 26 = 15,480, a unit 172, an hour 43.
    expect(values(s)).toEqual({ absorbed: 2360 * 172, expenditure: 4100, efficiency: 9820 * 43 - 2360 * 172, capacity: 9820 * 43 - 27 * 15_480, calendar: 15_480, cost: 405_920 - 398_380 });
  });

  it('worked by hand: a period of a yearly budget', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/on 3 equal lines.*42,000 units and fixed overheads of ₹ 9,66,000/);
    expect(s.prompt.text).toMatch(/period of 4 weeks the lines worked 450 hours in all and made 3,234 units. Fixed overheads were ₹ 80,680/);
    // An hour bears 9,66,000 / 6,000 = 161 and yields 7 units.
    expect(values(s)).toEqual({ planned: 3360, absorbed: 3234 * 23, volume: 126 * 23, capacity: 30 * 161, efficiency: 84 * 23, cost: 80_680 - 74_382 });
  });

  it('worked by hand: an unfinished report', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/incurred: ₹ 91,400\.\n.*: ₹ 3,100 favourable\.\n.*: ₹ 1,680 favourable\.\n.*: 4,580\.\n.*: ₹ 4,360 favourable\.\n.*: 3 hours/);
    // 91,400 + 3,100 + 1,680 = 96,180 for 4,580 hours: 21 an hour, and 63 a unit.
    expect(values(s)).toEqual({ budget: 94_500, volume: 1260, efficiency: 420, rate: 21, hours: 94_500 / 21, units: (91_400 + 4360) / 63 });
  });

  it('worked by hand: both kinds of overheads', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['1,200 | 1,240', '₹ 68,400 | ₹ 69,720', '₹ 1,11,600 | ₹ 1,08,300']);
    // 3 hours a unit; 3,600 budgeted, 3,720 standard and 3,780 worked hours at 19 and 31.
    expect(values(s)).toEqual({ varSpend: 71_820 - 69_720, varPace: 60 * 19, fixSpend: 3300, fixPace: 60 * 31, fixCap: 180 * 31, total: 3720 * 50 - 178_020 });
  });

  it('follows a slip in the overheads absorbed through to the cost variance, even if efficiency turns round', () => {
    sweep(unit(1), (s) => {
      const box = (id: string) => s.checkpoints.find((c) => c.id === id)!;
      const incurred = Number(cells(s)[5]!.split(' | ')[1]!.replace(/[₹ ,]/g, ''));
      for (const factor of [0.8, 1.2]) {
        const own: Record<string, number> = { ...values(s), absorbed: values(s).absorbed! * factor };
        for (const id of ['efficiency', 'cost']) own[id] = box(id).fromOwn!(own);
        expect(own.cost).toBeCloseTo(Math.abs(own.absorbed! - incurred), 4);
      }
    });
  });

  it('says which hours the variable expenditure and the capacity variance use', () => {
    expect(deskSheet(unit(4), 1).conventions.join(' ')).toMatch(/expenditure variance is worked on the hours worked.*hours worked with the budgeted hours/);
  });
});

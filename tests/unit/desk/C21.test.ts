import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P08/C21';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number): DeskUnit => units.find((u) => u.id === `C21.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));
const says = (s: DeskSheet, ...parts: string[]) => parts.forEach((p) => expect(s.prompt.text).toContain(p));

deskSuite(units, { theory: ['C21.d5'], noAccounts: ['C21.d1', 'C21.d2', 'C21.d3', 'C21.d4'] });

it('numbers its units in order', () => {
  expect(units.map((u) => u.id)).toEqual([1, 2, 3, 4, 5].map((n) => `C21.d${n}`));
});

/** One question of each kind worked by hand; the first lines repeat the printed figures. */
describe('operating costing worked by hand', () => {
  it('a truck: cost of a tonne-km and freight', () => {
    const s = deskSheet(unit(1), 5);
    says(s, 'port 70 km away', 'on 24 days', 'takes 13 tonnes', 'brings 6 tonnes', 'cost ₹ 25,40,000', 'last 10 years', 'sold for ₹ 2,00,000', '4 km on a litre', 'profit of 50% on freight');
    expect(cells(s)).toEqual(['₹ 19,000', '₹ 14,000', '₹ 55,200', '₹ 31,200', '₹ 14,080', '₹ 98', '₹ 3,500']);
    // 23,40,000 ÷ 120 = 19,500; + 19,000 + 14,000 + 4,600 + 2,600 = 59,700.
    // 3,360 km ÷ 4 = 840 litres × 98 = 82,320; + 3,500 = 85,820. + 14,080 = 1,59,600 in all.
    // 19 tonnes × 70 × 24 = 31,920; ₹ 5; ₹ 10 at 50% on freight.
    expect(values(s)).toEqual({ standing: 59700, running: 85820, total: 159600, units: 31920, each: 5, freight: 10 });
    expect(s.answer.at(-1)?.text).toContain('**₹ 9,100**');
  });

  it('bus fare with commission and profit on takings', () => {
    const s = deskSheet(unit(2), 5);
    says(s, 'run 6 buses', 'route 40 km', '4 round trips a day on 25 days', '40 seats, and 70%', 'costs ₹ 18,24,000 and lasts 8 years', 'commission of 10%', 'profit of 20%');
    expect(cells(s)).toEqual(['2% of its cost', '₹ 28,800', '₹ 37,500', '₹ 1,92,840', '₹ 1,950', '₹ 500']);
    // 6 × 4 × 2 × 40 × 25 = 48,000 km. 19,000 a bus × 6 = 1,14,000. Insurance 36,480 ÷ 12 × 6 = 18,240; tax 14,400.
    // + 2,25,000 + 1,92,840 + 480 × 2,450 (11,76,000) = 17,40,480 ÷ 70% = 24,86,400.
    // 48,000 × 28 = 13,44,000; 1.85 × 40 = 74.
    expect(values(s)).toEqual({ distance: 48000, dep: 114000, total: 1740480, takings: 2486400, units: 1344000, fare: 74 });
  });

  it('a hill hotel with a lower rent in the off-season', () => {
    const s = deskSheet(unit(3), 5);
    says(s, 'has 80 rooms', 'season 80% of them', 'months 30% are let', 'pay 75% of the full rent', 'get ₹ 90', 'costs ₹ 450 a month', 'only ₹ 120', 'cost ₹ 3,20,00,000 and is depreciated at 5%', 'cost ₹ 56,00,000 and is depreciated at 15%', 'profit of 25%');
    expect(cells(s)).toEqual(['₹ 31,41,980', '₹ 3,06,000', '₹ 2,29,500']);
    // Days 11,520 + 4,320. Light 64 × 2,700 + 24 × 900 + 24 × 480 = 1,72,800 + 21,600 + 11,520.
    // 36,77,480 + 16,00,000 + 8,40,000 + 14,25,600 + 2,05,920 = 77,49,000 ÷ 75% = 1,03,32,000 ÷ 14,760 = 700.
    expect(values(s)).toEqual({ days: 15840, lights: 205920, total: 7749000, takings: 10332000, full: 14760, rent: 700 });
    expect(s.answer.at(-1)?.text).toContain('**₹ 525**');
  });

  it('a care unit: contribution, profit and break-even', () => {
    const s = deskSheet(unit(4), 5);
    says(s, 'unit of 35 beds', 'use on 140 days, and 25 beds on another 120 days', 'hired at ₹ 250', '570 bed-days', 'patient ₹ 2,480 a day', 'Rent is ₹ 79,000', '2 supervisors at ₹ 35,000', '7 nurses at ₹ 28,000', 'profit of ₹ 70,74,000');
    expect(cells(s)).toEqual(['₹ 37,20,000', '₹ 16,76,000', '₹ 33,22,600', '₹ 7,10,000', '₹ 18,00,000']);
    // 4,900 + 3,000 + 570 = 8,470. Variable 94,28,600 + 1,42,500 = 95,71,100, or 1,130 a day; 2,480 − 1,130 = 1,350.
    // Fixed 9,48,000 + 8,40,000 + 23,52,000 + 18,00,000 = 59,40,000 ÷ 1,350 = 4,400. (59,40,000 + 70,74,000) ÷ 1,350 = 9,640.
    expect(values(s)).toEqual({ days: 8470, variable: 9571100, gain: 1350, fixed: 5940000, profit: 5494500, need: 4400 });
    expect(s.answer.at(-1)?.text).toContain('**9,640**');
  });

  it('no part of the year is counted twice: a care unit is never open for more than 365 days', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const m = /use on (\d+) days, and \d+ beds on another (\d+) days/.exec(deskSheet(unit(4), seed).prompt.text)!;
      expect(Number(m[1]) + Number(m[2])).toBeLessThan(365);
    }
  });

  it('theory: the three features in part (a) change from question to question', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const names = [...(deskSheet(unit(5), seed).answer[0]?.text ?? '').matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]!);
      expect(new Set(names).size).toBe(3);
      names.forEach((n) => seen.add(n));
    }
    expect(seen.size).toBe(5);
  });
});

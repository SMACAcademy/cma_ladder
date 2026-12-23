import { describe, expect, it } from 'vitest';
import type { Table } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import { deskUnits } from '@/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const units = await deskUnits('P08');
const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const unit = (n: number): DeskUnit => units.find((u) => u.id === `C10.d${n}`)!;
const tablesOf = (s: DeskSheet): Table[] => s.answer.flatMap((p) => p.tables ?? []);

describe('the written units of Paper 8', () => {
  it('has units of 7 marks, numbered in order within each topic', () => {
    expect(new Set(units.map((u) => u.id)).size).toBe(units.length);
    for (const id of new Set(units.map((u) => u.topicId))) {
      const own = units.filter((u) => u.topicId === id);
      expect(own.map((u) => u.id)).toEqual(own.map((_, i) => `${id}.d${i + 1}`));
    }
    for (const u of units) expect([u.paperId, u.marks, u.minutes]).toEqual(['P08', 7, 12.5]);
  });

  deskSuite(units.filter((u) => u.topicId === 'C10'), { theory: ['C10.d8'] });
});

describe('the theory unit', () => {
  it('has no figures to check, and seven separate points in both forms of part (a)', () => {
    const asked = new Set<string>();
    for (const seed of SEEDS) {
      const s = deskSheet(unit(8), seed);
      expect(s.checkpoints).toEqual([]);
      const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. \*\*/.test(l));
      expect(new Set(points).size).toBe(7);
      expect(s.guide).toHaveLength(7);
      asked.add(s.prompt.text.includes('job costing') ? 'differs' : 'suits');
    }
    expect(asked.size).toBe(2);
  });
});

/**
 * One question of each kind worked by hand from its printed figures. The first line of each test repeats the
 * printed question, so a change to the generator shows up here before it reaches the figures.
 */
describe('worked by hand', () => {
  const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
  const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));
  it('process account with an abnormal loss', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['8,000 units at ₹ 29 each', '₹ 47,670', '₹ 74,500', '150% of direct wages', '4% of the units introduced', '₹ 16', '7,660 units']);
    // Overheads 1,11,750. Cost 2,32,000 + 47,670 + 74,500 + 1,11,750 = 4,65,920. Normal loss 320 units, scrap 5,120.
    // 4,60,800 ÷ 7,680 = 60. Abnormal loss 7,680 − 7,660 = 20 units: 1,200, less scrap 320 = 880.
    expect(values(s)).toEqual({ normal: 320, rate: 60, units: 20, value: 1200, output: 459600, net: 880 });
    expect(5120 + 1200 + 459600).toBe(465920);
  });

  it('process account with an abnormal gain', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['7,500 units at ₹ 49 each', '₹ 78,500', '₹ 1,25,500', '150% of direct wages', '10% of the units introduced', '₹ 14', '6,920 units']);
    // Overheads 1,88,250. Cost 3,67,500 + 78,500 + 1,25,500 + 1,88,250 = 7,59,750. Normal loss 750 units, scrap 10,500.
    // 7,49,250 ÷ 6,750 = 111. Gain 6,920 − 6,750 = 170 units: 18,870, less scrap given up 170 × 14 = 2,380: 16,490.
    expect(values(s)).toEqual({ normal: 750, rate: 111, units: 170, value: 18870, output: 768120, net: 16490 });
    expect(759750 + 18870).toBe(10500 + 768120);
  });

  it('two processes in a row', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toContain('9,000 units were introduced in Process I at ₹ 27 each');
    expect(cells(s)).toEqual(['₹ 72,700 | ₹ 81,340', '₹ 1,16,300 | ₹ 1,30,100', '₹ 1,01,700 | ₹ 1,13,800', '5% | 10%', '₹ 8 | ₹ 15', '8,650 units | 7,675 units']);
    // I: 2,43,000 + 72,700 + 1,16,300 + 1,01,700 = 5,33,700; less 450 × 8 = 3,600: 5,30,100 ÷ 8,550 = 62. Gain 100 units: 6,200.
    // Transfer 8,650 × 62 = 5,36,300. II: + 81,340 + 1,30,100 + 1,13,800 = 8,61,540; less 865 × 15 = 12,975: 8,48,565 ÷ 7,785 = 109.
    // Loss 7,785 − 7,675 = 110 units: 11,990. Finished 7,675 × 109 = 8,36,575.
    expect(values(s)).toEqual({ rate1: 62, abnormal1: 6200, transfer: 536300, rate2: 109, abnormal2: 11990, finished: 836575 });
    expect(12975 + 11990 + 836575).toBe(861540);
  });

  it('equivalent units with normal and abnormal loss', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual([
      '9,000 units at ₹ 12 each', '₹ 49,320', '₹ 41,350', '₹ 1,48,860', '7,340 units', '1,100 units; labour and overheads 80% complete',
      '4% of the units introduced', '₹ 5', 'Labour and overheads 25% complete',
    ]);
    // Normal loss 360, abnormal 9,000 − 7,340 − 1,100 − 360 = 200. Material 7,340 + 200 + 1,100 = 8,640; other 7,340 + 50 + 880 = 8,270.
    // Material 1,08,000 + 49,320 − 1,800 = 1,55,520 ÷ 8,640 = 18. Labour 5, overheads 18: 23. Closing 19,800 + 20,240 = 40,040.
    expect(values(s)).toEqual({ unitsM: 8640, unitsC: 8270, rateM: 18, rateC: 23, closing: 40040, completed: 300940 });
    expect(300940 + (200 * 18 + 50 * 23) + 40040).toBe(155520 + 41350 + 148860);
  });

  it('FIFO with opening work in progress', () => {
    const s = deskSheet(unit(5), 11);
    expect(cells(s)).toEqual([
      '1,000 units; labour and overheads 20% complete', '5,500 units', '5,800 units', '700 units; labour and overheads 50% complete',
      '₹ 28,140', '₹ 1,54,000', '₹ 1,07,100', '₹ 35,700',
    ]);
    // Material 4,800 + 700 = 5,500; other 800 + 4,800 + 350 = 5,950. Rates 28, and 18 + 6 = 24. Closing 19,600 + 8,400 = 28,000.
    // Output 28,140 + 800 × 24 (19,200) + 4,800 × 52 (2,49,600) = 2,96,940.
    expect(values(s)).toEqual({ unitsM: 5500, unitsC: 5950, rateM: 28, rateC: 24, closing: 28000, completed: 296940 });
    expect(296940 + 28000).toBe(28140 + 154000 + 107100 + 35700);
  });

  it('weighted average with opening work in progress', () => {
    const s = deskSheet(unit(6), 11);
    expect(cells(s)).toEqual([
      '700 units; labour and overheads 75% complete', '5,500 units', '5,300 units', '900 units; labour and overheads 20% complete',
      '₹ 10,160 | ₹ 95,240', '₹ 5,750 | ₹ 60,010', '₹ 7,650 | ₹ 85,510',
    ]);
    // Material 6,200 units, other 5,300 + 180 = 5,480. 1,05,400 ÷ 6,200 = 17; 65,760 ÷ 5,480 = 12; 93,160 ÷ 5,480 = 17: 29.
    // Closing 900 × 17 (15,300) + 180 × 29 (5,220) = 20,520. Output 5,300 × 46 = 2,43,800.
    expect(values(s)).toEqual({ unitsM: 6200, unitsC: 5480, rateM: 17, rateC: 29, closing: 20520, completed: 243800 });
    expect(243800 + 20520).toBe(105400 + 65760 + 93160);
  });

  it('inter-process profit', () => {
    const s = deskSheet(unit(7), 11);
    expect(cells(s)).toEqual([
      '₹ 82,000 | ₹ 44,000 | —', '₹ 32,000 | ₹ 38,000 | —', '₹ 34,000 | ₹ 20,000 | —', 'Nil | ₹ 53,400 | ₹ 58,400',
      '20% on the transfer price | 25% on cost | —', '— | — | ₹ 2,79,000',
    ]);
    // A: cost 1,48,000 ÷ 80% = 1,85,000, profit 37,000. B before stock: 1,85,000 + 82,000 = 2,67,000.
    // Profit in stock 53,400 × 37,000 ÷ 2,67,000 = 7,400. B: 2,67,000 − 53,400 + 20,000 = 2,33,600, + 25% = 2,92,000.
    // Cost of that to the business 1,48,000 + 82,000 − 46,000 + 20,000 = 2,04,000, profit 88,000. A fifth is in stock: 17,600.
    // Sold: 2,04,000 × 4/5 = 1,63,200. Profit earned 2,79,000 − 1,63,200 = 1,15,800.
    expect(values(s)).toEqual({ priceA: 185000, profitB: 7400, priceB: 292000, profitF: 17600, realised: 115800 });
    expect(37000 + 58400 + 45400 - 7400 - 17600).toBe(115800);
  });
});

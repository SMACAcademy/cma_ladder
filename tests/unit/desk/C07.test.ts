import { describe, expect, it } from 'vitest';
import { checkFigures, deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C07';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (k: number): DeskUnit => units.find((u) => u.id === `C07.d${k}`) as DeskUnit;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written units on material control', () => {
  it('are numbered in order, 7 marks each', () => {
    expect(units.map((u) => u.id)).toEqual(units.map((_, i) => `C07.d${i + 1}`));
    for (const u of units) expect([u.paperId, u.topicId, u.marks]).toEqual(['P08', 'C07', 7]);
  });
  deskSuite(units, { theory: ['C07.d4'], noAccounts: ['C07.d1', 'C07.d2', 'C07.d3'] });

  it('advises both for and against a discount', () => {
    const said = Array.from({ length: 200 }, (_, i) => deskSheet(unit(2), i + 1).answer.some((p) => p.text.includes('**accepted**')));
    expect(said.filter(Boolean).length).toBeGreaterThan(40);
    expect(said.filter((x) => !x).length).toBeGreaterThan(40);
  });

  it('asks both forms of the theory question', () => {
    const forms = new Set(Array.from({ length: 60 }, (_, i) => deskSheet(unit(4), i + 1).prompt.text.includes('just-in-time')));
    expect(forms.size).toBe(2);
  });

  it('follows a slip in the first figure through to the end', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = deskSheet(unit(2), seed);
      const own: Record<string, number> = {};
      for (const c of s.checkpoints) own[c.id] = c.id === 'eoq' ? c.value / 2 : c.fromOwn ? c.fromOwn(own) : c.value;
      const { verdicts, firstWrong } = checkFigures(s.checkpoints, own);
      expect(firstWrong?.id).toBe('eoq');
      expect(Object.values(verdicts).filter((v) => v === 'wrong')).toHaveLength(1);
    }
  });
});

describe('worked by hand', () => {
  it('stock levels', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['160 units a week', '140 units a week', '180 units a week', '4 to 8 weeks', '1 week', '₹ 120', '₹ 270', '10% of the value of stock a year']);
    // 8,000 a year in lots of 600: 13 1/3 orders x 270 = 3,600, and 300 x 12 = 3,600. The two agree, so 600 is the economic lot.
    // Reorder 180 x 8 = 1,440. Minimum 1,440 - 960 = 480. Maximum 1,440 - 560 + 600 = 1,480. Average 980. Danger 160.
    expect(values(s)).toEqual({ eoq: 600, reorder: 1440, minimum: 480, maximum: 1480, average: 980, danger: 160 });
  });

  it('a discount on big lots', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['30,000 units', '₹ 200', '₹ 225', '12% a year on the value of average stock']);
    expect(s.prompt.text).toContain('a discount of 3% on the price if the year’s need is taken in 2 equal lots');
    // Lots of 750: 40 x 225 = 9,000 and 375 x 24 = 9,000, equal, so 750 is economic. 60,00,000 + 18,000 = 60,18,000.
    // Offer: 30,000 x 194 = 58,20,000; 2 x 225 = 450; 7,500 x 194 = 14,55,000 x 12% = 1,74,600. Total 59,95,050.
    expect(values(s)).toEqual({ eoq: 750, orders: 40, costs: 18000, economic: 6018000, offer: 5995050, difference: 22950 });
  });

  it('ABC analysis', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['1,600 | ₹ 5', '720 | ₹ 50', '3,000 | ₹ 8', '960 | ₹ 100', '5,600 | ₹ 10', '150 | ₹ 80', '6,080 | ₹ 25', '400 | ₹ 40']);
    // Values 8,000; 36,000; 24,000; 96,000; 56,000; 12,000; 1,52,000; 16,000: 4,00,000 in all.
    // 15% is 60,000: A = 1,52,000 + 96,000. 5% is 20,000: B = 56,000 + 36,000 + 24,000. C = 16,000 + 12,000 + 8,000.
    expect(values(s)).toEqual({ total: 400000, a: 248000, aShare: 62, b: 116000, c: 36000 });
  });
});

import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C43';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C43.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C43 written units', () => {
  it('belong to Paper 12, and every box of a variance names the direction that the answer gives', () => {
    for (const u of units.slice(0, 3)) {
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

  it('worked by hand: the operating statement', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/budgeted 1,500 units, and it made and sold 1,620/);
    expect(cells(s)).toEqual(['₹ 430 | ₹ 435 a unit', '3 kg at ₹ 25 | 4,980 kg at ₹ 24', '4 hours at ₹ 45 | 6,440 hours at ₹ 47', '4 hours at ₹ 25 | ₹ 1,51,700']);
    const cost = 75 + 180 + 100;
    expect(values(s)).toEqual({
      budget: 1500 * (430 - cost), middle: 1620 * (435 - cost), material: 1620 * 75 - 4980 * 24, labour: 6440 * 47 - 1620 * 180, overheads: 1620 * 100 - 151_700,
      actual: 1620 * 435 - 4980 * 24 - 6440 * 47 - 151_700,
    });
  });

  it('worked by hand: two systems', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['1,000 | 900', '₹ 150 | ₹ 152', '₹ 70 a unit | ₹ 60,600 in all', '₹ 30,000 | ₹ 28,500']);
    expect(values(s)).toEqual({ budget: 50_000, atProfit: 5000, volume: 3000, atContribution: 8000, variable: 63_000 - 60_600, actual: 136_800 - 60_600 - 28_500 });
  });

  it('worked by hand: a statement worked back', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/1,100 units and a profit of ₹ 60,500. .* 4 hours a unit/);
    expect(s.prompt.text).toMatch(/₹ 2,100 favourable; .* ₹ 2,200 favourable/);
    expect(s.prompt.text).toMatch(/together ₹ 1,800 favourable/);
    expect(s.prompt.text).toMatch(/₹ 900 adverse; .* ₹ 3,600 adverse, at a standard wage of ₹ 90/);
    expect(s.prompt.text).toMatch(/₹ 1,100 adverse, at a standard rate of ₹ 14/);
    // 60,500 + 2,100 + 2,200 + 1,800 − 900 − 3,600 − 1,100 − 560 = 60,440, and 57,740 was earned.
    expect(values(s)).toEqual({ sold: 1140, hours: 4600, pace: 560, incurred: 65_500, middle: 64_800, fixed: 60_440 - 57_740 });
  });

  it('theory: every story, rule and ending turns up, and the marks of the parts agree with the guide', () => {
    const stories = new Set<string>();
    const ends = new Set<string>();
    sweep(unit(4), (s) => {
      stories.add(/this happened: ([^\n]+)/.exec(s.prompt.text)![1]!);
      ends.add(/\(c\) [^\n]+/.exec(s.prompt.text)![0]);
      const marks = (part: string) => s.guide.filter((g) => g.text.startsWith(`Part (${part})`)).reduce((a, g) => a + g.marks, 0);
      expect([marks('a'), marks('b'), marks('c')]).toEqual([2, 3, 2]);
    });
    expect([stories.size, ends.size]).toEqual([4, 3]);
  });

  it('a slip in the budgeted profit a unit moves the volume variance as well', () => {
    const s = deskSheet(unit(1), 11);
    // 60 a unit in place of 75: 1,620 units at 60, and 1,620 × 5 for the price.
    expect(s.checkpoints.find((c) => c.id === 'middle')!.fromOwn!({ budget: 1500 * 60 })).toBeCloseTo(1620 * 60 + 1620 * 5, 6);
  });
});

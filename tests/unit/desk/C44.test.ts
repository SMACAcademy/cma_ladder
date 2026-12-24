import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C44';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C44.d2'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C44 written units', () => {
  it('worked by hand: from a forecast to a budget', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/sold 36,000 table fans last year .* grow by 15%/);
    expect(s.prompt.text).toMatch(/needs 3 kg .* contribution of ₹ 120\. Fixed costs are ₹ 24,80,000 .* make 14,900 units/);
    expect(s.prompt.text).toMatch(/at ₹ 23 a kg above/);
    expect(cells(s)).toEqual(['40% | 55,000', '25% | 24,600', '20% | 50,000', '15% | 50,000']);
    // Demand 16,560, 10,350, 8,280, 6,210; the machines hold back the first quarter and material the second.
    const total = 14_900 + 8200 + 8280 + 6210;
    expect(values(s)).toEqual({ year: 41_400, scarce: 8200, total, profit: total * 120 - 2_480_000, gain: 2150 * 120 - 6450 * 23 });
  });

  it('each sheet has material, machines and demand as key factors, and the extra material pays', () => {
    const places = new Set<string>();
    sweep(unit(1), (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      const keys = rows.slice(0, 4).map((r) => r[r.length - 1]);
      expect([...keys].sort()).toEqual(['Demand', 'Demand', 'Machines', 'Material']);
      expect(values(s).gain).toBeGreaterThan(0);
      places.add(keys.join());
    });
    expect(places.size).toBeGreaterThan(4);
  });

  it('leaves cells blank that have no yearly figure', () => {
    sweep(unit(1), (s) => {
      const year = s.answer[0]!.tables![0]!.rows[4]!;
      expect([year[2], year[3], year[5]]).toEqual(['', '', '']);
    });
  });

  it('theory: every fault and ending turns up, and the marks of the parts agree with the guide', () => {
    const faults = new Set<string>();
    const ends = new Set<string>();
    sweep(unit(2), (s) => {
      for (const m of s.prompt.text.matchAll(/^\d\. (.+)$/gm)) faults.add(m[1]!);
      ends.add(/\(c\) [^\n]+/.exec(s.prompt.text)![0]);
      const marks = (part: string) => s.guide.filter((g) => g.text.startsWith(`Part (${part})`)).reduce((a, g) => a + g.marks, 0);
      expect([marks('a'), marks('b'), marks('c')]).toEqual([2, 3, 2]);
    });
    expect([faults.size, ends.size]).toEqual([7, 3]);
  });
});

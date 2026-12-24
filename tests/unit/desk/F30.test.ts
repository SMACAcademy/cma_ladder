import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F30';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const shown = (text: string, re: RegExp) => Number(re.exec(text)![1]);

describe('answers hold together over many seeds', () => {
  it('two levers: the statement adds up, and the combined degree gives the change in earnings', () => {
    const ways = new Set<boolean>();
    sweep(unit(1), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Statement/, l, c);
      for (const c of [1, 2]) {
        expect(f(/^Sales/, c) - f(/variable/i, c)).toBe(f(/^Contribution/, c));
        expect(f(/^Contribution/, c) - f(/fixed/i, c)).toBe(f(/EBIT/, c));
        expect(f(/EBIT/, c) - f(/interest$/i, c) - f(/income tax/i, c) - f(/preference/i, c)).toBe(f(/for equity/, c));
      }
      const degree = shown(s.answer[2]!.text, /Combined.*\*\*([\d.]+)\*\*/);
      const by = Number(/(?:rise|fall) by (\d+)%/.exec(s.prompt.text)![1]);
      const change = 100 * Math.abs(f(/for equity/, 2) / f(/for equity/, 1) - 1);
      expect(Math.abs(change - degree * by)).toBeLessThan(0.0051 * by);
      ways.add(f(/for equity/, 2) > f(/for equity/, 1));
    });
    expect(ways.size).toBe(2);
  });

  it('two companies: the statements give back the degrees that were printed', () => {
    sweep(unit(2), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Statements/, l, c);
      const p = cells(s).map((r) => r.split(' | '));
      for (const c of [1, 2]) {
        expect(f(/^Contribution/, c) / f(/^EBIT/, c)).toBeCloseTo(Number(p[2]![c - 1]), 6);
        expect(f(/^EBIT/, c) / f(/^Profit before/, c)).toBeCloseTo(Number(p[3]![c - 1]), 6);
        expect((100 * f(/variable/i, c)) / f(/^Sales/, c)).toBeCloseTo(parseFloat(p[1]![c - 1]!), 6);
        expect(f(/^Profit before/, c) - f(/income tax/i, c)).toBe(f(/^Profit after/, c));
      }
    });
  });

  it('three plans: at each point the two plans earn the same, and the advice follows the price', () => {
    const advised = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const f = (l: RegExp, c: number) => line(s, /^Earnings under/, l, c);
      const keep = 1 - shown(s.prompt.text, /income tax at (\d+)%/) / 100;
      const at = (e: number, c: number) => ((e - f(/^Less: Interest/, c)) * keep - f(/preference/i, c)) / f(/^Number/, c);
      expect(at(v.p1!, 1)).toBeCloseTo(at(v.p1!, 2), 6);
      expect(at(v.p2!, 1)).toBeCloseTo(at(v.p2!, 3), 6);
      const row = s.answer[0]!.tables![0]!.rows.at(-1)!.slice(1).map((x) => Number(x.replace(/[*₹, ]/g, '')));
      const best = ['equity shares', 'the loan', 'preference shares'][row.indexOf(Math.max(...row))]!;
      expect(/should choose \*\*(.+?)\*\*/.exec(s.answer.at(-1)!.text)![1]).toContain(best);
      advised.add(best);
    });
    expect(advised.size).toBeGreaterThanOrEqual(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('two companies', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 9,50,000 | ₹ 5,50,000', '50% | 75%', '3 | 2', '1.5 | 3']);
    // 9.5 is a third of EBIT, and 5.5 is two thirds of it.
    expect(values(s)).toEqual({ ea: 2_850_000, sa: 17_100_000, fa: 5_700_000, eb: 825_000, sb: 6_600_000, fb: 825_000 });
  });

  it('three plans', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/capital of ₹ 1,40,00,000\. This includes 9% debentures of ₹ 10,00,000.*1,20,000 equity shares.*further ₹ 24,00,000.*earn 18%.*tax at 25%/);
    expect(s.prompt.text).toMatch(/issue 30,000 equity shares at ₹ 80[^]*loan at 11%[^]*issue 11% preference/);
    // Lakhs: EBIT 29.52, old interest 0.9, new charge 2.64 or 3.52 before tax, and five times that for 30,000 of 1,50,000 shares.
    expect(values(s)).toEqual({ ebit: 2_952_000, one: 2_146_500, two: 1_948_500, three: 1_882_500, p1: 1_410_000, p2: 1_850_000 });
  });
});

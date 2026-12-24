import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C49';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C49.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('statements hold together', () => {
  it('reports: lines add up, and the total of the foreman is a line of the next report', () => sweep(unit(1), (s) => {
    const [shop, works] = s.answer.slice(0, 2).map((a) => a.tables![0]!);
    const cell = (x: string) => (/^\*{0,2}\(/.test(x) ? -1 : 1) * Number(x.replace(/[*(),]/g, ''));
    for (const t of [shop!, works!]) {
      const rows = t.rows.map((r) => r.slice(1).map(cell));
      const last = rows.pop()!;
      expect([0, 1, 2].map((c) => rows.reduce((a, r) => a + r[c]!, 0))).toEqual(last);
      for (const r of [...rows, last]) expect(r[0]! - r[1]!).toBe(r[2]);
    }
    expect(works!.rows[0]!.slice(1).map(cell)).toEqual(shop!.rows.at(-1)!.slice(1).map(cell));
    // The section named in the comments has the largest adverse variance.
    const low = works!.rows.slice(0, 4).reduce((a, b) => (cell(b[3]!) < cell(a[3]!) ? b : a));
    expect(s.answer[2]!.text).toContain(`that of the ${low[0]!.toLowerCase()}, ₹ ${low[3]!.replace(/[()]/g, '')}`);
  }));

  it('branches: columns and rows add up, and only the third branch shows a loss', () => sweep(unit(2), (s) => {
    const v = (l: RegExp, c: number) => line(s, /^Results/, l, c);
    for (const c of [1, 2, 3, 4]) {
      expect(v(/^Sales/, c) - v(/^Less: Variable/, c)).toBe(v(/^Contribution/, c));
      expect(v(/^Contribution/, c) - v(/^Less: Staff/, c)).toBe(v(/^Controllable/, c));
      expect(v(/^Controllable/, c) - v(/^Less: Cost of the b/, c)).toBe(v(/^Segment/, c));
      expect(v(/^Segment/, c) - v(/^Less: Head/, c)).toBe(v(/^Net/, c));
    }
    expect([1, 2, 3].map((c) => v(/^Net/, c)).reduce((a, b) => a + b, 0)).toBe(v(/^Net/, 4));
    expect([1, 2, 3].map((c) => v(/^Net/, c) > 0)).toEqual([true, true, false]);
  }));

  it('reports: the comment says which way the original budget misleads', () => {
    const ways = new Set<string>();
    sweep(unit(1), (s) => {
      const [plan, made] = [/to handle ([\d,]+) units.*in fact handled ([\d,]+)/s.exec(s.prompt.text)!].flatMap((m) => [m[1]!, m[2]!]).map((x) => Number(x.replace(/,/g, '')));
      const way = made! > plan! ? 'little' : 'much';
      ways.add(way);
      expect(s.answer[2]!.text).toContain(`the original budget allows too ${way}`);
      // Below the planned output the original budget flatters the foreman, so it is not always unfair.
      expect(s.prompt.text).not.toMatch(/unfair/);
    });
    expect(ways.size).toBe(2);
  });

  it('theory: whoever decides on capital heads an investment centre; every firm and both forms come up', () => {
    const [firms, forms] = [new Set<string>(), new Set<string>()];
    sweep(unit(3), (s) => {
      firms.add(s.prompt.text.split(' has these')[0]!);
      forms.add(/Overtime cost/.test(s.prompt.text) ? 'rush' : 'terms');
      for (const [who, does] of s.prompt.tables![0]!.rows as [string, string][]) {
        const kind = s.answer[0]!.tables![0]!.rows.find((r) => r[0] === who)![1];
        expect(/new plant|open, rebuild|stocks and (printing|the buying)/.test(does)).toBe(kind === 'Investment centre');
      }
    });
    expect([firms.size, forms.size]).toEqual([4, 2]);
  });
});

describe('worked by hand from the printed figures', () => {
  it('reports', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 2,97,000 | ₹ 3,67,000', '₹ 2,53,000 | ₹ 3,12,200', '₹ 55,000 | ₹ 58,900', '₹ 18,000 | ₹ 14,100', '₹ 38,000 | ₹ 38,000', '₹ 50,000 | ₹ 53,500', '₹ 2,29,000 | ₹ 2,40,400', '₹ 1,08,000 | ₹ 1,17,000', '₹ 2,85,000 | ₹ 2,89,200']);
    expect(s.prompt.text).toMatch(/handle 11,000 units.*handled 13,200/s);
    // x 1.2: 3,56,400 + 3,03,600 + 66,000, and 18,000 of repairs = 7,44,000. Actual 7,52,200: 8,200 adverse.
    // Others allowed 6,22,000 and over by 11,400 + 9,000 + 4,200: 32,800 adverse in all.
    expect(values(s)).toEqual({ allowed: 744_000, spent: 752_200, own: 8200, works: 1_366_000, total: 32_800 });
  });
  it('branches', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 13,80,000 | ₹ 6,80,000 | ₹ 5,20,000', '60% | 55% | 70%', '₹ 81,000 | ₹ 57,000 | ₹ 67,000', '₹ 1,01,000 | ₹ 79,000 | ₹ 39,000', '₹ 5,07,000 | ₹ 2,42,000 | ₹ 68,000']);
    expect(s.prompt.text).toMatch(/at 12% of sales/);
    // Controllable: 5,52,000 - 81,000; 3,06,000 - 57,000; 1,56,000 - 67,000. Segment: 3,70,000, 1,70,000, 50,000.
    // Head office 12% of 25,80,000 = 3,09,600; of 5,20,000 = 62,400. 5,90,000 - 3,09,600 = 2,80,400.
    expect(values(s)).toEqual({ own: 471_000, segZ: 50_000, lossZ: 12_400, total: 280_400, beat: 21_000, closed: 230_400 });
  });
});

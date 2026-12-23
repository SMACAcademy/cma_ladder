import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C27';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C27.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('statements add up', () => {
  it('profit at three levels', () => sweep(unit(1), (s) => {
    for (const col of [1, 2, 3]) {
      const v = (l: RegExp) => line(s, /^Flexible budget/, l, col);
      expect(v(/^Direct material/) + v(/^Direct wages/) + v(/^Variable works/) + v(/^Variable selling/)).toBe(v(/^Variable cost/));
      expect(v(/^Sales/) - v(/^Variable cost/)).toBe(v(/^Contribution/));
      expect(v(/^Fixed works/) + v(/^Fixed selling/) + v(/^Office/)).toBe(v(/^Fixed cost/));
      expect(v(/^Contribution/) - v(/^Fixed cost/)).toBe(v(/^Profit/));
    }
    const profits = [1, 2, 3].map((c) => line(s, /^Flexible budget/, /^Profit/, c));
    const best = [1, 2, 3].map((c) => s.answer[1]!.tables![0]!.head[c]!.split(' ')[0]!)[profits.indexOf(Math.max(...profits))];
    expect(s.answer[2]!.text).toContain(`highest at ${best} of`);
  }));

  it('a third level: the six costs make the total, and costs per unit fall as output rises', () => sweep(unit(2), (s) => {
    const t = s.answer[1]!.tables![0]!.rows.map((r) => Number(r[1]!.replace(/[*,]/g, '')));
    expect(t.slice(0, -1).reduce((a, b) => a + b, 0)).toBe(t[t.length - 1]);
    const per = [1, 2, 3].map((c) => line(s, /^Cost per unit/, /^Total cost/, c));
    expect(per[0]! > per[1]! && per[1]! > per[2]!).toBe(true);
    for (const c of [1, 2, 3]) expect(line(s, /^Cost per unit/, /^Variable/, c) + line(s, /^Cost per unit/, /^Fixed/, c)).toBeCloseTo(per[c - 1]!, 2);
  }));

  it('a budget report: columns add up and each variance has the right sign', () => sweep(unit(3), (s) => {
    const rows = s.answer[1]!.tables![0]!.rows.map((r) => r.slice(1).map((c) => c.replace(/[*,]/g, '')));
    for (const col of [0, 1, 2]) expect(rows.slice(0, 4).reduce((a, r) => a + Number(r[col]), 0)).toBe(Number(rows[4]![col]));
    for (const r of rows) {
      const gap = Number(r[1]) - Number(r[2]);
      expect(r[3]).toBe(`${Math.abs(gap)} ${gap > 0 ? 'F' : 'A'}`);
    }
  }));
});

describe('directions', () => {
  it('the box for the total variance names the direction that the report gives, and follows the learner’s own allowance', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const box = s.checkpoints.find((c) => c.id === 'gap')!;
      const way = /^Total variance, (adverse|favourable)$/.exec(box.label)?.[1];
      expect(s.answer[2]!.text).toContain(`₹ ${box.value.toLocaleString('en-IN')} ${way}`);
      expect(s.answer[1]!.tables![0]!.rows[4]![4]).toBe(`**${box.value.toLocaleString('en-IN')} ${way === 'adverse' ? 'A' : 'F'}**`);
      const { allowed = 0 } = values(s);
      expect(box.fromOwn!({ allowed: allowed + (way === 'favourable' ? 100 : -100) })).toBe(box.value + 100);
      seen.add(way!);
    });
    expect(seen.size).toBe(2);
  });
});

it('a budget for next year: faster work lowers the wages, and both columns add up', () => sweep(unit(5), (s) => {
  for (const col of [1, 2]) {
    const v = (l: RegExp) => line(s, /^Budget of costs/, l, col);
    expect(v(/^Direct material/) + v(/^Direct wages/) + v(/^Variable/) + v(/^Fixed/)).toBe(v(/^Total cost/));
    expect(v(/^Sales/) - v(/^Total cost/)).toBe(v(/^Profit/));
  }
  const [units, wages] = [/^Units/, /^Direct wages/].map((l) => [line(s, /^Budget of costs/, l, 1), line(s, /^Budget of costs/, l, 2)] as const) as [readonly [number, number], readonly [number, number]];
  const raise = Number(/(\d+)%/.exec(s.prompt.tables![1]!.rows[2]![1]!)![1]);
  expect(wages[1]).toBeLessThan((wages[0] * units[1] * (100 + raise)) / units[0] / 100);
}));

it('theory: four forms of part (a) and two of part (b)', () => {
  const [a, b] = [new Set<string>(), new Set<string>()];
  sweep(unit(4), (s) => {
    const [, first = '', second = ''] = s.prompt.text.split(/\n+/);
    a.add(/flexible|standard|zero|forecast/.exec(first)?.[0] ?? '');
    b.add(/key factor|three steps/.exec(second)?.[0] ?? '');
  });
  expect([[...a].sort(), [...b].sort()]).toEqual([['flexible', 'forecast', 'standard', 'zero'], ['key factor', 'three steps']]);
});

describe('worked by hand from the printed figures', () => {
  it('three levels: profit moves by contribution alone', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 160 a unit', '₹ 77 a unit', '₹ 28 a unit', '₹ 25 a unit, of which 60% is fixed', '₹ 5 a unit, of which 60% is fixed', '₹ 43,000 a month, all fixed']);
    expect(s.prompt.text).toMatch(/at 60% of capacity and makes 4,800 units.*at 100% .* by 10%\. At 80%/s);
    // Full cost now: 135 x 4,800 + 43,000 = 6,91,000; sales 7,68,000: profit 77,000.
    // Variable 77 + 28 + 10 + 2 = 117, so 43 a unit: 1,600 more units add 68,800. At 144 each gives 27: 8,000 x 27 = 2,16,000 less 1,29,400.
    expect(values(s)).toEqual({ units: 8000, variable: 117, fixed: 129_400, p1: 77_000, p2: 145_800, p3: 86_600 });
  });

  it('a third level: half way between the two given', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['8,400 units | 12,600 units', '₹ 4,36,800 | ₹ 6,55,200', '₹ 1,17,600 | ₹ 1,76,400', '₹ 1,32,200 | ₹ 1,86,800', '₹ 38,800 | ₹ 47,200', '₹ 55,000 | ₹ 55,000', '₹ 12,000 | ₹ 12,000']);
    // Totals 7,92,400 at 60% and 11,32,600 at 90%; 75% lies half way: 9,62,500. Power 54,600 over 4,200 units = 13; repairs 8,400 over 4,200 = 2.
    expect(values(s)).toEqual({ v1: 13, f1: 23_000, v2: 2, f2: 22_000, total: 962_500 });
  });

  it('a report: ten per cent less output takes away a tenth of the variable cost', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['16,000 units | 14,400 units', '32,000 hours | 30,720 hours', '₹ 6,88,000 | ₹ 6,19,700', '₹ 2,72,000 | ₹ 2,48,600', '₹ 3,20,000 | ₹ 3,00,200', '₹ 40,000 | ₹ 40,800']);
    // Variable: 6,88,000 + 2,72,000 + 1,92,000 = 11,52,000; a tenth is 1,15,200. 13,20,000 - 1,15,200 = 12,04,800; spent 12,09,300.
    expect(values(s)).toEqual({ overheads: 300_800, allowed: 1_204_800, gap: 4500, activity: 90, capacity: 96 });
    expect(s.answer[3]!.text).toContain('= 93.75%');
  });
});

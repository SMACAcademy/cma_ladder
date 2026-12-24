import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C40';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C40 written units', () => {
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

  it('worked by hand: unfinished work', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['1,400 units', '6 hours a unit', '₹ 2,26,800']);
    expect(s.prompt.text).toMatch(/completed 1,550 units, and 260 more were 25% complete .* paid for 9,940 hours, but 50 .* of ₹ 2,64,930/);
    // A unit bears 2,26,800 / 1,400 = 162, and an hour 27.
    expect(values(s)).toEqual({ units: 1615, absorbed: 1615 * 162, expenditure: 9890 * 27 - 264_930, efficiency: 9890 * 27 - 1615 * 162, cost: 264_930 - 1615 * 162, manager: 264_930 - 226_800 });
  });

  it('worked by hand: two bases', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['2 machine hours | 8 labour hours', '₹ 30 a machine hour | ₹ 11 a labour hour', '1,760 | 7,100', '₹ 55,100 | ₹ 77,000']);
    // 900 units bear 60 and 88 each: 1,33,200 against 1,32,100.
    expect(values(s)).toEqual({ spendMachine: 2300, paceMachine: 1200, spendLabour: 1100, paceLabour: 1100, cost: 133_200 - 132_100, pace: 2300 });
  });

  it('worked by hand: figures worked back', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/1\. 1,500 units .* 5 hours a unit and the standard wage ₹ 75/);
    expect(s.prompt.text).toMatch(/₹ 1,25,000 for 7,000 hours and ₹ 1,45,000 for 9,000 hours/);
    // The budget line at 7,680 hours is 1,25,000 + 6,800 = 1,31,800, and 3,100 more was spent.
    expect(values(s)).toEqual({ hours: 7680, rate: 10, efficiency: 1800, cost: 4900, variable: 79_900, total: 134_900 });
  });

  it('follows a slip that turns the direction of efficiency: unfinished units left out', () => {
    let turned = 0;
    sweep(unit(1), (s) => {
      const [box, right] = [(id: string) => s.checkpoints.find((c) => c.id === id)!, values(s)];
      const units = Number(/completed ([\d,]+) units/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const incurred = Number(/Variable overheads of ₹ ([\d,]+) were/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const own: Record<string, number> = { ...right, units };
      for (const id of ['absorbed', 'efficiency', 'cost']) own[id] = box(id).fromOwn!(own);
      expect(own.cost).toBeCloseTo(Math.abs(own.absorbed! - incurred), 6);
      if (Math.abs(own.absorbed! - right.absorbed!) > right.efficiency! && /favourable/.test(box('efficiency').label)) turned += 1;
    });
    expect(turned).toBeGreaterThan(20);
  });

  it('names no maker after another trade', () => {
    for (const u of units) sweep(u, (s) => expect(s.prompt.text).not.toMatch(/Chemicals|Foods|Coatings|Oils|Polymers|Soaps|Paints|Extracts/));
  });
});

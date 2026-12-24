import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C31';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C31.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('statements hold together', () => {
  it('customers: each column adds up, X earns the most and Z causes a loss', () => sweep(unit(1), (s) => {
    const v = (l: RegExp, c: number) => line(s, /profitability/, l, c);
    for (const c of [1, 2, 3]) {
      const off = s.prompt.tables![0]!.rows[1]![c] === 'Nil' ? 0 : v(/^Less: Discount/, c);
      expect(v(/^Sales/, c) - off - v(/^Less: Cost of goods/, c)).toBe(v(/^Margin/, c));
      expect(v(/^Less: Handling/, c) + v(/^Less: Urgent/, c) + v(/^Less: Returns/, c)).toBe(v(/^Cost to serve/, c));
      expect(v(/^Margin/, c) - v(/^Cost to serve/, c)).toBe(v(/^Profit or/, c));
    }
    const left = [1, 2, 3].map((c) => v(/^Profit or/, c));
    expect(left[0]!).toBeGreaterThan(left[1]!);
    expect(left[1]!).toBeGreaterThan(0);
    expect(left[2]!).toBeLessThan(0);
  }));

  it('capacity: used and unused cost make up what was spent', () => sweep(unit(2), (s) => {
    const v = (l: RegExp, c: number) => line(s, /^Cost of the section/, l, c);
    expect(v(/^Capacity used/, 1) * v(/^Capacity used/, 2)).toBe(v(/^Capacity used/, 3));
    expect(v(/^Capacity used/, 3) + v(/^Unused/, 3)).toBe(v(/^Total/, 3));
    const net = (l: RegExp) => line(s, /^Net saving/, l, 1);
    expect(net(/^Pay/) + net(/^Cost each/) - net(/^Less: New/)).toBe(net(/^Net saving/));
  }));

  it('capacity: staff are not counted in units', () => sweep(unit(2), (s) => {
    expect(s.checkpoints.find((c) => c.id === 'need')!.unit).toBe('plain');
  }));

  it('theory: every firm and both forms of part (b) come up', () => {
    const [firms, forms] = [new Set<string>(), new Set<string>()];
    sweep(unit(3), (s) => {
      firms.add(s.prompt.text.split(' is known')[0]!);
      forms.add(/plus 5%\. Explain/.test(s.prompt.text) ? 'budget' : 'manage');
    });
    expect([firms.size, forms.size]).toEqual([5, 2]);
  });
});

describe('worked by hand from the printed figures', () => {
  it('three customers', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 6,80,000 | ₹ 4,40,000 | ₹ 7,00,000', '5% | Nil | 15%', '21 | 35 | 210', '2 | 4 | 21', '1 | 9 | 11', '₹ 950', '₹ 1,400', '₹ 800']);
    expect(s.prompt.text).toMatch(/goods cost 60%.*send 70 orders fewer.*pay ₹ 300 for each/s);
    // Z: 25% of 7,00,000 = 1,75,000; 1,99,500 + 29,400 + 8,800 = 2,37,700; loss 62,700.
    // X: 35% of 6,80,000 = 2,38,000 less 19,950 + 2,800 + 800; Y: 40% of 4,40,000 = 1,76,000 less 33,250 + 5,600 + 7,200.
    // Later: 66,500 + 6,300 - 62,700.
    expect(values(s)).toEqual({ margin: 175_000, serve: 237_700, loss: 62_700, x: 214_450, y: 129_950, later: 10_100 });
  });
  it('capacity', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 3,84,000', '₹ 3,84,000', '₹ 55']);
    expect(s.prompt.text).toMatch(/has 8 staff.*2,400 purchase orders a year.*dealt with 18,000.*fall by 30%.*cost ₹ 3,00,000/s);
    // 9 x 3,84,000 = 34,56,000 over 19,200 = 180, and 55: 235. 18,000 x 235; 1,200 x 180.
    // 44,46,000 / 18,000 = 247. 12,600 / 2,400 = 5.25: 6 staff. 7,68,000 + 5,400 x 55 - 3,00,000.
    expect(values(s)).toEqual({ rate: 235, used: 4_230_000, unused: 216_000, wrong: 247, need: 6, saving: 765_000 });
  });
});

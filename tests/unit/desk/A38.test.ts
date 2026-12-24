import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A38';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A38', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A38.d1', 'A38.d2', 'A38.d3', 'A38.d4']));
  deskSuite(units);
  sheetsAgree(units, ['A38.d3', 'A38.d4']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const unit = (n: number) => units.find((u) => u.id === `A38.d${n}`)!;

  it('the trader', () => {
    const s = deskSheet(unit(1), 3);
    expect(cells(s).map((c) => c.replace(/ \| —|— \| /, ''))).toEqual(['64,000', '3,43,000', '28,000', '57,500', '12,000', '3,500', '45,000', '1,00,000', '1,00,500', '31,500', '4,93,500', '3,500', '28,000', '2,60,000', '7,85,000 | 7,85,000']);
    expect(s.conventions.join(' ').match(/₹ [\d,]*\d/g)).toEqual(['₹ 67,000', '₹ 3,500', '₹ 11,500', '₹ 7,000', '₹ 13,500', '₹ 18,500', '₹ 3,000', '₹ 5,500']);
    // Cost of goods sold: 64,000 + 3,39,500 + 28,000 − 80,500 − 11,500 = 3,39,500, against sales of 4,75,000.
    // 1,35,500 − 63,000 − 9,000 − 8,200 − 15,000 − 4,500 = 35,800. Current assets 80,500 + 73,800 + 7,000 + 3,000 + 31,500.
    expect(values(s)).toEqual({ gross: 135500, charge: 8200, profit: 35800, debtors: 73800, current: 195800 });
  });

  it('the maker', () => {
    const s = deskSheet(unit(2), 3);
    expect(cells(s)).toEqual(['38,000', '32,000', '1,71,000', '28,000', '17,000', '1,00,000', '40,000', '17,000', '5,000', '64,800', '40,800', '5,40,000', '32,000']);
    expect(s.conventions[0]).toContain('plus 20%');
    // At cost throughout: goods sold 54,000 + 3,40,000 − 34,000 = 3,60,000; 5,40,000 − 3,60,000 − 32,000 = 1,48,000.
    expect(values(s)).toEqual({ used: 177000, cost: 340000, loaded: 68000, gross: 108000, profit: 148000 });
  });

  it('the draft', () => {
    const s = deskSheet(unit(3), 3);
    expect(s.prompt.text).toContain('₹ 1,39,900');
    expect(s.conventions.join(' ').match(/₹ [\d,]*\d/g)).toEqual(['₹ 38,000', '₹ 20,000', '₹ 16,500', '₹ 16,000', '₹ 12,500', '₹ 3,500']);
    // 1,39,900 + 38,000 − 1,900 + 20,000 − 3,500 − 3,500 = 1,89,000. Assets 2,94,000 + 36,100 + 16,500 − 3,500.
    expect(values(s)).toEqual({ worn: 1900, before: 189000, fee: 9000, profit: 180000, total: 343100 });
  });

  it('the partners', () => {
    const s = deskSheet(unit(4), 3);
    expect(cells(s).map((c) => c.replace(/ \| —|— \| /, ''))).toEqual(['2,74,000', '59,500', '87,500', '47,500', '78,500', '31,500', '47,000', '18,000', '2,68,000', '35,500', '1,50,000', '1,10,000', '80,000', '6,43,500 | 6,43,500']);
    expect(s.conventions.join(' ').match(/₹ [\d,]*\d|\d+%/g)).toEqual(['₹ 12,000', '₹ 9,000', '10%', '10%', '6%', '₹ 2,500']);
    // 2,68,000 − 66,500 − 40,500 − 27,400 − 4,000 = 1,29,600; − 30,000 − 15,600 = 84,000, shared 50,400 and 33,600.
    // 1,50,000 + 9,000 + 50,400 − 47,000; 1,10,000 + 6,600 + 30,000 + 33,600 − 18,000 − 12,000.
    expect(values(s)).toEqual({ profit: 129600, rest: 84000, endA: 162400, endB: 150200, total: 441100 });
  });

  it('interest on a partner’s loan is an expense, and interest on capital is not', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const tables = deskSheet(unit(4), seed).answer.flatMap((p) => p.tables ?? []);
      const text = (caption: string) => JSON.stringify(tables.find((t) => t.caption === caption)?.rows);
      expect(text('Profit and Loss Account')).toContain('Interest on the loan');
      expect(text('Profit and Loss Account')).not.toContain('Interest on capital');
      expect(text('Profit and Loss Appropriation Account')).toContain('Interest on capital');
    }
  });
});

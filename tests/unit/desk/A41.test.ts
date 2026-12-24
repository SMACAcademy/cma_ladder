import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A41';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A41', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A41.d1', 'A41.d2', 'A41.d3', 'A41.d4']));
  deskSuite(units);
  sheetsAgree(units, ['A41.d4']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const sheet = (n: number) => deskSheet(units.find((u) => u.id === `A41.d${n}`)!, 3);

  it('the total accounts', () => {
    const s = sheet(1);
    expect(cells(s)).toEqual(['82,500 | 96,500', '45,500 | 48,500', '40,000 | To be found', '59,500 | 53,000', '4,500 | 4,000', '93,000', '3,25,000', '3,03,000', '44,000', '24,000', '20,000', '42,500']);
    // Gross 4,31,000 + 96,500 − 82,500 − 2,94,500; net 1,50,500 + 3,500 − 43,500 − 24,000 − 10,000 − 10,000.
    expect(values(s)).toEqual({ credit: 345000, bought: 300000, gross: 150500, worn: 10000, profit: 66500 });
  });

  it('the cashier', () => {
    const s = sheet(2);
    expect(cells(s)).toEqual(['66,000 | 58,500', '46,500 | 54,000', '68,000 | To be found', '4,500 | Nil', '43,000 | 58,000', '1,40,000', '1,61,000', '2,19,500', '10,000', '20,500']);
    // Cost 66,000 + 2,34,500 − 58,500 = 2,42,000; sales 3,63,000 − 1,47,500 on credit; 4,500 + 2,15,500 − 27,000 − 1,61,000.
    // 1,21,000 − 27,000 − 10,000 − 10,200 − 8,000.
    expect(values(s)).toEqual({ bought: 234500, sales: 363000, cash: 215500, stolen: 32000, profit: 65800 });
  });

  it('the bakery', () => {
    const s = sheet(3);
    expect(cells(s)).toEqual(['79,000 | To be found', '33,500 | 28,000', '84,000 | To be found', '25,500 | 53,500', '1,28,000', '2,10,000', '76,000', '2,37,000', '21,000', '30,000']);
    // 1,92,000 × 3/2; 2,65,000 + 96,000; 2,88,000 + 2,04,500; 79,000 + 3,61,000 − 75% of 4,92,500.
    // 1,23,125 − 28,000 − 21,000 − 9,900 − 4,560.
    expect(values(s)).toEqual({ cash: 288000, bought: 361000, sales: 492500, stock: 70625, profit: 59665 });
  });

  it('the balance sheet', () => {
    const s = sheet(4);
    expect(s.prompt.text).toContain('a net profit of ₹ 70,800');
    expect(cells(s)).toEqual(['57,500 | 97,000', '66,000 | 35,500', '76,000 | To be found', '11,000 | To be found', '24,000 | 36,000', '3,000 | 3,500', '99,000', '3,46,000', '3,03,000', '37,500', '27,000', '12,000', '64,500']);
    // 2,10,500 − 27,000; 4,56,000 − 4,44,000; 88,000 − 7,600 − 600; 1,83,500 + 70,800 − 69,500 = 1,84,800.
    // 1,84,800 + 39,500 = 79,800 + 97,000 + 35,500 + 12,000.
    expect(values(s)).toEqual({ opening: 183500, bank: 12000, furniture: 79800, closing: 184800, total: 224300 });
  });
});

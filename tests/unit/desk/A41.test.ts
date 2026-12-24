import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A41';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A41', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A41.d1', 'A41.d2', 'A41.d3']));
  deskSuite(units);
  sheetsAgree(units, ['A41.d1', 'A41.d2', 'A41.d3']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const sheet = (n: number) => deskSheet(units.find((u) => u.id === `A41.d${n}`)!, 3);

  it('the total accounts', () => {
    const s = sheet(1);
    expect(cells(s).slice(0, 6)).toEqual(['60,500 | 51,000', '69,000 | 64,000', '42,000 | To be found', '23,000 | To be found', '24,000 | 49,500', '6,500 | 2,000']);
    // Gross 3,87,000 + 51,000 − 60,500 − 2,52,500; net 1,25,000 + 5,000 − 44,500 − 14,500 − 8,000 − 4,900.
    expect(values(s)).toEqual({ credit: 295000, bought: 259500, bank: 64500, gross: 125000, profit: 58100, total: 230600 });
  });

  it('the cashier', () => {
    const s = sheet(2);
    expect(cells(s).slice(6)).toEqual(['1,86,000', '2,17,000', '3,28,000', '13,000', '25,000']);
    // Cost 66,000 + 3,15,500 − 81,500 = 3,00,000; 3,000 + 2,52,500 − 18,500 − 2,17,000 = 20,000.
    expect(values(s)).toEqual({ bought: 315500, sales: 450000, stolen: 20000, profit: 103300, total: 284300 });
  });

  it('the bakery', () => {
    const s = sheet(3);
    expect(cells(s).slice(5)).toEqual(['80,000', '2,11,000', '52,000', '1,79,000', '28,500', '60,000']);
    // 1,52,000 × 3/2; 1,78,500 + 76,000; 97,500 + 2,54,500 − 70% of 4,33,000.
    expect(values(s)).toEqual({ cash: 228000, bought: 254500, stock: 48900, profit: 58080, total: 310700 });
  });
});

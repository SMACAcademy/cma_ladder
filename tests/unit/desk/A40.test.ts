import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A40';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A40', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A40.d1', 'A40.d2', 'A40.d3']));
  deskSuite(units, { noAccounts: ['A40.d1', 'A40.d3'] });
  sheetsAgree(units, ['A40.d1', 'A40.d2']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const sheet = (n: number) => deskSheet(units.find((u) => u.id === `A40.d${n}`)!, 3);

  it('the trader', () => {
    const s = sheet(1);
    expect(cells(s)).toEqual(['86,000 | 53,000', '35,000 | 78,000', '40,000 | 40,000', 'Nil | 1,60,000', '13,000 | 30,000', '45,000 | 42,500', 'Nil | 21,000']);
    // 2,97,500 − 8,000 − 16,000 − 3,900 − 4,500 + 1,500 = 2,66,600; + 72,000 − 43,000 − 1,29,000.
    expect(values(s)).toEqual({ opening: 129000, closing: 266600, drawings: 72000, profit: 166600, total: 334600 });
  });

  it('the partners', () => {
    const s = sheet(2);
    expect(cells(s)).toEqual(['72,000 | 89,000', '85,000 | 1,04,000', '1,20,000 | 1,20,000', '32,000 | 69,000', '46,000 | 38,000', '12,000 | 16,000']);
    // 3,28,000 − 12,000 = 3,16,000; 1,38,000 − 36,000 − 20,080 = 81,920; 1,61,000 + 12,880 + 61,440 − 35,000.
    expect(values(s)).toEqual({ opening: 251000, closing: 316000, profit: 138000, rest: 81920, capital: 200320 });
  });

  it('property and income', () => {
    const s = sheet(3);
    expect(cells(s)[0]).toBe('31,50,000 | 31,50,000 | 31,50,000');
    // Growth 2,95,000 and 3,00,000; + 4,65,000 − 90,000 = 6,70,000 and + 3,85,000 − 1,20,000 = 5,65,000.
    expect(values(s)).toEqual({ net0: 2555000, net2: 3150000, one: 670000, two: 565000, hidden: 65000 });
  });
});

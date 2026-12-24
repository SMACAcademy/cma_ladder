import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A39';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A39', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A39.d1', 'A39.d2', 'A39.d3', 'A39.d4']));
  deskSuite(units);
  sheetsAgree(units, ['A39.d4']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const sheet = (n: number) => deskSheet(units.find((u) => u.id === `A39.d${n}`)!, 3);

  it('the year of a club', () => {
    const s = sheet(1);
    expect(cells(s)).toEqual(['98,000', '55,000', '7,000', '57,000', '4,000', '6,500', '1,81,000', '21,000', '30,000', '1,650', '20,000', '25,000', '98,000', '31,500', '15,500', '4,000', '28,000', '15,000']);
    // Income 1,92,000 + 10,500 + 3,000 + 9,500 = 2,15,000; expenses 99,000 + 27,500 + 15,000 + 1,000 + 11,200 = 1,53,700.
    // Due: 1,92,000 − 4,000 − (1,81,000 − 6,000 − 5,000).
    expect(values(s)).toEqual({ due: 18000, prize: 56300, worn: 11200, spent: 153700, surplus: 61300 });
  });

  it('receipts and payments worked back', () => {
    const s = sheet(2);
    expect(cells(s).slice(0, 4)).toEqual(['2,51,000', '16,000', '6,000', '29,500']);
    // 2,51,000 + 15,000 − 11,000 − 5,500 + 2,500; bank 50,000 + 3,75,500 − 1,45,500 − 23,000 − 13,000 − 46,000.
    expect(values(s)).toEqual({ subs: 252000, wages: 145500, bought: 46000, received: 375500, bank: 198000 });
  });

  it('the restaurant and the hall', () => {
    const s = sheet(3);
    expect(cells(s)).toEqual(['1,40,000', '80,000', '8,500', '1,40,000', '24,000', '2,29,000', '2,16,000', '27,000', '1,50,000', '22,000', '1,58,000', '1,61,000', '42,000', '74,000', '18,000', '26,000']);
    // Food sold cost 8,500 + 1,53,000 − 8,000 − 18,500 = 1,35,000; 2,16,000 − 1,35,000 − 42,000 − 12,000 = 27,000.
    // 2,38,000 + 27,000 + 22,000 − 74,000 − 26,000 − 26,000; fund 1,40,000 + 10,000 + 27,000 − 1,58,000.
    expect(values(s)).toEqual({ bought: 153000, gain: 27000, surplus: 161000, left: 19000 });
  });

  it('the capital fund and the balance sheet', () => {
    const s = sheet(4);
    expect(s.prompt.text).toContain('a surplus of ₹ 75,000');
    expect(cells(s)).toEqual(['1,32,000', '75,000', '9,000', '21,000', '76,000', '4,000', '6,000', '2,07,000', '14,000', '50,000', '3,000', '40,000', '38,000', '98,000', '46,500', '16,500', '4,500', '26,000', '11,000']);
    // 2,37,000 − 86,000 = 1,51,000; + 75,000 + 7,000 + 40,000. Bank 21,000 + 3,52,000 − 2,02,500.
    // 2,73,000 + 77,500 + 45,000 + 8,500 + 4,500 = 1,43,500 + 78,000 + 13,000 + 3,500 + 1,70,500.
    expect(values(s)).toEqual({ fund0: 151000, bank: 170500, prize: 77500, fund1: 273000, total: 408500 });
  });
});

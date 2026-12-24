import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A39';
import { cells, sheetsAgree, values } from './A38.kit';
import { deskSuite } from './desk.suite';

describe('the written questions of A39', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A39.d1', 'A39.d2', 'A39.d3']));
  deskSuite(units);
  sheetsAgree(units, ['A39.d1', 'A39.d2', 'A39.d3']);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  const sheet = (n: number) => deskSheet(units.find((u) => u.id === `A39.d${n}`)!, 3);

  it('the year of a club', () => {
    const s = sheet(1);
    expect(cells(s)).toEqual(['98,000', '55,000', '7,000', '26,000', '57,000', '4,000', '6,500', '1,81,000', '21,000', '30,000', '1,650', '20,000', '25,000', '98,000', '31,500', '15,500', '4,000', '28,000', '15,000']);
    // Income 1,92,000 + 10,500 + 3,000 + 9,500 = 2,15,000; expenses 99,000 + 27,500 + 15,000 + 1,000 + 11,200 = 1,53,700.
    expect(values(s)).toEqual({ fund0: 118500, surplus: 61300, prize: 56300, fund1: 210300, total: 306100 });
  });

  it('receipts and payments worked back', () => {
    const s = sheet(2);
    expect(cells(s).slice(0, 4)).toEqual(['2,51,000', '16,000', '6,000', '29,500']);
    // 2,51,000 + 15,000 − 11,000 − 5,500 + 2,500; bank 50,000 + 3,75,500 − 1,45,500 − 23,000 − 13,000 − 46,000.
    expect(values(s)).toEqual({ subs: 252000, wages: 145500, bought: 46000, bank: 198000, total: 327000 });
  });

  it('the restaurant and the hall', () => {
    const s = sheet(3);
    expect(cells(s).slice(0, 7)).toEqual(['3,40,000', '2,40,000', '32,000', '20,000', '2,40,000', '19,000', '16,000']);
    // Food sold cost 20,000 + 1,36,500 − 8,000 − 17,500 = 1,31,000; 1,90,000 − 1,31,000 − 47,000 − 4,800 = 7,200.
    expect(values(s)).toEqual({ gain: 7200, surplus: 85200, left: 13000, fund1: 719200, total: 747700 });
  });
});

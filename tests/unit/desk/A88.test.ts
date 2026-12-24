import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A88';
import { deskSuite } from './desk.suite';

describe('the written questions of A88', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A88.d1', 'A88.d2', 'A88.d3', 'A88.d4']));
  deskSuite(units, { theory: ['A88.d4'], noAccounts: ['A88.d2', 'A88.d3'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('warranties are right by hand', () => {
    // 660 at 300 and 330 at 2,200; less 1,85,000 paid; 7,39,000 + 6,93,000 − 5,00,000.
    expect(values(1)).toEqual({ all: 924_000, closing: 739_000, charge: 932_000, net: 235_000, total: 1_679_000 });
  });

  it('a claim over three years is right by hand', () => {
    // 66,55,000 ÷ 1.331; 10% of 55,00,000 and of 60,50,000; settled for 66,05,000.
    expect(values(2)).toEqual({ pv: 5_000_000, i2: 550_000, p2: 6_050_000, i3: 605_000, diff: 50_000 });
  });

  it('a closing and a contract are right by hand', () => {
    // 17,20,000 + 3,10,000; 14,90,000 − 13,50,000, below the penalty of 2,20,000; 62,90,000 + 18,10,000 − 1,40,000.
    expect(values(3)).toEqual({ closing: 2_030_000, short: 140_000, contract: 140_000, right: 2_170_000, profit: 7_960_000 });
  });
});

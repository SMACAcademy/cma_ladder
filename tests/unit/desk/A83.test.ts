import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A83';
import { deskSuite } from './desk.suite';

describe('the written questions of A83', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A83.d1', 'A83.d2', 'A83.d3']));
  deskSuite(units, { theory: ['A83.d3'], noAccounts: ['A83.d1', 'A83.d2'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('three profits are right by hand', () => {
    // 1,800 × 1,920 − 1,08,000; less 21,60,000, 22,46,400 and 1,800 × 1,350; 21,60,000 ÷ 1,350.
    expect(values(1)).toEqual({ closing: 3_348_000, p1: 1_188_000, p2: 1_101_600, p3: 918_000, fans: 1600 });
  });

  it('a balance sheet in outline is right by hand', () => {
    // 49,30,000 + 3,00,000; 13,80,000 + 12,60,000 + 2,30,000; 5,90,000 + 2,50,000 + 1,00,000 + 3,80,000; 15,20,000 + 10,80,000 + 3,60,000.
    expect(values(2)).toEqual({ nca: 5_230_000, ca: 2_870_000, cl: 1_320_000, ncl: 2_960_000, equity: 3_820_000 });
  });
});

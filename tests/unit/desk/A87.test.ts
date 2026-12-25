import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A87';
import { deskSuite } from './desk.suite';

describe('the written questions of A87', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A87.d1', 'A87.d2', 'A87.d3', 'A87.d4']));
  deskSuite(units, { theory: ['A87.d4'], noAccounts: ['A87.d1', 'A87.d2', 'A87.d3'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('a cash issue, a buy-back and a bonus are right by hand', () => {
    // 7,20,000 + 1,80,000 − 12,000 = 8,88,000, and a quarter more; 1,27,50,000 − 5,40,000; 90,00,000 over 9,00,000.
    expect(values(1)).toEqual({ earn: 12_210_000, base: 888_000, w: 1_110_000, eps: 11, earn0: 9_000_000, old: 10 });
  });

  it('a rights issue is right by hand', () => {
    // (5 × 86 + 2 × 37) ÷ 7 = 72; 6,04,800 × 86/72 = 7,22,400, a quarter of it is 1,80,600.
    expect(values(2)).toEqual({ ex: 72, before: 180_600, w: 815_640, eps: 8, was: 12 });
  });

  it('three kinds of potential shares are right by hand', () => {
    // 1,11,72,250 − 7,20,000; 27,000 × 8 × 9/12 × 75%; (1,04,52,250 + 1,21,500) ÷ 9,61,250 = 11, below the 12 of the preference shares.
    expect(values(3)).toEqual({ earn: 10_452_250, free: 10_000, net: 121_500, extra: 101_250, shares: 961_250, diluted: 11 });
  });

  it('states how earnings per share are rounded', () => {
    for (const u of units.slice(0, 3)) expect(deskSheet(u, 1).conventions.join(' ')).toMatch(/round earnings per share to two decimal places/i);
  });
});

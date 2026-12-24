import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A67';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A67.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A67', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A67.d1', 'A67.d2', 'A67.d3', 'A67.d4', 'A67.d5', 'A67.d6']));
  deskSuite(units, { theory: ['A67.d6'], noAccounts: ['A67.d3', 'A67.d4'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('cost over three years', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toMatch(/granted 90 stock options to each of its 420 employees[^]*was ₹ 36\./);
    expect(s.prompt.tables![0]!.rows.map((r) => r.slice(1))).toEqual([['4', '17'], ['3', '10'], ['7', 'None']]);
    // A full grant to one employee is worth ₹ 3,240. 399 × 1,080; 403 × 2,160 = 8,70,480; 406 × 3,240 = 13,15,440.
    expect(values(s)).toEqual({ first: 430_920, second: 439_560, total: 1_315_440, third: 444_960 });
  });

  it('options used and expired', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/granted 160 stock options to each of 250 employees, with a fair value of ₹ 27 .* price is ₹ 110 .* 10 employees left[^]* 97 employees used[^]*another 43 did/);
    // 240 × 160 × 27; 140 × 160 = 22,400 options; × 110; × 127; 100 × 160 × 27.
    expect(values(s)).toEqual({ opening: 1_036_800, used: 22_400, bank: 2_464_000, premium: 2_844_800, reserve: 432_000 });
  });

  it('three lots', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.tables!.map((t) => t.rows.map((r) => r.slice(1)))).toEqual([[['4,200', '59'], ['5,400', '64'], ['2,400', '71']], [['200'], ['145']]]);
    // 2,47,800 + 1,72,800 + 56,800; total 7,63,800 against 12,000 × 55.
    expect(values(s)).toEqual({ first: 477_400, second: 229_600, balance: 707_000, third: 56_800, lower: 103_800 });
  });

  it('from grant to expiry, with a cost taken back', () => {
    const s = deskSheet(unit(5), 7);
    expect(unit(5).marks).toBe(14);
    expect(s.prompt.text).toMatch(/1 September 2025, 9,300 options were used/);
    expect(s.prompt.tables!.map((t) => t.rows.map((r) => r[1]))).toEqual([['210', '150', '234'], ['25,900 expected to vest', '24,600 expected to vest', '12,800 vested']]);
    // ₹ 60 an option; 25,900 × 60 ÷ 5; 24,600 × 36; 12,800 × 60 = 7,68,000; 9,300 × 200; 3,500 × 60.
    expect(values(s)).toEqual({ first: 310_800, toDate: 885_600, second: 574_800, third: 117_600, premium: 1_860_000, expired: 210_000 });
    expect(JSON.stringify(s.answer)).toContain('is taken back');
  });

  it('a purchase scheme', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/offered 110 equity shares of ₹ 10 at ₹ 55 a share.* 635 employees accepted.* fair value at ₹ 85\.[^]*was ₹ 60,00,000/);
    expect(s.prompt.tables![0]!.rows.map((r) => r[1])).toEqual(['23,40,000', '5,40,000', '3,60,000']);
    // 69,850 shares × 55, × 30, × 75.
    expect(values(s)).toEqual({ bank: 3_841_750, expense: 2_095_500, premium: 5_238_750, surplus: 4_264_500, reserves: 12_383_250 });
  });
});

import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A86';
import { deskSuite } from './desk.suite';

describe('the written questions of A86', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A86.d1', 'A86.d2', 'A86.d3', 'A86.d4', 'A86.d5']));
  deskSuite(units, { theory: ['A86.d4'], noAccounts: ['A86.d1', 'A86.d2', 'A86.d3', 'A86.d5'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('a year of a gratuity plan is right by hand', () => {
    // 6% of 73,00,000 − 44,00,000; plus 5,90,000. Obligation expected 80,88,000, plan assets 53,84,000.
    expect(values(1)).toEqual({ net: 174_000, cost: 764_000, loss: 180_000, oci: 140_000, liability: 2_844_000 });
  });

  it('an improved plan is right by hand', () => {
    // 1,60,000 + 5,50,000 ÷ 5; 10,00,000 + 5,80,000 + 1,60,000 − 5,52,000 + 2,70,000; interest income 4,13,000.
    expect(values(2)).toEqual({ past: 270_000, old: 1_458_000, pl: 1_877_000, oci: 21_000, gap: 440_000 });
  });

  it('three years of service are right by hand', () => {
    // 1,04,976 ÷ 1.08 ÷ 1.08; two units of 97,200; 10% of 1,94,400.
    expect(values(3)).toEqual({ unit: 104_976, s1: 90_000, s2: 97_200, d2: 194_400, loss: 19_440 });
  });

  it('two years under the Labour Codes are right by hand', () => {
    // 31,00,000 + 2,00,000. The rest of 12,00,000 over 40 months is 30,000 a month: 4 months, 12 months, 24 months left.
    expect(values(5)).toEqual({ ind25: 3_300_000, spread25: 120_000, as25: 2_430_000, spread26: 360_000, left: 720_000 });
  });
});

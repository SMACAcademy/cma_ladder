import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A64';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A64', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A64.d1', 'A64.d2', 'A64.d3']));
  deskSuite(units);
});

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the tax of one year', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/rate of tax is 25%/);
    expect((s.prompt.tables?.[0]?.rows ?? []).map((r) => r[1])).toEqual(['25,80,000', '3,00,000', '5,20,000', '1,60,000', '40,000', '20,000', '40,000']);
    // Liability on 2,20,000 + 40,000; asset on 1,20,000; expense a quarter of 26,00,000.
    expect(values(s)).toEqual({ income: 2_460_000, current: 615_000, up: 65_000, down: 30_000, after: 2_580_000 - 650_000 });
  });

  it('the machine and the new rate', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/₹ 16,00,000.*over 8 years.*at 40% a year.*was 25% .*changed it to 27%/);
    // Books 14, 12 and 10 lakh. For tax 9.6, 5.76 and 3.456 lakh.
    expect(values(s)).toEqual({ b1: 110_000, b2: 156_000, effect: 12_480, b3: 176_688, move: 20_688 });
  });

  it('the loss carried forward', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/loss of ₹ 62,00,000 .*₹ 15,00,000 in 2025-26 .*₹ 85,00,000 in 2026-27.*30%.*income of ₹ 26,00,000/);
    // All three years: 38,00,000 at 30%.
    expect(values(s)).toEqual({ asset: 780_000, after2: 2_280_000, cur: 1_140_000, expense: 1_920_000, after3: 6_580_000 });
  });
});

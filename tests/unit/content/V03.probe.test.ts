/** Examiner's probe for V03: the annuity factor is named as a sum of printed factors, and the lesson shows the gap to printed tables. */
import { describe, expect, it } from 'vitest';
import { CYCLES, F, pack } from '@/content/V/V03.pack';
import type { McqQuestion, NumericQuestion } from '@/content/types';
import { units } from '@/desk/P14/V03';
import { annuityFactor } from '@/engine/finance/investment';
import { level } from '@/engine/investment/lives';
import { templates } from '@/generators/V/V03';
import { build } from './C01.suite';
import { sweep } from '../desk/C22.kit';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('V03, examined again', () => {
  it('questions that add printed factors say so', () => {
    for (const seed of SEEDS.slice(0, 20)) expect(build<NumericQuestion>(templates, 'V03.yearly-cost-of-a-cycle', seed).conventions?.join(' ')).toContain('add the factors of the table');
    sweep(units[0]!, (s) => expect(s.conventions.join(' ')).toContain('add the factors of the table'));
    sweep(units[1]!, (s) => expect(s.conventions.join(' ')).toContain('Add the factors for the annuity factor'));
  });

  it('the lesson names the gap between the sum of the factors and a printed annuity table', () => {
    expect(level(F, 3)).toBeCloseTo(2.486, 6);
    expect(annuityFactor(10, 3, 3)).toBe(2.487);
    expect(JSON.stringify(pack)).toContain('A printed annuity table shows 2.487.');
  });

  it('first check: two vans in a row cost about ₹ 66,000 more than one van for two years', () => {
    const [one, two] = [CYCLES[0]!, CYCLES[1]!];
    expect(Math.round(one.yearly * level(F, 2) - two.cost)).toBe(66);
  });

  it('multiple-choice options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(q.options.length);
      }
  });
});

/** Examiner's probe for V01: a sum of three-place factors is asked for in words, and no option or figure is printed twice. */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, NumericQuestion } from '@/content/types';
import { units } from '@/desk/P14/V01';
import { templates } from '@/generators/V/V01';
import { build } from './C01.suite';
import { sweep } from '../desk/C22.kit';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('V01, examined again', () => {
  it('questions that add printed factors say so, as printed annuity tables differ by 0.001', () => {
    for (const id of ['V01.workers-who-are-idle-now', 'V01.tax-paid-a-year-later', 'V01.what-faster-depreciation-is-worth', 'V01.overhaul-that-falls-away'])
      for (const seed of SEEDS.slice(0, 20)) expect(build<NumericQuestion>(templates, id, seed).conventions?.join(' '), id).toContain('add the factors of the table');
    sweep(units[0]!, (s) => expect(s.conventions.join(' ')).toContain('add the factors of the table'));
  });

  it('multiple-choice options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(q.options.length);
      }
  });

  it('exchange unit: the units needed are never printed as a whole number that is then rounded up', () => {
    sweep(units[1]!, (s) => {
      const part = /equals [\d,]+\.(\d) /.exec(s.answer.map((a) => a.text).join('\n'));
      expect(part).not.toBeNull();
      expect(part![1]).not.toBe('0');
    });
  });
});

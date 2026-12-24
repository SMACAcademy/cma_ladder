/** Examiner's probe for V06: rules checked against published manuals, and the figures of the later stages recomputed by group. */
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V06.pack';
import type { McqQuestion } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P14/V06';
import { socialRate, valueOfSaving } from '@/engine/investment/social';
import { templates } from '@/generators/V/V06';
import { build, n } from './C01.suite';
import { rows } from './V04.kit';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const lesson = JSON.stringify(pack.lesson);

describe('V06, examined again', () => {
  it('worth of a rupee saved: the short formula is the sum of the years, and it has no value when growth eats the rate', () => {
    for (const [r, a, k] of [[15, 0.4, 10], [12, 0.2, 10], [20, 0.3, 13]] as const) {
      let [capital, value] = [1, 0];
      for (let t = 1; t <= 4000; t++) {
        value += (capital * (r / 100) * (1 - a)) / (1 + k / 100) ** t;
        capital *= 1 + (a * r) / 100;
      }
      expect(valueOfSaving(r, a, k)).toBeCloseTo(value, 6);
    }
    expect(valueOfSaving(25, 0.4, 10)).toBeNaN();
    // Two points less on the social rate double the figure of the lesson, so the lesson asks for other values.
    expect(valueOfSaving(15, 0.4, 8) / valueOfSaving(15, 0.4, 10)).toBeCloseTo(2, 9);
    expect(lesson).toContain('test it with other values');
  });

  it('social rate: growth times elasticity, plus impatience', () => {
    expect(socialRate(2, 1.6, 5)).toBeCloseTo(10, 9);
    expect(socialRate(1, 0, 5)).toBe(1);
  });

  it('the lesson gives the tax rule for sales as well as for inputs, and says how the accounting rate is set', () => {
    expect(lesson).toContain('count at what buyers pay for them, with tax');
    expect(lesson).toContain('just use up the money for public investment');
  });

  it('desk case: what the firm gets from the State is money, never land or power that is used up', () => {
    const theory = units.find((u) => u.id === 'V06.d4')!;
    const firms = new Set<string>();
    for (const seed of SEEDS) {
      const text = deskSheet(theory, seed).prompt.text;
      firms.add(text.slice(0, 12));
      expect(text).not.toMatch(/free land|cheap power/);
    }
    expect(firms.size).toBe(6);
  });

  it('stages: each group’s share, with rupees counted once', () => {
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(templates, 'V06.value-after-the-unido-stages', seed);
      const start = Number(/value of ₹ (\d+) lakh/.exec(q.prompt.text)![1]);
      const extra = rows(q).reduce((s, r) => s + n(r[1]) * Math.round((Number(/(\d+\.\d+)/.exec(r[2]!)![1]) - 1) * 100), 0) / 100;
      expect(n(q.options.find((o) => o.id === q.answer)!.text), `seed ${seed}`).toBeCloseTo(start + extra, 2);
    }
  });

  it('options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(q.options.length);
      }
  });
});

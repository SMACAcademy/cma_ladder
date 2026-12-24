import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/E/E17';
import { PARTS } from '@/generators/E/E17.figures';
import { answerText, builderFor, checkFigures, num, rowsOf, topicSuite } from './E24.suite';

const to = (x: number, dp: number) => Number(toDecimals(x, dp));
const at = (q: McqQuestion, i: number) => num(rowsOf(q)[i]?.[1]);

describe('E17 money: types, features and functions', () => {
  topicSuite(pack, templates, true);

  it('fisher-velocity: V = PT ÷ M, and the key slip is T ÷ M', () => {
    checkFigures(templates, 'E17.fisher-velocity', (q) => ({ answer: (at(q, 1) * at(q, 2)) / at(q, 0), key: at(q, 2) / at(q, 0) }), 0.0051);
  });

  it('fisher-new-price: the old price scaled by the two rises; the key slip leaves out the rise in T', () => {
    checkFigures(
      templates,
      'E17.fisher-new-price',
      (q) => {
        const raised = ((at(q, 0) * at(q, 1)) / at(q, 2)) * (1 + at(q, 3) / 100);
        return { answer: to(raised / (1 + at(q, 4) / 100), 2), key: raised };
      },
      0.0051,
    );
  });

  it('cambridge templates: M = KPY; the key slips leave out P or use the old K', () => {
    checkFigures(templates, 'E17.cambridge-demand', (q) => ({ answer: at(q, 0) * at(q, 1) * at(q, 2), key: at(q, 0) * at(q, 2) }));
    checkFigures(templates, 'E17.cambridge-k', (q) => ({ answer: to(at(q, 0) / (at(q, 1) * at(q, 2)), 2), key: at(q, 0) / at(q, 2) }), 0.0051);
    checkFigures(templates, 'E17.cambridge-price', (q) => ({ answer: to(at(q, 0) / (at(q, 3) * at(q, 1)), 2), key: at(q, 0) / (at(q, 2) * at(q, 1)) }), 0.0051);
  });

  it('monetary-aggregate: three, six or eight rows added; the key slip stops one step short', () => {
    checkFigures(templates, 'E17.monetary-aggregate', (q) => {
      const v = rowsOf(q).map((r) => num(r[1]));
      expect(v).toHaveLength(PARTS.length);
      const sum = (n: number) => v.slice(0, n).reduce((a, b) => a + b, 0);
      const level = num(/What is M(\d)/.exec(q.prompt.text)?.[1]);
      return level === 1 ? { answer: sum(3), key: sum(1) } : level === 2 ? { answer: sum(6), key: sum(3) } : { answer: sum(8), key: sum(6) };
    });
  });

  it('fall-in-value-of-money: the rise over the new index; the key slip is the rise over the old one', () => {
    checkFigures(
      templates,
      'E17.fall-in-value-of-money',
      (q) => {
        const m = /from (\d+) to (\d+)/.exec(q.prompt.text);
        const [a, b] = [Number(m?.[1]), Number(m?.[2])];
        return { answer: to(((b - a) / b) * 100, 1), key: ((b - a) / a) * 100 };
      },
      0.051,
    );
  });

  it('quality-of-money and money-function: every item is reached and the right answer varies', () => {
    const build = builderFor(templates);
    for (const [id, answers, stems] of [['E17.quality-of-money', 7, 12], ['E17.money-function', 4, 12], ['E17.keynes-motive', 4, 12]] as [string, number, number][]) {
      const seen = new Set<string>();
      const cases = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) {
        const q = build(id, seed);
        seen.add(answerText(q));
        cases.add(q.hints[0] ?? '');
      }
      expect(seen.size, id).toBe(answers);
      expect(cases.size, id).toBe(stems);
    }
  });

  it('the hand-written figures and the worked example add up', () => {
    const answer = (id: string) => answerText(pack.handwritten.find((q) => q.id === id) as McqQuestion);
    expect(num(answer('hw:E17:02'))).toBe((25 * 400) / 5);
    expect(num(answer('hw:E17:05'))).toBeCloseTo(18000 / (1.2 * 50000), 6);
    expect(answer('hw:E17:15')).toContain(`${toDecimals(1 / 5, 2)} to ${toDecimals(1 / 4, 2)}`);
    expect((6000 * 5) / 1500).toBe(20);
    expect((9000 * 5) / 1500).toBe(30);
  });
});

import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C01';
import { answerOf, at, build, cap, pc, rs, templateSuite } from './C01.suite';

const inr = (v: number) => `₹ ${v.toLocaleString('en-IN')}`;

describe('C01 cost accounting: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C01.cost-per-unit': (q) => (at(q, 'Material used') + at(q, 'Wages') + at(q, 'Factory expenses')) / cap(q, /made ([\d,]+)/),
      'C01.profit-without-the-loss-maker': (q) => {
        const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => at(q, r[0] ?? '', 1) - at(q, r[0] ?? '', 2));
        expect(rows.filter((x) => x < 0)).toHaveLength(1);
        expect(rows.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
        return rows.reduce((a, b) => a + Math.max(b, 0), 0);
      },
      'C01.saving-from-a-better-method': (q) => ((rs(q)[0] ?? NaN) - (rs(q)[1] ?? NaN)) * cap(q, /makes ([\d,]+)/) - (rs(q)[2] ?? NaN),
      'C01.excess-over-standard': (q) => (rs(q)[1] ?? NaN) - cap(q, /but made ([\d,]+)/) * (rs(q)[0] ?? NaN),
      'C01.price-from-cost': (q) => {
        const unit = (rs(q)[0] ?? NaN) / cap(q, /show that ([\d,]+)/);
        return unit + (unit * (pc(q)[0] ?? NaN)) / 100;
      },
      'C01.make-or-buy': (q) => {
        const perPiece = at(q, 'Material') + at(q, 'Wages') - (rs(q)[0] ?? NaN);
        expect(perPiece).not.toBe(0);
        const month = inr(Math.abs(perPiece) * cap(q, /makes ([\d,]+)/));
        return perPiece > 0 ? `Buy: it saves ${month} a month` : `Make: it saves ${month} a month`;
      },
      'C01.special-order': (q) => {
        const units = cap(q, /each for ([\d,]+)/);
        const [normal = NaN, price = NaN, packing = NaN] = rs(q);
        const variable = at(q, 'Material, wages and other variable cost');
        expect(price).toBeLessThan(normal);
        // The offer is below full cost, which is the point of the question.
        expect(price).toBeLessThan(variable + at(q, 'Share of fixed costs'));
        return units * price - units * variable - packing;
      },
    },
  });

  it('keyed answers agree with plain rules for the method and branch questions', () => {
    const rules: [RegExp, string][] = [
      [/wedding cards|repairs vehicles|interior decorator/, 'Job costing'],
      [/tablets|toy factory/, 'Batch costing'],
      [/bridge|highway/, 'Contract costing'],
      [/Sugar passes|refinery/, 'Process costing'],
      [/passenger-kilometre|patient-day/, 'Service (operating) costing'],
      [/quarry/, 'Unit (output) costing'],
    ];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C01.method-from-business', seed);
      expect(answerOf(q), q.prompt.text).toBe(rules.find(([re]) => re.test(q.prompt.text))?.[1]);
    }
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });
});

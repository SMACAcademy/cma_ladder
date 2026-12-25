import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T08.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T08';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables![0]!.rows;
const many = (id: string, count = 300) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T08 product design and life cycle: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T08.saving-by-fewer-parts': (q) => {
        const gone = cap(q, /instead of (\d+)/) - cap(q, /has (\d+) parts/);
        const each = gone * cap(q, /storing a part costs ₹ ([\d.]+)/) + gone * cap(q, /fitting it costs ₹ ([\d.]+)/) - cap(q, /version costs ₹ ([\d.]+)/);
        return each * cap(q, /a unit\. ([\d,]+) units/);
      },
      'T08.units-to-pay-for-a-redesign': (q) => {
        // At this number, the total cost of the old and the new way is the same.
        const [old, now] = [cap(q, /costs ₹ ([\d,]+) to make/), cap(q, /cost to ₹ ([\d,]+)/)];
        const once = cap(q, /tools for ₹ ([\d,]+)/) + cap(q, /work for ₹ ([\d,]+)/);
        const units = n(answerOf(q));
        expect(units * old).toBe(units * now + once);
        return once / (old - now);
      },
      'T08.saving-by-value-analysis': (q) => {
        const units = cap(q, /which ([\d,]+) units/);
        const cost = (cheaper: boolean) => rows(q).reduce((a, r) => a + units * n(cheaper && r[4] === 'Does the same job' ? r[3]! : r[2]!), 0);
        return cost(false) - cost(true) - cap(q, /over cost ₹ ([\d,]+)/);
      },
      'T08.share-of-mature-products': (q) => {
        const now = rows(q).map((r) => n(r[3]!));
        const level = rows(q).map((r) => r[1] !== 'not sold' && n(r[1]!) / n(r[3]!) > 0.95 && n(r[1]!) / n(r[3]!) < 1.05);
        expect(level.filter(Boolean)).toHaveLength(2);
        return (100 * now.filter((_, i) => level[i]).reduce((a, b) => a + b, 0)) / now.reduce((a, b) => a + b, 0);
      },
      'T08.price-of-a-late-launch': (q) => {
        // Month by month, with and without the delay.
        const [peak, months, first, high, low, delay] = [cap(q, /with ([\d,]+) units/), cap(q, /for (\d+) months/), cap(q, /first (\d+) months/), cap(q, /unit earns ₹ ([\d,]+)/), cap(q, /it earns ₹ ([\d,]+)/), cap(q, /is (\d+) months late/)];
        const life = (from: number) => Array.from({ length: months }, (_, m) => (m < from ? 0 : peak * (m < first ? high : low))).reduce((a, b) => a + b, 0);
        return life(0) - cap(q, /For ₹ ([\d,]+) more/) - life(delay);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('word banks are wide enough', () => {
    for (const id of ['aim-of-a-design-choice', 'stage-of-development', 'mark-of-a-good-design', 'lever-of-the-designer', 'stage-of-life', 'what-fits-the-stage', 'stage-of-design-thinking', 'advice-on-a-design', 'advice-on-a-life-cycle', 'advice-on-design-thinking']) {
      expect(new Set(many(`T08.${id}`).map((q) => `${q.prompt.text}${answerOf(q)}`)).size, id).toBeGreaterThanOrEqual(12);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T09.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T09';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables![0]!.rows;
const col = (q: Question, i: number) => rows(q).map((r) => n(r[i]!));
const many = (id: string, count = 300) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T09 process design: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T09.cost-of-a-unit': (q) => {
        const units = cap(q, /only ([\d,]+) will/);
        return (cap(q, /fixed costs of ₹ ([\d,]+)/) + units * cap(q, /costs ₹ ([\d,]+) for each/)) / units;
      },
      'T09.volume-of-equal-cost': (q) => {
        // At the answer, both ways cost the same in total.
        const v = n(answerOf(q));
        const minute = cap(q, /Labour costs ₹ ([\d,]+)/) / 60;
        const total = [1, 2].map((i) => {
          const [fixed, material, minutes] = col(q, i) as [number, number, number];
          return fixed + v * (material + minutes * minute);
        });
        expect(total[0]).toBeCloseTo(total[1]!, 4);
        return v;
      },
      'T09.lowest-cost-of-three': (q) => {
        const v = cap(q, /sell ([\d,]+) /);
        const each = col(q, 2);
        return Math.min(...col(q, 1).map((f, i) => f + v * each[i]!));
      },
      'T09.when-making-pays': (q) => {
        const v = n(answerOf(q));
        const buy = v * cap(q, /at ₹ ([\d,]+) each/);
        const make = v * (cap(q, /Material would cost ₹ ([\d,]+)/) + cap(q, /labour ₹ ([\d,]+) a clasp/)) + cap(q, /rented for ₹ ([\d,]+)/);
        expect(buy).toBe(make);
        return v;
      },
      'T09.how-far-may-demand-fall': (q) => {
        const left = cap(q, /demand of ([\d,]+)/) * (1 - n(answerOf(q)) / 100);
        const batches = cap(q, /fixed costs are ₹ ([\d,]+)/) + left * cap(q, /each unit costs ₹ ([\d,]+)/);
        const line = cap(q, /figures are ₹ ([\d,]+)/) + left * cap(q, /figures are ₹ [\d,]+ and ₹ ([\d,]+)/);
        expect(batches).toBeCloseTo(line, 4);
        return n(answerOf(q));
      },
      'T09.two-possible-demands': (q) => {
        const p = cap(q, /with a chance of (\d+)%, and/) / 100;
        const mean = p * cap(q, /expects ([\d,]+)/) + (1 - p) * cap(q, /%, and ([\d,]+) with/);
        const job = cap(q, /job shop has fixed costs of ₹ ([\d,]+)/) + mean * cap(q, /costs ₹ ([\d,]+) for each/);
        const line = cap(q, /line has ₹ ([\d,]+)/) + mean * cap(q, /line has ₹ [\d,]+ and ₹ ([\d,]+)/);
        expect(q.explanation).toContain(line < job ? 'cost of the line is lower' : 'cost of the job shop is lower');
        return Math.abs(job - line);
      },
      'T09.time-lost-by-changes': (q) => (100 * cap(q, /makes (\d+) kinds/) * cap(q, /in (\d+) lots/) * cap(q, /still for ([\d.]+)/)) / cap(q, /has (\d+) hours/),
    },
  });
  intermediateChecks(templates, pack);

  it('word banks are wide enough', () => {
    for (const id of ['question-of-process-design', 'type-of-process', 'to-stock-or-to-order', 'focus-of-a-plant', 'process-for-a-demand', 'advice-on-the-fit', 'advice-on-a-choice']) {
      expect(new Set(many(`T09.${id}`).map((q) => q.prompt.text)).size, id).toBeGreaterThanOrEqual(12);
    }
  });

  it('states what holds at the volume of equal cost', () => {
    for (const q of many('T09.when-making-pays', 40)) {
      expect(q.prompt.text).toContain('Above how many clasps');
      expect(q.explanation).toContain('both ways cost the same');
    }
  });

  it('each of the three ways is the cheapest in some seeds', () => {
    const best = many('T09.lowest-cost-of-three').map((q) => /units, “([^”]+)”/.exec(q.explanation)![1]);
    for (const way of ['Job shop', 'Batches', 'Line']) expect(best.filter((x) => x === way).length, way).toBeGreaterThan(60);
  });
});

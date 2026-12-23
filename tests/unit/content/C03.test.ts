import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C03';
import { answerOf, at, build, cap, n, rs, templateSuite } from './C01.suite';

const one = (q: McqQuestion, i: number) => rs(q)[i] ?? NaN;
/** Slope and level of the line through the months of lowest and highest output. */
const line = (q: McqQuestion) => {
  const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [n(r[1]), n(r[2])] as const);
  const lo = rows.reduce((a, b) => (b[0] < a[0] ? b : a));
  const hi = rows.reduce((a, b) => (b[0] > a[0] ? b : a));
  const slope = (hi[1] - lo[1]) / (hi[0] - lo[0]);
  // The split must hold at both ends.
  expect(hi[1] - slope * hi[0]).toBeCloseTo(lo[1] - slope * lo[0], 6);
  return { slope, level: hi[1] - slope * hi[0] };
};

describe('C03 classification of costs: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C03.total-direct-cost': (q) =>
        ['Timber used in the cabins', 'Lubricating oil for the machines', 'Wages of carpenters on the order', 'Salary of the factory supervisor', 'Design fee paid for this order only', 'Factory rent'].reduce(
          (s, l) => s + (/oil|supervisor|rent/.test(l) ? 0 : at(q, l)), 0),
      'C03.selling-or-distribution-total': (q) => {
        const want = /total selling/.test(q.prompt.text) ? /Advert|Commission|Showroom/ : /vans|godown|drivers/;
        const rows = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => want.test(r[0] ?? ''));
        expect(rows).toHaveLength(3);
        return rows.reduce((s, r) => s + n(r[1]), 0);
      },
      'C03.behaviour-from-a-table': (q) => {
        const t = q.prompt.tables?.[0];
        const x = (t?.head ?? []).slice(1).map((h) => n(h));
        const kinds: string[] = (t?.rows ?? []).map((r) => {
          const [a = 0, b = 0, c = 0] = r.slice(1).map((v) => n(v));
          const slope = (b - a) / ((x[1] ?? 0) - (x[0] ?? 0));
          expect(c).toBeCloseTo(a + slope * ((x[2] ?? 0) - (x[0] ?? 0)), 6);
          return slope === 0 ? 'fixed' : Math.abs(a - slope * (x[0] ?? 0)) < 1e-6 ? 'variable' : 'semi-variable';
        });
        const want = /is a (.+) cost\?/.exec(q.prompt.text)?.[1];
        expect(kinds.filter((k) => k === want)).toHaveLength(1);
        return t?.rows[kinds.indexOf(want as string)]?.[0] ?? '';
      },
      'C03.total-cost-at-an-output': (q) => one(q, 1) * cap(q, /in which it makes ([\d,]+)/) + one(q, 0),
      'C03.unit-cost-when-output-changes': (q) => {
        const [q1, q2] = [cap(q, /output of ([\d,]+)/), cap(q, /changes to ([\d,]+)/)];
        return (one(q, 0) + (one(q, 1) / q1) * q2) / q2;
      },
      'C03.unit-cost-from-unit-cost': (q) => {
        const [q1, q2] = [cap(q, /makes ([\d,]+)/), cap(q, /output is ([\d,]+)/)];
        const [u, f] = [one(q, 0), one(q, 1)];
        return ((u - f) * q2 + f * q1) / q2;
      },
      'C03.high-low-variable-rate': (q) => line(q).slope,
      'C03.high-low-fixed-part': (q) => line(q).level,
      'C03.high-low-estimate': (q) => line(q).level + line(q).slope * cap(q, /which ([\d,]+) units/),
      'C03.cost-of-abnormal-idle-time': (q) => {
        const paid = cap(q, /paid for ([\d,]+)/);
        return one(q, 0) * cap(q, /time was ([\d,]+)/) - one(q, 0) * paid * (cap(q, /of (\d+)% of/) / 100);
      },
      'C03.relevant-cost-of-a-job': (q) => {
        const all = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + n(r[1]), 0);
        return all - at(q, 'Price paid for the material last year') - at(q, 'Share of the factory rent');
      },
      'C03.opportunity-cost-of-a-choice': (q) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])).sort((a, b) => b - a)[0] ?? NaN,
    },
  });

  it('joint, product and period costs are named as in the lesson', () => {
    const truths: [RegExp, boolean][] = [
      [/^A joint cost .*products together/, true],
      [/^A joint cost .*one product alone/, false],
      [/^A period cost, .*charged to the profit/, true],
      [/^A period cost, .*unsold stock/, false],
      [/is a product cost\.$/, true],
      [/^Material used .* is a period cost\.$/, false],
    ];
    const met = new Set<number>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C03.statements-direct-and-function', seed);
      const right = answerOf(q).replace(' only', '').split(/, | and /);
      for (const [, roman, text = ''] of q.prompt.text.matchAll(/\n(I{1,3})\. (.+)/g)) {
        const i = truths.findIndex(([re]) => re.test(text));
        if (i < 0) continue;
        met.add(i);
        expect(right.includes(roman ?? ''), `seed ${seed}: ${text}`).toBe(truths[i]?.[1]);
      }
      const b = build<McqQuestion>(templates, 'C03.basis-of-classification', seed);
      if (/joint cost/.test(b.prompt.text)) expect(answerOf(b)).toBe('Nature of production process');
    }
    expect(met.size).toBe(truths.length);
  });

  it('every function and traceability item agrees with a plain rule', () => {
    const functions: [RegExp, RegExp][] = [
      [/machines in the workshop|foreman|Tubes|Repairs/, /^Production/],
      [/head office|Audit|accounts/, /^Administration/],
      [/Commission|Advert|showroom|samples/, /^Selling/],
      [/vans|godown|crates/, /^Distribution/],
      [/substitute|Trial runs/, /^Research/],
    ];
    const traces: [RegExp, RegExp][] = [
      [/thread|supervisor|Rent/, /^Indirect/],
      [/cloth|Tyres|jars/, /^Direct material/],
      [/Wages|Pay of/, /^Direct employee/],
      [/Hire|Royalty|Fee/, /^Direct expenses/],
    ];
    for (let seed = 1; seed <= 200; seed++) {
      const f = build<McqQuestion>(templates, 'C03.function-of-cost', seed);
      expect(answerOf(f), f.prompt.text).toMatch(functions.find(([re]) => re.test(f.prompt.text))?.[1] as RegExp);
      const t = build<McqQuestion>(templates, 'C03.direct-or-indirect', seed);
      expect(answerOf(t), t.prompt.text).toMatch(traces.find(([re]) => re.test(t.prompt.text))?.[1] as RegExp);
    }
  });
});

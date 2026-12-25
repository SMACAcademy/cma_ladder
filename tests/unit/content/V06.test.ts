import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V06';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, inr, r1, rows } from './V04.kit';

type Q = McqQuestion;
const cell = (q: Q, start: string, col = 1) => n(rows(q).find((r) => r[0]!.startsWith(start))![col]);
/** Annuity factors printed in the notes, each checked against its rate and years by adding up the years. */
function annuities(q: Q): number[] {
  const t = q.conventions.join(' ');
  const years = Number(/factors? for (\d+) years/.exec(t)![1]);
  const pairs = [...t.matchAll(/(\d\.\d{3}) at (?:the social rate of |the firm’s cost of capital of |the firm’s )(\d+)%/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
  for (const [f, k] of pairs) expect(add(Array.from({ length: years }, (_, i) => (100 / (100 + k)) ** (i + 1)))).toBeCloseTo(f, 3);
  return pairs.map(([f]) => f);
}
const verdict = (x: number) => `${x > 0 ? 'Carry it out' : 'Leave it'}, as the social NPV is ${inr(x)}`;

describe('V06 social cost benefit analysis: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V06.import-at-its-border-price': (q) => {
        const [cif, inland] = [cap(q, /port is ₹ (\d+) lakh/), cap(q, /another ₹ (\d+) lakh/)];
        const paid = cif * (1 + pc(q)[0]! / 100) + inland;
        return r1(paid - (cif * pc(q)[0]!) / 100);
      },
      'V06.foreign-exchange-at-a-premium': (q) => {
        const [x, m, h] = rows(q).map((r) => n(r[1])) as [number, number, number];
        const p = 1 + pc(q)[0]! / 100;
        return r1(x * p - m * p - h);
      },
      'V06.wage-bill-at-shadow-wages': (q) => r1(cap(q, /wages of ₹ (\d+)/) + cap(q, /and ₹ (\d+) lakh to unskilled/) * (pc(q)[0]! / 100)),
      'V06.shadow-wage-from-its-sources': (q) => {
        // A hundred workers, one by one.
        const people = rows(q).flatMap((r) => Array.from({ length: n(r[1]!.replace('%', '')) }, () => (r[2] === 'nil' ? 0 : n(r[2]))));
        expect(people).toHaveLength(100);
        return r1(add(people) / 100 + cap(q, /society ₹ (\d+) a day/));
      },
      'V06.social-rate-of-discount': (q) => {
        const [p, g] = pc(q) as [number, number];
        return r1(p + Number(/of consumption is (\d(?:\.\d)?)\. Firms/.exec(q.prompt.text)![1]) * g);
      },
      'V06.gain-with-income-weights': (q) => r1(add(rows(q).map((r) => n(r[2]) * (cap(q, /₹ ([\d,]+) ÷ income/) / n(r[1]))))),
      'V06.worth-of-a-rupee-saved': (q) => {
        const [r, a, k] = pc(q).map((x) => x / 100) as [number, number, number];
        let [capital, value] = [1, 0];
        for (let t = 1; t <= 3000; t++) { value += (capital * r * (1 - a)) / (1 + k) ** t; capital *= 1 + a * r; }
        return value;
      },
      'V06.value-after-the-unido-stages': (q) => {
        const [s, poor, rich, out] = rows(q).map((r) => [n(r[1]), Number(/\d+\.\d+/.exec(r[2]!)![0])] as const) as [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
        return r1(cap(q, /value of ₹ (\d+) lakh/) + s[0] * s[1] - s[0] + poor[0] * poor[1] - poor[0] + rich[0] * rich[1] - rich[0] + out[0] * out[1] - out[0]);
      },
      'V06.home-good-at-border-prices': (q) => r1(add(rows(q).filter((r) => r[0] !== 'Taxes').map((r) => n(r[1]) * Number(r[2])))),
      'V06.from-private-to-social-profit': (q) => {
        const beforeState = cap(q, /surplus is ₹ ([\d,]+)/) + cell(q, 'Income tax') + cell(q, 'Electricity duty') - cell(q, 'Subsidy');
        return beforeState - cap(q, /other people ₹ ([\d,]+)/);
      },
      'V06.smallest-yearly-support': (q) => {
        const g = n(answerOf(q));
        const f = Number(/(\d\.\d{3})/.exec(q.conventions.join(' '))![1]);
        const [k, tax] = [pc(q)[0]!, pc(q)[1]!];
        const years = cap(q, /for (\d+) years/);
        expect(add(Array.from({ length: years }, (_, i) => (100 / (100 + k)) ** (i + 1)))).toBeCloseTo(f, 3);
        const npv = (grant: number) => (cap(q, /after tax is ₹ ([\d,]+)/) + grant * (1 - tax / 100)) * f - cap(q, /outlay is ₹ ([\d,]+)/);
        expect(npv(g - 1) < 0 && npv(g + 1) > 0).toBe(true);
        return g;
      },
      'V06.social-npv-of-a-project': (q) => {
        const [, fs] = annuities(q) as [number, number];
        const flow = cell(q, 'Sales') - cell(q, 'Materials') - cell(q, 'Wages') * (cap(q, /shadow wage is (\d+)%/) / 100) - cap(q, /valued at ₹ ([\d,]+)/);
        return verdict(Math.round(flow * fs - (cap(q, /outlay is ₹ ([\d,]+)/) - cap(q, /of which ₹ ([\d,]+)/))));
      },
      'V06.harm-that-a-project-can-bear': (q) => {
        const g = n(answerOf(q));
        const [fs] = annuities(q) as [number];
        const homes = cap(q, /([\d,]+) families/);
        const npv = (harm: number) => (cap(q, /benefit of ₹ ([\d,]+)/) - harm * homes) * fs - cap(q, /society ₹ ([\d,]+) now/);
        expect(npv(g - 1) > 0 && npv(g + 1) < 0).toBe(true);
        return g;
      },
      'V06.gain-from-a-better-road': (q) => {
        const [old, all] = [cap(q, /Today ([\d,]+) trips/), cap(q, /rise to ([\d,]+)\./)];
        const [before, after] = [cap(q, /trip costs ₹ (\d+)/), cap(q, /will cost ₹ (\d+), and/)];
        // Area under a straight line of demand between the two costs.
        let area = 0;
        for (let c = after + 0.5; c < before; c++) area += all - ((all - old) * (c - after)) / (before - after);
        return Math.round(area) - cap(q, /Upkeep will cost ₹ ([\d,]+)/);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the place of the right figure among the four gives nothing away', () => {
    for (const t of templates) {
      const first = build<Q>(templates, t.id, 1);
      if (first.kind !== 'mcq' || !first.options.every((o) => /^(₹ )?[\d.,]+( lakh|%)?$/.test(o.text))) continue;
      const places = [0, 0, 0, 0];
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<Q>(templates, t.id, seed);
        const right = n(answerOf(q));
        places[q.options.filter((o) => n(o.text) < right).length]! += 1;
        for (const o of q.options) if (o.id !== q.answer) expect(Math.abs(n(o.text) - right), `${t.id} ${seed}`).toBeGreaterThan(0.003 * right);
      }
      expect.soft(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
    }
  });

  it('both verdicts occur, and merit as well as demerit goods', () => {
    const all = (id: string) => Array.from({ length: 80 }, (_, i) => build<Q>(templates, id, i + 1));
    expect(new Set(all('V06.social-npv-of-a-project').map((q) => answerOf(q).slice(0, 5))).size).toBe(2);
    expect(new Set(all('V06.value-after-the-unido-stages').map((q) => /demerit/.test(q.explanation))).size).toBe(2);
  });
});

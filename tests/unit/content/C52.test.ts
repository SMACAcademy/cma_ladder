import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C52.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C52';
import { answerOf, at, build, cap, cellOf, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** A cell with its sign. */
const money = (q: McqQuestion, label: string, col: number) => (cellOf(q, label, col)?.startsWith('−') ? -1 : 1) * at(q, label, col);
const LEVELS = ['Strong demand', 'Fair demand', 'Weak demand'];
const ps = (q: McqQuestion) => [...q.prompt.text.matchAll(/0\.\d+/g)].map((m) => Number(m[0]));
/** Expected value of the three levels of demand, in paise-free steps: work in hundredths. */
const demand = (q: McqQuestion) => LEVELS.reduce((a, l) => a + (Math.round(at(q, l) * 100) * money(q, l, 2)) / 100, 0);
const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const WORDS = ['one', 'two', 'three', 'four'];
const word = (q: McqQuestion, re: RegExp) => WORDS.indexOf(re.exec(q.prompt.text)?.[1] ?? '') + 1;

/** The six ends of a tree with sales and unit cost: probability and profit. */
function six(q: McqQuestion) {
  const [price = NaN, fixed = NaN] = rs(q);
  return rows(q, 0).flatMap((s) => rows(q, 1).map((c) => ({ p: Number(s[1]) * Number(c[1]), x: price * n(s[0]) - n(c[0]) * n(s[0]) - fixed })));
}
function survey(q: McqQuestion) {
  const [win = NaN, lose = NaN] = rs(q).slice(-2);
  const line = (l: string) => ({ q: at(q, l), p: at(q, l, 2) });
  return { win, lose, lines: [line('Favourable'), line('Unfavourable')] };
}

describe('C52 decision trees: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C52.how-many-ends-has-the-tree': (q) => {
        // Count one by one.
        let ends = 1;
        for (let i = 0; i < word(q, /there are (\w+) possible/); i++) for (let j = 0; j < word(q, /each of them (\w+) possible/); j++) ends++;
        return ends + word(q, /matters, with (\w+) possible/);
      },
      'C52.expected-profit-of-a-branch': (q) => demand(q) - rs(q)[0]!,
      'C52.payoff-missing-at-a-circle': (q) => {
        const x = n(answerOf(q));
        const ev = LEVELS.reduce((a, l) => a + at(q, l) * (cellOf(q, l, 2) === '?' ? x : money(q, l, 2)), 0);
        expect(ev).toBeCloseTo(rs(q)[0]!, 4);
        return x;
      },
      'C52.value-of-a-square-with-costs': (q) => rows(q).map((r) => n(r[1]) + Number(r[2]) * rs(q)[0]!).sort((a, b) => a - b)[0]!,
      'C52.probability-of-one-path': (q) => {
        const [p, r1, r2] = ps(q) as [number, number, number];
        const all = { 'high and a rival enters': p * r1, 'high and no rival enters': p - p * r1, 'low and a rival enters': r2 - p * r2, 'low and no rival enters': 1 - p - (1 - p) * r2 };
        expect(Object.values(all).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
        return 100 * all[/on which demand is ([a-z ]+)\?$/.exec(q.prompt.text)![1] as keyof typeof all];
      },
      'C52.expected-profit-over-two-circles': (q) => {
        expect(six(q).reduce((a, e) => a + e.p, 0)).toBeCloseTo(1, 12);
        return six(q).reduce((a, e) => a + e.p * e.x, 0);
      },
      'C52.chance-of-a-loss-over-two-circles': (q) => 100 - 100 * six(q).filter((e) => e.x > 0).reduce((a, e) => a + e.p, 0),
      'C52.probability-at-which-the-choice-turns': (q) => {
        const [a, b] = rows(q).map((r) => [money(q, r[0]!, 1), money(q, r[0]!, 2)]) as [number[], number[]];
        const p = n(answerOf(q)) / 100;
        expect(p * a[0]! + (1 - p) * a[1]!).toBeCloseTo(p * b[0]! + (1 - p) * b[1]!, 4);
        return 100 * p;
      },
      'C52.how-low-may-a-payoff-fall': (q) => {
        const x = n(answerOf(q));
        const [cost, safe] = rs(q) as [number, number];
        expect(demand(q) - cost).toBeGreaterThan(safe);
        expect(demand(q) - at(q, LEVELS[0]!) * (at(q, LEVELS[0]!, 2) - x) - cost).toBeCloseTo(safe, 4);
        return x;
      },
      'C52.value-at-the-later-square': (q) => {
        const p = ps(q)[0]!;
        const [grow, stay] = rows(q).map((r) => n(r[2]) + p * (n(r[1]) - n(r[2]))) as [number, number];
        return Math.max(grow - rs(q)[0]!, stay);
      },
      'C52.expected-value-of-testing-first': (q) => {
        const [test, loss, sale] = rs(q) as [number, number, number];
        const g = ps(q)[0]!;
        return g * Math.max(demand(q), sale) + (1 - g) * Math.max(-loss, sale) - test;
      },
      'C52.what-the-right-to-stop-is-worth': (q) => {
        const p = ps(q)[0]!;
        const [gain, loss, sale] = rs(q) as [number, number, number];
        return p * gain + (1 - p) * sale - (p * gain - (1 - p) * loss);
      },
      'C52.most-to-pay-for-a-survey': (q) => {
        const p = ps(q)[0]!;
        const [gain, loss] = rs(q) as [number, number];
        return p * gain - Math.max(0, p * gain - (1 - p) * loss);
      },
      'C52.survey-against-a-perfect-forecast': (q) => {
        const { win, lose, lines } = survey({ ...q, prompt: { ...q.prompt, text: q.prompt.text } });
        // The two differ by the failures that the survey lets through and the successes that it misses.
        const [f, u] = lines as [{ q: number; p: number }, { q: number; p: number }];
        return f.q * (1 - f.p) * lose + u.q * u.p * win;
      },
      'C52.chance-that-the-best-plan-loses': (q) => {
        const g = ps(q)[0]!;
        const test = rs(q)[0]!;
        return 100 * (1 - g + LEVELS.filter((l) => money(q, l, 2) - test < 0).reduce((a, l) => a + g * at(q, l), 0));
      },
      'C52.tree-with-money-of-later-years': (q) => {
        const [p, g] = ps(q) as [number, number];
        const [f1, f2] = [...q.conventions[0]!.matchAll(/₹ (0\.\d+)/g)].map((m) => Number(m[1])) as [number, number];
        const good = f1 * at(q, 'Year 1, if good') + f2 * (at(q, 'Year 2, fair after a good year 1') + g * (at(q, 'Year 2, strong after a good year 1') - at(q, 'Year 2, fair after a good year 1')));
        const poor = f1 * at(q, 'Year 1, if poor') + f2 * at(q, 'Year 2, after a poor year 1');
        return poor + p * (good - poor) - rs(q)[0]!;
      },
      'C52.plan-that-the-tree-advises': (q) => {
        const [sale, fee] = [cap(q, /at once for ₹ ([\d,]+)/), cap(q, /first pay ₹ ([\d,]+)/)];
        const { win, lose, lines } = survey(q);
        const ev = (p: number) => p * win - (1 - p) * lose;
        const prior = lines.reduce((a, l) => a + l.q * l.p, 0);
        expect(prior).toBeCloseTo(ps(q).at(-1)!, 9);
        const plans: [string, number][] = [
          ['Launch at once, without a survey', ev(prior)],
          ['Survey, and launch only if it is favourable', lines[0]!.q * ev(lines[0]!.p) + lines[1]!.q * sale - fee],
          ['Survey, and launch whatever it says', ev(prior) - fee],
          ['Sell the idea now, without a survey', sale],
        ];
        expect(ev(lines[1]!.p)).toBeLessThan(sale);
        const [top, next] = plans.sort((a, b) => b[1] - a[1]);
        expect(top![1] - next![1]).toBeGreaterThan(20_000);
        return top![0];
      },
    },
  });
  intermediateChecks(templates, pack);

  it('no option is a probability of 100% or more, and every tree table adds up to 1', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq'))
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        for (const o of q.options) if (/^[\d.]+%$/.test(o.text)) expect(n(o.text), q.id).toBeLessThan(100);
        if (q.prompt.tables?.[0]?.head[1] === 'Probability') expect(rows(q).reduce((a, r) => a + Number(r[1]), 0), q.id).toBeCloseTo(1, 9);
      }
  });

  it('at the later square, both growing and staying are often the better branch', () => {
    let stay = 0;
    for (let seed = 1; seed <= 200; seed++) if (/^“Stay/.test(build<McqQuestion>(templates, 'C52.value-at-the-later-square', seed).explanation)) stay++;
    expect(stay).toBeGreaterThan(50);
    expect(stay).toBeLessThan(150);
  });

  it('uses the same name for the value of a perfect forecast as the topic before it', () => {
    expect(build<McqQuestion>(templates, 'C52.survey-against-a-perfect-forecast', 1).explanation).toContain('expected value of perfect information (EVPI)');
    expect(JSON.stringify(pack.lesson)).toContain('**expected value of perfect information** (EVPI)');
  });

  it('each kind of plan is the best one now and then, and both kinds of survey case come up', () => {
    const seen = new Map<string, number>();
    let dropped = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const a = answerOf(build<McqQuestion>(templates, 'C52.plan-that-the-tree-advises', seed));
      seen.set(a, (seen.get(a) ?? 0) + 1);
      if (/Drop the idea: nil/.test(JSON.stringify(build<McqQuestion>(templates, 'C52.most-to-pay-for-a-survey', seed).working))) dropped++;
    }
    expect(seen.size).toBe(3);
    for (const c of seen.values()) expect(c).toBeGreaterThan(30);
    expect(dropped).toBeGreaterThan(30);
    expect(dropped).toBeLessThan(170);
  });
});

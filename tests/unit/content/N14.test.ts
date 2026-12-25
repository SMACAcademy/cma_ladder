import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N14';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s]/g, '').replace('−', '-'));
/** The figure that stands where the pattern has its group. */
const get = (q: McqQuestion, re: RegExp) => num(re.exec(q.prompt.text)![1]!);
/** Coefficient of a term of a printed function, with its sign: 'x²' in '150x − 2x²' gives −2. A missing term gives nil. */
const coef = (q: McqQuestion, name: string, term: string): number => {
  const body = new RegExp(`\\*\\*${name} = ([^*]+)\\*\\*`).exec(q.prompt.text)![1]!.trim();
  for (const part of body.replace(/ − /g, '|−').replace(/ \+ /g, '|').split('|')) {
    const m = /^(−?)([\d,.]*)(.*)$/.exec(part)!;
    if (m[3] === term) return (m[1] ? -1 : 1) * (m[2] ? num(m[2]) : 1);
  }
  return 0;
};
const money = (n: number) => `₹ ${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const plain = (n: number) => n.toLocaleString('en-IN');
/** p = A − Bx, C = F + cx + dx² */
const line = (q: McqQuestion) => ({ A: coef(q, 'p', ''), B: -coef(q, 'p', 'x'), F: coef(q, 'C', ''), c: coef(q, 'C', 'x'), d: coef(q, 'C', 'x²') });

describe('N14 maxima and minima for a firm: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    // Closed formulas here; the templates themselves search for each best point.
    figures: {
      'N14.cost-of-about-one-more': (q) => money(coef(q, 'C', 'x') + coef(q, 'C', '√x') / (2 * Math.sqrt(get(q, /firm makes ([\d,]+)/)))),
      'N14.top-or-bottom': (q) => {
        const [a, b] = [get(q, /outputs, (\d+)/), get(q, /outputs, \d+ and (\d+)/)];
        const rising = coef(q, 'S', 'x') > 0;
        return `${q.prompt.text.includes('**high point**') === rising ? a : b} units`;
      },
      'N14.best-output-with-a-curved-cost': (q) => {
        const cube = coef(q, 'C', 'x³') || 1 / 3;
        const [k3, k2, k1] = [-3 * cube, 2 * (coef(q, 'p', 'x') - coef(q, 'C', 'x²')), coef(q, 'p', '') - coef(q, 'C', 'x')];
        return plain(Math.round((-k2 - Math.sqrt(k2 * k2 - 4 * k3 * k1)) / (2 * k3)));
      },
      'N14.best-spending-on-advertising': (q) => money(1000 * ((rs(q)[1]! * coef(q, 'S', '√y')) / 2000) ** 2),
      'N14.price-from-an-average-cost-function': (q) => {
        const [A, B, c, d] = [coef(q, 'p', ''), -coef(q, 'p', 'x'), coef(q, 'A', ''), coef(q, 'A', 'x')];
        return money(A - (B * (A - c)) / (2 * (B + d)));
      },
      'N14.fixed-cost-behind-the-best-output': (q) => money((-coef(q, 'p', 'x') + get(q, /cx \+ (\d+)x²/)) * get(q, /known to make (\d+)/) ** 2 - rs(q)[0]!),
      'N14.group-with-a-falling-fare': (q) => { const [f, r] = rs(q); return plain((f! / r! + get(q, /For (\d+) /)) / 2); },
      'N14.highest-sales-value-on-a-curve': (q) => money((2 * coef(q, 'p', '')) / 3),
      'N14.price-from-elasticity-and-cost': (q) => { const e = get(q, /demand is ([\d.]+) at/); return money((rs(q)[0]! * e) / (e - 1)); },
      'N14.cheapest-speed': (q) => plain(Math.round(Math.sqrt(rs(q)[0]! / coef(q, 'f', 'v²')))),
      'N14.order-size-with-carriage': (q) => { const [o, , h] = rs(q); return plain(Math.round(Math.sqrt((2 * get(q, /uses ([\d,]+)/) * o!) / h!))); },
      'N14.profit-missed-at-the-lowest-average-cost': (q) => {
        const { A, B, F, c, d } = line(q);
        return money(Math.round((B + d) * ((A - c) / (2 * (B + d)) - Math.sqrt(F / d)) ** 2));
      },
      'N14.cost-of-a-wrong-order-size': (q) => {
        const [o, h, wrong] = rs(q);
        const D = get(q, /uses ([\d,]+)/);
        const now = Math.sqrt((2 * D * wrong!) / h!);
        return money(Math.round((D * o!) / now + (h! * now) / 2 - Math.sqrt(2 * D * o! * h!)));
      },
      'N14.price-rise-after-a-duty': (q) => { const { B, d } = line(q); return money((rs(q)[0]! * B) / (2 * (B + d))); },
      'N14.duty-that-brings-most': (q) => { const { A, c } = line(q); return money((A - c) / 2); },
      'N14.price-with-a-commission-on-sales': (q) => {
        const [top, k] = [coef(q, 'x', ''), -coef(q, 'x', 'p')];
        return money((top / k + rs(q)[0]! / (1 - get(q, /keeps (\d+)%/) / 100)) / 2);
      },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string, n = 300) => Array.from({ length: n }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('more or less: both directions are asked, and the wrong options do not all point one way', () => {
    const qs = many('N14.make-more-or-less');
    const more = qs.filter((q) => answerOf(q).startsWith('More')).length / qs.length;
    expect(more).toBeGreaterThan(0.25);
    expect(more).toBeLessThan(0.75);
  });

  it('small plant: the top, the limit and standing still are all right at times', () => {
    const kinds = { top: 0, limit: 0, none: 0 };
    for (const q of many('N14.best-output-with-a-small-plant')) {
      const cap = get(q, /at most (\d+)/);
      const a = answerOf(q);
      if (a === 'Make nothing') kinds.none += 1;
      else if (num(/Make (\d+)/.exec(a)![1]!) === cap) kinds.limit += 1;
      else kinds.top += 1;
    }
    for (const [k, n] of Object.entries(kinds)) expect(n, k).toBeGreaterThan(40);
  });

  it('depots: the next whole number up and the one down both win, also against the nearer one', () => {
    let [up, down, far] = [0, 0, 0];
    for (const q of many('N14.whole-number-of-depots')) {
      const root = Math.sqrt(get(q, /K = ([\d,]+)\/n/) / get(q, /costs ₹ ([\d,]+) thousand/));
      const n = num(/^(\d+)/.exec(answerOf(q))![1]!);
      expect([Math.floor(root), Math.ceil(root)]).toContain(n);
      if (n > root) up += 1; else down += 1;
      if (Math.round(root) !== n) far += 1;
    }
    expect(Math.min(up, down)).toBeGreaterThan(60);
    expect(far).toBeGreaterThan(20);
  });

  it('prices stay believable for the goods that are named, and no unit costs less than nothing', () => {
    for (const id of ['N14.price-from-an-average-cost-function', 'N14.fixed-cost-behind-the-best-output', 'N14.profit-missed-at-the-lowest-average-cost', 'N14.price-rise-after-a-duty']) {
      for (const q of many(id)) {
        const [A, B] = [coef(q, 'p', ''), -coef(q, 'p', 'x')];
        const x = id.includes('fixed-cost') ? get(q, /known to make (\d+)/) : id.includes('average-cost-function') ? (A - num(answerOf(q))) / B : (A - coef(q, 'C', 'x')) / (2 * (B + coef(q, 'C', 'x²')));
        expect(A - B * x, id).toBeLessThanOrEqual(1210);
        expect(A - B * x, id).toBeGreaterThan(60);
      }
    }
    for (const id of ['N14.price-from-elasticity-and-cost', 'N14.highest-sales-value-on-a-curve']) for (const q of many(id)) expect(num(answerOf(q)), id).toBeLessThanOrEqual(1200);
    for (const q of many('N14.slope-of-a-business-function', 600)) {
      if (!q.prompt.text.includes('**C = ')) continue;
      const [a, c] = [-coef(q, 'C', 'x²'), coef(q, 'C', 'x')];
      expect(c - a * a, q.prompt.text).toBeGreaterThan(0);
    }
  });

  it('duty on each unit: the firm still covers its fixed cost with the duty, so it has a reason to go on', () => {
    for (const q of many('N14.price-rise-after-a-duty')) {
      const { A, B, F, c, d } = line(q);
      const x = (A - c - rs(q)[0]!) / (2 * (B + d));
      expect((B + d) * x * x).toBeGreaterThanOrEqual(F);
    }
  });

  it('wrong lot: the two percentages of the remark are true for each case', () => {
    for (const q of many('N14.cost-of-a-wrong-order-size')) {
      const [o, h, wrong] = rs(q) as [number, number, number];
      const least = Math.sqrt(2 * get(q, /uses ([\d,]+)/) * o * h);
      const [, slip, way, above] = /was put ([\d.]+)% too (high|low), .+ about ([\d.]+)% above/.exec(q.explanation)!;
      expect(Number(slip)).toBeCloseTo((100 * Math.abs(wrong - o)) / o, 6);
      expect(way).toBe(wrong > o ? 'high' : 'low');
      expect(Math.abs(Number(above) - (100 * num(answerOf(q))) / least)).toBeLessThan(0.06);
      expect(Number(above)).toBeLessThan(Number(slip));
    }
  });

  it('top or bottom: the smaller and the larger output are both right at times', () => {
    const first = many('N14.top-or-bottom').filter((q) => num(/^(\d+)/.exec(answerOf(q))![1]!) === get(q, /outputs, (\d+)/)).length;
    expect(first).toBeGreaterThan(90);
    expect(first).toBeLessThan(210);
  });
});

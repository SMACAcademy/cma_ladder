import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N15.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N15';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s]/g, '').replace('−', '-'));
const get = (q: McqQuestion, re: RegExp) => num(re.exec(q.prompt.text)![1]!);
/** Coefficient of a term of a printed function, with its sign. */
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
/** The two equations ax + by = c and dx + ey = f. */
const solve = (a: number, b: number, c: number, d: number, e: number, f: number) => ({ x: (c * e - b * f) / (a * e - b * d), y: (a * f - c * d) / (a * e - b * d) });
/** Contribution of two goods from the printed demand functions and unit costs, as −ax² − exy − by² + gx + hy. */
const demand = (q: McqQuestion) => {
  const [c, d] = rs(q) as [number, number];
  return { g: coef(q, 'p', '') - c, h: coef(q, 'q', '') - d, a: -coef(q, 'p', 'x'), b: -coef(q, 'q', 'y'), e: -coef(q, 'p', 'y') - coef(q, 'q', 'x') };
};
const quad = (q: McqQuestion) => ({ g: coef(q, 'P', 'x'), h: coef(q, 'P', 'y'), a: -coef(q, 'P', 'x²'), b: -coef(q, 'P', 'y²'), e: -coef(q, 'P', 'xy') });
const top = ({ g, h, a, b, e }: ReturnType<typeof quad>) => solve(2 * a, e, g, e, 2 * b, h);
const hours = (q: McqQuestion) => ({ hx: get(q, /takes (\d+) hour/), hy: get(q, /hours? in .+?, a .+? (\d+)\./), m: get(q, /(\d+) hours a week/) });

describe('N15 optimising within a limit: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    // Formulas from the calculus here; the templates themselves try whole numbers or search.
    figures: {
      'N15.one-more-of-one-good': (q) => {
        const f = quad(q);
        const [x, y] = [get(q, /now makes (\d+)/), get(q, /now makes \d+ .+? and (\d+)/)];
        const first = /now makes \d+ (.+?) and/.exec(q.prompt.text)![1] === `${/more \*\*(.+?)\*\*/.exec(q.prompt.text)![1]}s`;
        return money(first ? f.g - 2 * f.a * x - f.e * y : f.h - 2 * f.b * y - f.e * x);
      },
      'N15.profit-of-two-linked-goods': (q) => { const f = demand(q); const p = top(f); return money(Math.round((f.g * p.x + f.h * p.y) / 2 - get(q, /Fixed costs are ₹ ([\d,]+)/))); },
      'N15.share-of-the-first-plant': (q) => plain(Math.round(solve(2 * coef(q, 'C', 'x²'), -2 * coef(q, 'K', 'y²'), coef(q, 'K', 'y') - coef(q, 'C', 'x'), 1, 1, get(q, /must make (\d+)/)).x)),
      'N15.price-with-two-plants': (q) => {
        const [A, B, c, d, k, l] = [coef(q, 'p', ''), -coef(q, 'p', 's'), coef(q, 'C', 'x'), coef(q, 'C', 'x²'), coef(q, 'K', 'y'), coef(q, 'K', 'y²')];
        const { x, y } = solve(2 * (B + d), 2 * B, A - c, 2 * B, 2 * (B + l), A - k);
        return money(Math.round(A - B * (x + y)));
      },
      'N15.budget-for-two-media': (q) => { const [u, v] = [coef(q, 'E', '√x'), coef(q, 'E', '√y')]; return money(Math.round((get(q, /budget of ₹ (\d+)/) * 1000 * u * u) / (u * u + v * v))); },
      'N15.most-output-for-the-money': (q) => { const [w, r, m] = rs(q) as [number, number, number]; return plain(Math.round((coef(q, 'Q', '√(xy)') * m) / 2 / Math.sqrt(w * r))); },
      'N15.saving-from-a-better-mix': (q) => {
        const [w, r] = rs(q) as [number, number];
        const [x, y] = [get(q, /It uses (\d+)/), get(q, /machine hours? and (\d+)/)];
        return money(Math.round((Math.sqrt(w * x) - Math.sqrt(r * y)) ** 2));
      },
      'N15.profit-after-a-small-change': (q) => { const [P, l] = rs(q) as [number, number]; return money(P + (q.prompt.text.includes('hours more') ? 1 : -1) * l * get(q, /be (\d+) hours/)); },
      'N15.worth-of-one-more-hour': (q) => {
        const f = quad(q);
        const { hx, hy, m } = hours(q);
        // x and y as straight lines in λ, put into the limit.
        const [free, step] = [top(f), solve(2 * f.a, f.e, hx, f.e, 2 * f.b, hy)];
        return money(Math.round(((hx * free.x + hy * free.y - m) / (hx * step.x + hy * step.y)) * 1e6) / 1e6);
      },
      'N15.how-far-the-multiplier-overstates': (q) => money(-coef(q, 'Z', 'h²') * get(q, /For (\d+) further/) ** 2),
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string, n = 300) => Array.from({ length: n }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('linked goods: the best plan solves both equations, and goods press on and help each other', () => {
    let help = 0;
    const qs = many('N15.best-plan-for-linked-goods');
    for (const q of qs) {
      const f = demand(q);
      const p = top(f);
      const [x, y] = [...answerOf(q).matchAll(/\d+/g)].map((m) => Number(m[0]));
      expect(x).toBeCloseTo(p.x, 6);
      expect(y).toBeCloseTo(p.y, 6);
      expect(4 * f.a * f.b - f.e * f.e).toBeGreaterThan(0);
      if (f.e < 0) { help += 1; expect(q.explanation).toContain('has more of both'); } else expect(q.explanation).toContain('has fewer of both');
    }
    expect(help).toBeGreaterThan(60);
    expect(help).toBeLessThan(240);
  });

  it('limit: it binds in some cases and not in others, and the answer keeps it', () => {
    let binds = 0;
    const qs = many('N15.best-plan-under-a-limit');
    for (const q of qs) {
      const { hx, hy, m } = hours(q);
      const free = top(quad(q));
      const [x, y] = [...answerOf(q).matchAll(/\d+/g)].map((v) => Number(v[0])) as [number, number];
      const need = hx * free.x + hy * free.y;
      expect(hx * x + hy * y).toBeLessThanOrEqual(m);
      if (need > m + 1e-6) { binds += 1; expect(hx * x + hy * y).toBe(m); } else expect([x, y]).toEqual([Math.round(free.x), Math.round(free.y)]);
    }
    expect(binds).toBeGreaterThan(100);
    expect(binds).toBeLessThan(260);
  });

  it('money that a reader would believe: wages, tonnes and what a rupee of advertising brings back', () => {
    for (const id of ['N15.most-output-for-the-money', 'N15.saving-from-a-better-mix']) for (const q of many(id)) {
      const [machine, hand] = rs(q) as [number, number];
      expect(Math.min(machine, hand), id).toBeGreaterThanOrEqual(60);
      expect(machine, id).toBeLessThanOrEqual(900);
      expect(hand, id).toBeLessThanOrEqual(360);
    }
    for (const q of many('N15.budget-for-two-media')) {
      const back = Math.sqrt((coef(q, 'E', '√x') ** 2 + coef(q, 'E', '√y') ** 2) / get(q, /budget of ₹ (\d+)/)) / 2;
      expect(back).toBeGreaterThanOrEqual(0.7);
      expect(back).toBeLessThanOrEqual(4);
    }
    for (const id of ['N15.share-of-the-first-plant', 'N15.price-with-two-plants']) for (const q of many(id)) {
      expect(q.prompt.text, id).toMatch(/gravel|washed sand|stone chips|crushed limestone|brick clay|garden compost/);
      expect(Math.min(coef(q, 'C', 'x'), coef(q, 'K', 'y')), id).toBeGreaterThanOrEqual(100);
    }
  });

  it('overstated gain: the gap of a single hour is printed to the paisa, and hours are “fewer”', () => {
    for (const q of many('N15.how-far-the-multiplier-overstates')) expect(num(/gap would be only ₹ ([\d.]+)\.$/.exec(q.explanation)![1]!)).toBe(-coef(q, 'Z', 'h²'));
    for (const q of many('N15.profit-after-a-small-change', 60)) expect(q.prompt.text).toMatch(/\d hours (more|fewer)\./);
  });

  it('kinds, moves and offers: every answer is right at times', () => {
    const answers = (id: string, read: (a: string) => string) => {
      const n = new Map<string, number>();
      for (const q of many(id)) n.set(read(answerOf(q)), (n.get(read(answerOf(q))) ?? 0) + 1);
      return n;
    };
    const kinds = answers('N15.kind-of-level-point', (a) => a);
    expect(kinds.size).toBe(4);
    for (const n of kinds.values()) expect(n).toBeGreaterThan(20);
    const moves = answers('N15.which-way-to-move-hours', (a) => (a.startsWith('No change') ? 'none' : 'move'));
    expect(moves.get('none')).toBeGreaterThan(50);
    expect(moves.get('move')).toBeGreaterThan(100);
    const offers = answers('N15.are-more-hours-worth-their-price', (a) => a.slice(0, 2));
    for (const k of ['Ye', 'No']) expect(offers.get(k)).toBeGreaterThan(60);
  });
});

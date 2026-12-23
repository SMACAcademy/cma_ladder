/**
 * Examiner probe for Q03. Every answer is recomputed from the printed question alone, with plain
 * arithmetic written here (nothing from the Q03 helpers), for seeds 1000 to 1300 of every template.
 * Each test also records the branch a seed took and fails if a branch never appears. The last tests
 * pin the examiner's corrections: exact slips, no figures taken
 * from well-known worked examples, and no hyphen standing in for a minus sign.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/Q/Q03';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);
const probed = new Set<string>();

function build(id: string, seed: number): McqQuestion {
  probed.add(`Q03.${id}`);
  const t = templates.find((x) => x.id === `Q03.${id}`);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as McqQuestion;
}

// ---------------------------------------------------------------- reading the printed question

/** Every signed number (fractions as one number) in a text. */
function nums(s: string): number[] {
  return [...s.matchAll(/([−-]?)(\d[\d,]*(?:\.\d+)?)(?:\/(\d+))?/g)].map((m) => {
    const v = Number((m[2] ?? '').replace(/,/g, '')) / (m[3] === undefined ? 1 : Number(m[3]));
    return m[1] === '' ? v : -v;
  });
}
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const wrongs = (q: McqQuestion) => q.options.filter((o) => o.id !== q.answer).map((o) => o.text);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const sameSet = (a: number[], b: number[]) => {
  const [p, r] = [[...a].sort((m, n) => m - n), [...b].sort((m, n) => m - n)];
  return p.length === r.length && p.every((v, i) => close(v, r[i] as number));
};

/** Terms of an expression such as '3x² − 8x + 4' or '2x − y + z', as a map from letter part to coefficient. */
function terms(expr: string): Record<string, number> {
  const out: Record<string, number> = {};
  const s = expr.replace(/\s+/g, '');
  for (const m of s.matchAll(/([+−-]?)(\d*)([xyzk]?[²³]?)/g)) {
    if (m[0] === '') continue;
    const size = m[2] === '' ? 1 : Number(m[2]);
    const name = m[3] ?? '';
    out[name] = (out[name] ?? 0) + (m[1] === '−' || m[1] === '-' ? -size : size);
  }
  return out;
}
/** [a, b, c] of 'ax² + bx + c = 0' printed anywhere in a text. */
function quad(text: string): [number, number, number] {
  const m = /(\d*x² [^=]*?)= 0/.exec(text);
  if (!m) throw new Error(`no quadratic in ${text}`);
  const t = terms(m[1] ?? '');
  return [t['x²'] ?? 0, t['x'] ?? 0, t[''] ?? 0];
}
const rootsOf = (a: number, b: number, c: number) => {
  const r = Math.sqrt(b * b - 4 * a * c);
  return [(-b - r) / (2 * a), (-b + r) / (2 * a)];
};
const tally = () => {
  const seen = new Set<string>();
  return { add: (s: string) => seen.add(s), has: (...want: string[]) => want.forEach((w) => expect(seen.has(w), w).toBe(true)) };
};

// ---------------------------------------------------------------- quadratics

describe('Q03 probe: quadratics', () => {
  it('factor-roots: answer holds both roots; a wrong option holds at most one', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('factor-roots', s);
      const [a, b, c] = quad(q.prompt.text);
      const roots = rootsOf(a, b, c);
      expect(sameSet(nums(answerText(q)), roots), `${s}`).toBe(true);
      for (const o of wrongs(q)) {
        const hit = nums(o).filter((v) => roots.some((r) => close(r, v))).length;
        expect(hit, `${s}`).toBeLessThan(2);
        if (hit === 1) t.add('one true root in a wrong option');
      }
    }
    t.has('one true root in a wrong option');
  });

  it('share-falls by trying every group size', () => {
    for (const s of SEEDS) {
      const q = build('share-falls', s);
      const [total = 0, fall = 0] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
      const k = Number(/If (\d+) more/.exec(q.prompt.text)?.[1]);
      const found: number[] = [];
      for (let v = 1; v < 500; v++) if (close(total / v - total / (v + k), fall)) found.push(v);
      expect(found, `${s}`).toEqual([nums(answerText(q))[0]]);
    }
  });

  it('plot-from-area-and-fence', () => {
    for (const s of SEEDS) {
      const q = build('plot-from-area-and-fence', s);
      const [area = 0, fence = 0] = nums(q.prompt.text);
      let longer = 0;
      for (let v = 1; v < 200; v++) if (v * (fence / 2 - v) === area && v > longer) longer = v;
      expect(nums(answerText(q))[0], `${s}`).toBe(longer);
    }
  });

  it('exponential-substitution by trying powers, including a root of 0', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('exponential-substitution', s);
      const m = /4\^x − (\d+) × 2\^x \+ (\d+) = 0/.exec(q.prompt.text);
      const [b = 0, c = 0] = (m ?? []).slice(1).map(Number);
      const found: number[] = [];
      for (let x = -6; x <= 12; x++) if (close(4 ** x - b * 2 ** x + c, 0)) found.push(x);
      if (found.includes(0)) t.add('root zero');
      expect(sameSet(nums(answerText(q)), found), `${s}`).toBe(true);
      expect(q.conventions.join(' ')).toMatch(/raised to the power/);
      for (const o of q.options) expect(o.text).not.toMatch(/−0/);
    }
    t.has('root zero');
  });

  it('x-plus-reciprocal: both signs of the second value', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('x-plus-reciprocal', s);
      const m = /(\d+)\(x \+ 1\/x\)² − (\d+)\(x \+ 1\/x\) ([+−]) (\d+) = 0/.exec(q.prompt.text);
      const [n = 0, b = 0] = [Number(m?.[1]), Number(m?.[2])];
      const c = Number(m?.[4]) * (m?.[3] === '−' ? -1 : 1);
      t.add(m?.[3] ?? '');
      const real = rootsOf(n, -b, c).flatMap((p) => (p * p >= 4 ? rootsOf(1, -p, 1) : []));
      expect(sameSet(nums(answerText(q)), real), `${s}`).toBe(true);
      for (const o of wrongs(q)) expect(sameSet(nums(o), real), `${s}`).toBe(false);
    }
    t.has('+', '−');
  });

  it('square-root-substitution by trying every value, k of 1 included', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('square-root-substitution', s);
      const m = /x − (\d*)√x = (\d+)/.exec(q.prompt.text);
      const k = m?.[1] === '' ? 1 : Number(m?.[1]);
      if (m?.[1] === '') t.add('k1');
      const c = Number(m?.[2]);
      const found: number[] = [];
      for (let x = 1; x < 2000; x++) if (close(x - k * Math.sqrt(x), c)) found.push(x);
      expect(found, `${s}`).toEqual([nums(answerText(q))[0]]);
    }
    t.has('k1');
  });

  it('discriminant-value, nature-of-roots (all four classes), equal-roots-constant', () => {
    const t = tally();
    for (const s of SEEDS) {
      const d = build('discriminant-value', s);
      const [a, b, c] = quad(d.prompt.text);
      expect(nums(answerText(d))[0], `${s}`).toBe(b * b - 4 * a * c);

      const n = build('nature-of-roots', s);
      const [p, r, u] = quad(n.prompt.text);
      const disc = r * r - 4 * p * u;
      const root = Math.sqrt(disc);
      const want = disc < 0 ? 'Imaginary' : disc === 0 ? 'Real and equal' : Number.isInteger(root) ? 'Real, rational and unequal' : 'Real, irrational and unequal';
      t.add(want);
      expect(answerText(n), `${s}`).toBe(want);
      expect(n.options.map((o) => o.text).join()).not.toMatch(/^Real and unequal$/m);

      const e = build('equal-roots-constant', s);
      const m = /(\d*)x² ([+−]) (\d+)x \+ k = 0/.exec(e.prompt.text);
      const [ea, eb] = [m?.[1] === '' ? 1 : Number(m?.[1]), Number(m?.[3])];
      expect(nums(answerText(e))[0], `${s}`).toBe((eb * eb) / (4 * ea));
    }
    t.has('Imaginary', 'Real and equal', 'Real, rational and unequal', 'Real, irrational and unequal');
  });

  it('sum-product-of-roots (both), sum of squares, sum of cubes, from the numeric roots', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('sum-product-of-roots', s);
      const [a, b, c] = quad(q.prompt.text);
      const [p = 0, r = 0] = rootsOf(a, b, c);
      const sum = /sum/.test(q.prompt.text);
      t.add(sum ? 'sum' : 'product');
      expect(close(nums(answerText(q))[0] as number, sum ? p + r : p * r), `${s}`).toBe(true);

      const v = build('sum-of-squares-of-roots', s);
      const [p2 = 0, r2 = 0] = rootsOf(...quad(v.prompt.text));
      expect(close(nums(answerText(v))[0] as number, p2 ** 2 + r2 ** 2), `${s}`).toBe(true);

      const w = build('sum-of-cubes-of-roots', s);
      const [p3 = 0, r3 = 0] = rootsOf(...quad(w.prompt.text));
      expect(close(nums(answerText(w))[0] as number, p3 ** 3 + r3 ** 3), `${s}`).toBe(true);
      const [a3, b3, c3] = quad(w.prompt.text);
      const [ss, pp] = [-b3 / a3, c3 / a3];
      const named: Record<string, number> = {
        'Took α³ + β³ as (α + β)³.': ss ** 3,
        'Added 3αβ(α + β) instead of taking it away.': ss ** 3 + 3 * pp * ss,
        'Took away αβ(α + β) without the 3.': ss ** 3 - pp * ss,
        'Forgot to cube the sum.': ss - 3 * pp * ss,
      };
      for (const e of w.errors) expect(close(nums(w.options.find((o) => o.id === e.value)?.text ?? '')[0] as number, named[e.mistake] as number), `${s}: ${e.mistake}`).toBe(true);
    }
    t.has('sum', 'product');
  });

  it('form-from-roots and conjugate-root read the option back', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('form-from-roots', s);
      const [p = 0, r = 0] = nums(q.prompt.text);
      expect(quad(answerText(q)), `${s}`).toEqual([1, -(p + r), p * r]);

      const c = build('conjugate-root', s);
      const m = /root (\d+) ([+−]) √(\d+)/.exec(c.prompt.text);
      const [u, n] = [Number(m?.[1]), Number(m?.[3])];
      t.add(m?.[2] ?? '');
      expect(quad(answerText(c)), `${s}`).toEqual([1, -2 * u, u * u - n]);
    }
    t.has('+', '−');
  });

  it('reciprocal-or-opposite-roots, both branches', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('reciprocal-or-opposite-roots', s);
      const k = nums(answerText(q))[0] as number;
      if (/reciprocal/.test(q.prompt.text)) {
        t.add('reciprocal');
        const m = /(\d+)x² ([+−]) (\d+)x \+ k = 0/.exec(q.prompt.text);
        const [a, b] = [Number(m?.[1]), Number(m?.[3]) * (m?.[2] === '−' ? -1 : 1)];
        expect(b * b - 4 * a * k, `${s}`).toBeGreaterThan(0);
        expect(k, `${s}`).toBe(a);
      } else {
        t.add('opposite');
        const m = /\(k ([+−]) (\d+)\)x − (\d+) = 0/.exec(q.prompt.text);
        expect(k + (m?.[1] === '+' ? 1 : -1) * Number(m?.[2]), `${s}`).toBe(0);
      }
    }
    t.has('reciprocal', 'opposite');
  });

  it('new-equation-from-roots, both branches; the unsquared-product slip is exact', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('new-equation-from-roots', s);
      const [p = 0, r = 0] = rootsOf(...quad(q.prompt.text));
      const squares = /α² and β²/.test(q.prompt.text);
      t.add(squares ? 'squares' : 'reciprocals');
      const [u, v] = squares ? [p * p, r * r] : [1 / p, 1 / r];
      const [a, b, c] = quad(answerText(q));
      const f = (x: number) => a * x * x + b * x + c;
      expect(Math.abs(f(u)) < 1e-6 && Math.abs(f(v)) < 1e-6, `${s}`).toBe(true);
      const e = q.errors.find((x) => x.mistake === 'Did not square αβ.');
      if (e !== undefined) {
        t.add('unsquared');
        const [ea, eb, ec] = quad(q.options.find((o) => o.id === e.value)?.text ?? '');
        expect(close(-eb / ea, u + v) && close(ec / ea, p * r), `${s}`).toBe(true);
      }
    }
    t.has('squares', 'reciprocals', 'unsquared');
  });
});


// ---------------------------------------------------------------- all templates

describe('Q03 probe: added templates', () => {
  it('square-root-method: both roots, and only both roots, of the printed equation', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('square-root-method', s);
      const pure = /(\d+)x² − (\d+) = 0/.exec(q.prompt.text);
      const sq = /\(x ([+−]) (\d+)\)² = (\d+)/.exec(q.prompt.text);
      let want: number[];
      if (pure) want = [Math.sqrt(Number(pure[2]) / Number(pure[1])), -Math.sqrt(Number(pure[2]) / Number(pure[1]))];
      else {
        const shift = (sq?.[1] === '−' ? 1 : -1) * Number(sq?.[2]);
        want = [shift + Math.sqrt(Number(sq?.[3])), shift - Math.sqrt(Number(sq?.[3]))];
      }
      t.add(pure ? 'pure' : 'bracket');
      expect(sameSet(nums(answerText(q)), want), `${s}`).toBe(true);
      for (const o of wrongs(q)) expect(sameSet(nums(o), want), `${s}: ${o}`).toBe(false);
    }
    t.has('pure', 'bracket');
  });

  it('roots-with-coefficient: the formula, and the sign slip', () => {
    for (const s of SEEDS) {
      const q = build('roots-with-coefficient', s);
      const [a, b, c] = quad(q.prompt.text);
      expect(a, `${s}`).toBeGreaterThan(1);
      const want = rootsOf(a, b, c);
      expect(sameSet(nums(answerText(q)), want), `${s}`).toBe(true);
      const key = q.options.find((o) => o.id === q.errors.find((e) => e.key === true)?.value)?.text ?? '';
      expect(sameSet(nums(key), want.map((v) => -v)), `${s}`).toBe(true);
      for (const o of wrongs(q)) expect(sameSet(nums(o), want), `${s}: ${o}`).toBe(false);
    }
  });

  it('the-other-root: sum when b is printed, product when c is printed', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('the-other-root', s);
      const known = nums(/is (\S+)\. What/.exec(q.prompt.text)?.[1] ?? '')[0] ?? NaN;
      const sum = /x² ([+−]) (\d*)x \+ k = 0/.exec(q.prompt.text);
      const prod = /x² \+ kx ([+−]) (\d+) = 0/.exec(q.prompt.text);
      const want = sum ? (sum[1] === '−' ? 1 : -1) * (sum[2] === '' ? 1 : Number(sum[2])) - known : ((prod?.[1] === '−' ? -1 : 1) * Number(prod?.[2])) / known;
      t.add(sum ? 'sum' : 'product');
      expect(nums(answerText(q))[0], `${s}`).toBe(want);
      for (const o of wrongs(q)) expect(nums(o)[0], `${s}`).not.toBe(want);
    }
    t.has('sum', 'product');
  });

  it('two-numbers by trying every pair', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('two-numbers', s);
      const v = nums(q.prompt.text);
      const [gap, product] = /consecutive/.test(q.prompt.text) ? [1, v[0] ?? 0] : [v[0] ?? 0, v[1] ?? 0];
      const found: number[] = [];
      for (let x = 1; x < 200; x++) if (x * (x + gap) === product) found.push(x);
      expect(found, `${s}`).toHaveLength(1);
      const larger = /larger number/.test(q.prompt.text);
      t.add(larger ? 'larger' : 'smaller');
      expect(nums(answerText(q))[0], `${s}`).toBe((found[0] ?? 0) + (larger ? gap : 0));
    }
    t.has('larger', 'smaller');
  });

  it('more-for-the-same-money by trying every price', () => {
    for (const s of SEEDS) {
      const q = build('more-for-the-same-money', s);
      const [money = 0, off = 0, extra = 0] = nums(q.prompt.text);
      const found: number[] = [];
      for (let x = off + 1; x < 2000; x++) if (close(money / (x - off) - money / x, extra)) found.push(x);
      expect(found, `${s}`).toEqual([nums(answerText(q))[0]]);
      expect(Number.isInteger(money / (found[0] ?? NaN)), `${s}`).toBe(true);
    }
  });

  it('fourth-power: exactly the positive whole roots', () => {
    for (const s of SEEDS) {
      const q = build('fourth-power', s);
      const m = /x\^4 − (\d+)x² \+ (\d+) = 0/.exec(q.prompt.text);
      const found: number[] = [];
      for (let x = 1; x < 100; x++) if (x ** 4 - Number(m?.[1]) * x * x + Number(m?.[2]) === 0) found.push(x);
      expect(sameSet(nums(answerText(q)), found), `${s}`).toBe(true);
    }
  });

  it('nested-roots: the expression settles at the answer', () => {
    const t = tally();
    for (const s of SEEDS) {
      const q = build('nested-roots', s);
      const m = /√\((\d+) ([+−]) √/.exec(q.prompt.text);
      const sign = m?.[2] === '−' ? -1 : 1;
      t.add(m?.[2] ?? '');
      let x = 0;
      for (let i = 0; i < 300; i++) x = Math.sqrt(Number(m?.[1]) + sign * x);
      expect(nums(answerText(q))[0], `${s}`).toBeCloseTo(x, 6);
    }
    t.has('+', '−');
  });
});

describe('Q03 probe: rules across the topic', () => {
  it('no worked-example figures appear in any stem', () => {
    const out = [
      'x² − 5x + 6 = 0',
      'x² − 8x + 16 = 0',
      '3x² − 8x + 4 = 0',
      '5x² − 4x + 2 = 0',
      '2x² − 6x − 3 = 0',
      '2x² − 4x − 3 = 0',
      'x³ − 7x + 6 = 0',
      'x³ − 6x² + 11x − 6 = 0',
      '4^x − 12 × 2^x + 32 = 0',
      'x − √x = 12',
      '2 − √3',
      '5x² + 13x + k = 0',
      'xy/(x + y) = 20, yz/(y + z) = 40, zx/(z + x) = 24',
    ];
    for (const t of templates) {
      for (let s = 1; s <= 1500; s++) {
        const text = (buildQuestion(t, s).question as McqQuestion).prompt.text;
        for (const w of out) expect(text.includes(w), `${t.id} seed ${s}: ${w}`).toBe(false);
      }
    }
  }, 120_000);

  it('no hyphen stands for a minus in anything a learner sees, and no slip name is left over', () => {
    for (const t of templates) {
      for (let s = 1; s <= 150; s++) {
        const q = buildQuestion(t, s).question as McqQuestion;
        const text = visibleStrings(q).join(' \n ');
        expect(text, `${t.id} seed ${s}`).not.toMatch(/(^|[\s(=])-\d/);
        expect(text, `${t.id} seed ${s}`).not.toMatch(/undefined|NaN/);
        expect(text, `${t.id} seed ${s}`).not.toMatch(/Forgot to halve the sum|Added two numbers instead/);
      }
    }
  });

  it('every template was probed', () => {
    expect(templates.map((t) => t.id).filter((id) => !probed.has(id))).toEqual([]);
  });
});

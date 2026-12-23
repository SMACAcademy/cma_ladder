/**
 * Examiner probe for Q01. For seeds 1000 to 1300 of every template, the answer and every wrong
 * option are recomputed from the printed question alone (prompt text, tables, conventions and the
 * named mistake), with plain arithmetic written here. A wrong option whose mistake is not one the
 * probe knows, or whose figure is not the exact result of that mistake, fails. Each template also
 * records the branch every seed took (scenario, what is asked, which key) and fails if a branch it
 * can take never appears.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/Q/Q01';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);
const probed = new Set<string>();

function build(id: string, seed: number): McqQuestion {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as McqQuestion;
}

// ---------------------------------------------------------------- reading the printed question

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** Whole positive terms in lowest terms, '3:4'. Fractional or non-positive terms give '' (no option). */
function R(...t: number[]): string {
  if (!t.every((x) => Number.isInteger(x) && x > 0)) return '';
  const g = t.reduce((h, x) => gcd(h, x), 0);
  return t.map((x) => x / g).join(':');
}
const num = (s: string | undefined) => Number(/\d[\d,]*(\.\d+)?/.exec(s ?? '')?.[0].replace(/,/g, '') ?? NaN);
const ints = (s: string) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));
const rupees = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
const ratios = (s: string) => [...s.matchAll(/(?<![\d.])(\d+(?::\d+)+)(?!\d)/g)].map((m) => (m[1] ?? '').split(':').map(Number));
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const isqrt = (n: number) => {
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : NaN;
};
const icbrt = (n: number) => {
  const r = Math.round(Math.cbrt(n));
  return r ** 3 === n ? r : NaN;
};
type Slip = [RegExp, (m: RegExpMatchArray) => number | string];

/**
 * The answer is `answer`, and each wrong option is the result of the first slip whose pattern
 * matches its mistake. Numbers are compared at `dp` decimals; strings exactly.
 */
function check(q: McqQuestion, where: string, answer: number | string, slips: Slip[], dp = 0): void {
  const shown = answerText(q);
  if (typeof answer === 'string') expect(shown, `${where}: answer`).toBe(answer);
  else expect(Math.abs(num(shown) - answer), `${where}: answer ${shown}, expected ${answer}`).toBeLessThanOrEqual(0.5 * 10 ** -dp + 1e-7 * Math.max(1, answer));
  expect(q.errors.filter((e) => e.key === true), where).toHaveLength(1);
  for (const e of q.errors) {
    const text = q.options.find((o) => o.id === e.value)?.text ?? '';
    const hit = slips.map(([re, f]) => [re.exec(e.mistake), f] as const).find(([m]) => m !== null);
    expect(hit, `${where}: unknown mistake "${e.mistake}"`).toBeDefined();
    const want = hit?.[1](hit[0] as RegExpMatchArray);
    if (typeof want === 'string') expect(text, `${where}: ${e.mistake}`).toBe(want);
    else expect(Math.abs(num(text) - (want ?? NaN)), `${where}: ${e.mistake} shows ${text}, expected ${want}`).toBeLessThanOrEqual(0.5 * 10 ** -dp + 1e-7 * Math.max(1, want ?? 0));
  }
}

/** Runs `probe` over the seeds and checks every expected branch was taken. */
function over(id: string, probe: (q: McqQuestion, where: string) => string, branches: string[]): void {
  const seen = new Set<string>();
  for (const seed of SEEDS) seen.add(probe(build(id, seed), `${id} seed ${seed}`));
  for (const b of branches) expect([...seen], `${id}: branch ${b} never taken`).toContain(b);
}

const keyOf = (q: McqQuestion) => q.errors.find((e) => e.key === true)?.mistake ?? '';

// ---------------------------------------------------------------- c1 ratio basics

describe('Q01 probe: ratio basics (c1)', () => {
  it('ratio-different-units: same unit, lowest terms, and each slip as named', () => {
    const toSmall: Record<string, [number, string]> = { hour: [60, 'min'], hours: [60, 'min'], minutes: [1, 'min'], kg: [1000, 'g'], g: [1, 'g'], metre: [100, 'cm'], metres: [100, 'cm'], cm: [1, 'cm'], litre: [1000, 'ml'], litres: [1000, 'ml'], ml: [1, 'ml'] };
    over('Q01.ratio-different-units', (q, where) => {
      const [r0, r1] = rows(q).map((r) => /^(\d+) (\S+)$/.exec(r[1] ?? '') as RegExpExecArray);
      const n0 = Number(r0?.[1]);
      const n1 = Number(r1?.[1]);
      const [f0, u] = toSmall[r0?.[2] ?? ''] ?? [NaN, ''];
      const [f1] = toSmall[r1?.[2] ?? ''] ?? [NaN, ''];
      const bigFirst = f0 > 1;
      check(q, where, R(n0 * f0, n1 * f1), [
        [/without putting them in the same unit/, () => R(n0, n1)],
        [/wrong way round/, () => R(n1 * f1, n0 * f0)],
        [/^Took 1 \S+ as ([\d,]+)/, (m) => {
          const w = Number((m[1] ?? '').replace(/,/g, ''));
          return bigFirst ? R(n0 * w, n1) : R(n0, n1 * w);
        }],
        [/^Multiplied the figure in \S+ by (\d+)/, (m) => (bigFirst ? R(n0, n1 * Number(m[1])) : R(n0 * Number(m[1]), n1))],
      ]);
      return `${u}:${bigFirst ? 'big-first' : 'small-first'}`;
    }, ['min:big-first', 'min:small-first', 'g:big-first', 'g:small-first', 'cm:big-first', 'cm:small-first', 'ml:big-first', 'ml:small-first']);
  });

  it('divide-in-ratio: own parts over all parts; no option exceeds the amount shared', () => {
    over('Q01.divide-in-ratio', (q, where) => {
      const total = rupees(q.prompt.text)[0] ?? NaN;
      const m = /(?:between|among) (.+?) in the ratio/.exec(q.prompt.text);
      const names = (m?.[1] ?? '').split(/, | and /);
      const terms = ratios(q.prompt.text)[0] ?? [];
      const who = /does (\S+) receive/.exec(q.prompt.text)?.[1] ?? '';
      const sum = terms.reduce((s, x) => s + x, 0);
      const t = terms[names.indexOf(who)] ?? NaN;
      check(q, where, (total * t) / sum, [
        [/other parts instead/, () => Math.round((total * t) / (sum - t))],
        [/equally/, () => Math.round(total / terms.length)],
        [/^Gave (\S+)’s share/, (x) => (total * (terms[names.indexOf(x[1] ?? '')] ?? NaN)) / sum],
        [/^Gave what the other/, () => total - (total * t) / sum],
        [/value of one part/, () => total / sum],
      ]);
      for (const o of q.options) expect(num(o.text), `${where}: ${o.text} exceeds the amount shared`).toBeLessThan(total);
      return `${terms.length}:${/equally/.test(keyOf(q)) ? 'key-equal' : 'key-other-parts'}`;
    }, ['2:key-equal', '2:key-other-parts', '3:key-equal', '3:key-other-parts']);
  });

  it('combine-ratios: a:b and b:c joined; singular nouns for one person', () => {
    over('Q01.combine-ratios', (q, where) => {
      const [[a, b], [c, d]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      check(q, where, R(a * c, b * c, b * d), [
        [/side by side/, () => R(a, b, d)],
        [/term from the second ratio/, () => R(a, c, d)],
        [/wrong way round/, () => R(a * c, b * d, b * c)],
      ]);
      expect(q.prompt.text, where).not.toMatch(/’s ages|’s monthly salaries/);
      for (const w of q.working) expect(w.text, where).not.toMatch(/× 1\)|^(\d+(?::\d+)+) = \1$/);
      return /savings|age|marks|salary/.exec(q.prompt.text)?.[0] ?? 'other';
    }, ['savings', 'age', 'marks', 'salary']);
  });

  it('ratio-after-adding: the multiplier found by search', () => {
    over('Q01.ratio-after-adding', (q, where) => {
      const [[a, b], [c, d]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      const k = Number(/(?:When|Adding) (\d+)/.exec(q.prompt.text)?.[1]);
      let x = NaN;
      for (let i = 1; i < 1000 && Number.isNaN(x); i++) if ((a * i + k) * d === (b * i + k) * c) x = i;
      const small = /smaller number/.test(q.prompt.text);
      const ans = (small ? a : b) * x;
      check(q, where, ans, [
        [/multiplier x/, () => x],
        [/^Gave the (larger|smaller) number/, () => (small ? b : a) * x],
        [/after \d+ was added/, () => ans + k],
      ]);
      return small ? 'smaller' : 'larger';
    }, ['smaller', 'larger']);
  });

  it('income-expenditure-savings: two multipliers, equal savings', () => {
    over('Q01.income-expenditure-savings', (q, where) => {
      const [[a, b], [c, d]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      const save = rupees(q.prompt.text)[0] ?? NaN;
      const [p1, p2] = /incomes of (\S+) and (\S+) are/.exec(q.prompt.text)?.slice(1) ?? [];
      const T = /What is (\S+)’s monthly income/.exec(q.prompt.text)?.[1];
      const first = T === p1;
      // a x − c y = b x − d y = save
      const x = (save * (d - c)) / (a * d - b * c);
      const y = (save * (b - a)) / (a * d - b * c);
      const [ti, te] = first ? [a, c] : [b, d];
      check(q, where, ti * x, [
        [/one multiplier/, () => Math.round((ti * save) / (ti - te))],
        [/^Gave (\S+)’s income/, (m) => (m[1] === p1 ? a : b) * x],
        [/expenditure\.$/, () => te * y],
        [/multiplier x/, () => x],
      ]);
      expect(p2, where).toBeDefined();
      return first ? 'first' : 'second';
    }, ['first', 'second']);
  });
});

// ---------------------------------------------------------------- c2 and c3

describe('Q01 probe: duplicate, triplicate and compounded ratios (c2, c3)', () => {
  it('duplicate-triplicate', () => {
    over('Q01.duplicate-triplicate', (q, where) => {
      const [[a, b]] = ratios(q.prompt.text) as [[number, number]];
      const k = /triplicate ratio/.test(q.prompt.text) ? 3 : 2;
      check(q, where, R(a ** k, b ** k), [
        [/^(Doubled|Tripled) each term/, () => R(a, b)],
        [/^Mixed up/, () => R(a ** (5 - k), b ** (5 - k))],
        [/wrong way round/, () => R(b ** k, a ** k)],
        [/only the first term/, () => R(a ** k, b)],
      ]);
      return `${k}:${/tiles|boxes/.test(q.prompt.text) ? 'solid' : 'plain'}`;
    }, ['2:plain', '2:solid', '3:plain', '3:solid']);
  });

  it('sub-duplicate-triplicate', () => {
    over('Q01.sub-duplicate-triplicate', (q, where) => {
      const [[p, s]] = ratios(q.prompt.text) as [[number, number]];
      const k = /sub-triplicate/.test(q.prompt.text) ? 3 : 2;
      const root = k === 2 ? isqrt : icbrt;
      const [ra, rb] = [root(p), root(s)];
      check(q, where, R(ra, rb), [
        [/^Divided each term by/, () => R(p, s)],
        [/^Squared the terms/, () => R(p * p, s * s)],
        [/wrong way round/, () => R(rb, ra)],
        [/of the first term only/, () => R(ra, s)],
      ]);
      expect(q.explanation, where).not.toMatch(/: (\d+:\d+), which is \1 in/);
      return `${k}:${ra === R(ra, rb).split(':').map(Number)[0] ? 'already-lowest' : 'reduced'}`;
    }, ['2:already-lowest', '2:reduced', '3:already-lowest', '3:reduced']);
  });

  it('add-to-reach-duplicate', () => {
    over('Q01.add-to-reach-duplicate', (q, where) => {
      const [[p, s], [m, n]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      const x = (m * m * s - n * n * p) / (n * n - m * m);
      check(q, where, x, [
        [/itself instead of its duplicate/, () => (m * s - n * p) / (n - m)],
        [/triplicate ratio/, () => (m ** 3 * s - n ** 3 * p) / (n ** 3 - m ** 3)],
        [/first term only/, () => (m * m * s) / (n * n) - p],
        [/sum of the squares/, () => (m * m * s - n * n * p) / (n * n + m * m)],
        [/first term of the new ratio/, () => p + x],
        [/second term of the new ratio/, () => s + x],
      ]);
      return `${m}:${n}`;
    }, ['1:2', '1:3', '2:3', '3:4']);
  });

  it('compounded-ratio', () => {
    over('Q01.compounded-ratio', (q, where) => {
      const [[a, b], [c, d]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      check(q, where, R(a * c, b * d), [
        [/Added the terms/, () => R(a + c, b + d)],
        [/Multiplied across/, () => R(a * d, b * c)],
        [/as fractions/, () => R(a * d + b * c, b * d)],
      ]);
      expect(q.explanation, where).not.toMatch(/ is (\d+:\d+), which is \1\./);
      return /wages/.test(q.prompt.text) ? 'wages' : 'plain';
    }, ['wages', 'plain']);
  });

  it('compound-of-powers', () => {
    over('Q01.compound-of-powers', (q, where) => {
      const [[a, b], [c2, d2]] = ratios(q.prompt.text) as [[number, number], [number, number]];
      const k = /triplicate/.test(q.prompt.text) ? 3 : 2;
      const [c, d] = [isqrt(c2), isqrt(d2)];
      check(q, where, R(a ** k * c, b ** k * d), [
        [/as given/, () => R(a * c2, b * d2)],
        [/Added the changed/, () => R(a ** k + c, b ** k + d)],
        [/Squared the second/, () => R(a ** k * c2 * c2, b ** k * d2 * d2)],
        [/terms by (\d) instead of raising/, (m) => R(a * Number(m[1]) * c, b * Number(m[1]) * d)],
      ]);
      return String(k);
    }, ['2', '3']);
  });

  it('missing-ratio-in-compound', () => {
    over('Q01.missing-ratio-in-compound', (q, where) => {
      const [[a, b], [c, d], [P, Q]] = ratios(q.prompt.text) as [[number, number], [number, number], [number, number]];
      check(q, where, R(P * b * d, Q * a * c), [
        [/Multiplied by the known/, () => R(P * a * c, Q * b * d)],
        [/upside down/, () => R(Q * a * c, P * b * d)],
        [/^Divided by (\d+):(\d+) only/, (m) => R(P * Number(m[2]), Q * Number(m[1]))],
        [/compounded ratio itself/, () => R(P, Q)],
      ]);
      return /third ratio/.test(q.prompt.text) ? 'third' : 'unknown';
    }, ['third', 'unknown']);
  });
});

// ---------------------------------------------------------------- c4, c5, c6

describe('Q01 probe: proportion, proportionals, componendo and dividendo (c4 to c6)', () => {
  it('which-are-in-proportion: exactly one set passes ad = bc in the order given', () => {
    over('Q01.which-are-in-proportion', (q, where) => {
      const sets = q.options.map((o) => ({ id: o.id, n: ints(o.text) }));
      const ok = sets.filter((s) => (s.n[0] ?? 0) * (s.n[3] ?? 0) === (s.n[1] ?? 0) * (s.n[2] ?? 0));
      expect(ok.map((s) => s.id), where).toEqual([q.answer]);
      const [a, b, c, d] = ok[0]?.n ?? [];
      check(q, where, `${a}, ${b}, ${c}, ${d}`, [
        [/equal differences/, () => `${a}, ${b}, ${c}, ${(c ?? 0) + (b ?? 0) - (a ?? 0)}`],
        [/turned round/, () => `${a}, ${b}, ${d}, ${c}`],
        [/first × third ÷ second/, () => `${a}, ${b}, ${c}, ${((a ?? 0) * (c ?? 0)) / (b ?? 1)}`],
      ]);
      return /worksheet/.test(q.prompt.text) ? 'worksheet' : /a:b = c:d/.test(q.prompt.text) ? 'defined' : 'plain';
    }, ['worksheet', 'defined', 'plain']);
  });

  it('continued-proportion-ratio', () => {
    over('Q01.continued-proportion-ratio', (q, where) => {
      const [[a, b]] = ratios(q.prompt.text) as [[number, number]];
      check(q, where, R(a * a, b * b), [
        [/same as x:y/, () => R(a, b)],
        [/Cubed/, () => R(a ** 3, b ** 3)],
        [/z:x/, () => R(b * b, a * a)],
        [/only the second term/, () => R(a, b * b)],
      ]);
      return /gold/.test(q.prompt.text) ? 'coins' : 'numbers';
    }, ['coins', 'numbers']);
  });

  it('subtract-to-make-proportion: no negative signs in the working', () => {
    over('Q01.subtract-to-make-proportion', (q, where) => {
      const [P, Q, Rr, S] = ints(q.prompt.text) as [number, number, number, number];
      const x = (P * S - Q * Rr) / (P + S - Q - Rr);
      check(q, where, x, [
        [/first pair and the last pair/, () => (P * Q - Rr * S) / (P + Q - Rr - S)],
        [/first and third/, () => (P * Rr - Q * S) / (P + Rr - Q - S)],
        [/first remainder/, () => P - x],
      ]);
      for (const w of q.working) expect(w.text, where).not.toMatch(/-\d/);
      return P + S > Q + Rr ? 'extremes-larger' : 'means-larger';
    }, ['extremes-larger', 'means-larger']);
  });

  it('continued-proportion-four: the common ratio printed as a whole number when it is one', () => {
    over('Q01.continued-proportion-four', (q, where) => {
      const [a, d] = ints(q.prompt.text) as [number, number];
      const b = icbrt(a * a * d);
      const c = icbrt(a * d * d);
      const second = /second\?|second number/.test(q.prompt.text);
      check(q, where, second ? b : c, [
        [/^Gave the (third|second) number instead/, () => (second ? c : b)],
        [/equal differences/, () => (second ? (2 * a + d) / 3 : (a + 2 * d) / 3)],
        [/by 3 instead of taking its cube root/, () => (second ? d / 3 : (d * d) / (9 * a))],
        [/mean proportional/, () => Math.sqrt(a * d)],
      ]);
      expect(q.working.map((w) => w.text).join(' '), where).not.toMatch(/r = \d+\/1\b/);
      return `${second ? 'second' : 'third'}:${Number.isInteger(b / a) ? 'whole-ratio' : 'fraction-ratio'}`;
    }, ['second:whole-ratio', 'second:fraction-ratio', 'third:whole-ratio', 'third:fraction-ratio']);
  });

  it('fourth-proportional', () => {
    over('Q01.fourth-proportional', (q, where) => {
      const [a, b, c] = ints(q.prompt.text) as [number, number, number];
      check(q, where, (b * c) / a, [
        [/first × third ÷ second/, () => (a * c) / b],
        [/equal differences/, () => c + b - a],
        [/first × second ÷ third/, () => (a * b) / c],
        [/did not divide/, () => b * c],
      ]);
      return /needs a number/.test(q.prompt.text) ? 'story' : 'plain';
    }, ['story', 'plain']);
  });

  it('third-proportional', () => {
    over('Q01.third-proportional', (q, where) => {
      const [a, b] = ints(q.prompt.text) as [number, number];
      check(q, where, (b * b) / a, [
        [/order reversed/, () => (a * a) / b],
        [/equal differences/, () => 2 * b - a],
        [/^Multiplied \d+ by/, () => a],
        [/one step too far/, () => b ** 3 / (a * a)],
        [/mean proportional/, () => Math.sqrt(a * b)],
      ]);
      return a > b ? 'falling' : 'rising';
    }, ['falling', 'rising']);
  });

  it('mean-proportional', () => {
    over('Q01.mean-proportional', (q, where) => {
      const [a, b] = ints(q.prompt.text) as [number, number];
      check(q, where, Math.sqrt(a * b), [
        [/average/, () => (a + b) / 2],
        [/^Gave the third proportional to (\d+) and (\d+)/, (m) => Number(m[2]) ** 2 / Number(m[1])],
        [/Added the square roots/, () => Math.sqrt(a) + Math.sqrt(b)],
        [/square root of (\d+) alone/, (m) => Math.sqrt(Number(m[1]))],
      ]);
      expect(Number.isInteger(Math.sqrt(a)) && Number.isInteger(Math.sqrt(b)), `${where}: both perfect squares`).toBe(true);
      return a < b ? 'rising' : 'falling';
    }, ['rising', 'falling']);
  });

  it('mean-then-third-proportional', () => {
    over('Q01.mean-then-third-proportional', (q, where) => {
      const [P, Q, Rr] = ints(q.prompt.text) as [number, number, number];
      const m = Math.sqrt(P * Q);
      check(q, where, (Rr * Rr) / m, [
        [/order reversed/, () => (m * m) / Rr],
        [/average/, () => (2 * Rr * Rr) / (P + Q)],
        [/equal differences/, () => 2 * Rr - m],
        [/Stopped at the mean/, () => m],
      ]);
      return m > Rr ? 'falling' : 'rising';
    }, ['falling', 'rising']);
  });

  it('componendo-dividendo-value', () => {
    over('Q01.componendo-dividendo-value', (q, where) => {
      const [[p, s]] = ratios(q.prompt.text) as [[number, number]];
      const plus = q.prompt.text.includes('(a + b):(a − b)');
      const [top, bottom] = plus ? [p + s, p - s] : [p - s, p + s];
      check(q, where, R(top, bottom), [
        [/the ratio turned round/, () => R(bottom, top)],
        [/^Divided by b /, () => R(top, s)],
        [/Left the ratio/, () => R(p, s)],
        [/^Divided by a /, () => R(top, p)],
      ]);
      return plus ? 'sum-first' : 'difference-first';
    }, ['sum-first', 'difference-first']);
  });

  it('componendo-dividendo-solve', () => {
    over('Q01.componendo-dividendo-solve', (q, where) => {
      const m = /\(x \+ (\d+)\) ÷ \(x − \d+\) = (\d+)\/(\d+)/.exec(q.prompt.text);
      const [A, p, s] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3])];
      const x = (A * (p + s)) / (p - s);
      expect((x + A) * s, where).toBe((x - A) * p);
      check(q, where, x, [
        [/upside down/, () => (A * (p - s)) / (p + s)],
        [/^Cancelled the 2 beside x but kept/, () => 2 * x],
        [/^Cancelled the 2 beside \d+ but kept the 2 beside x/, () => x / 2],
        [/did not multiply/, () => (p + s) / (p - s)],
        [/without componendo/, () => (A * p) / s],
      ]);
      return `${p}/${s}`;
    }, ['5/2', '7/2', '7/3', '9/2']);
  });

  it('componendo-dividendo-roots: the answer satisfies the equation', () => {
    over('Q01.componendo-dividendo-roots', (q, where) => {
      const k = Number(/√\(x \+ (\d+)\)/.exec(q.prompt.text)?.[1]);
      const f = /= (\d+)\/(\d+)\./.exec(q.prompt.text);
      const [p, s] = [Number(f?.[1]), Number(f?.[2])];
      const x = (k * (p * p + s * s)) / (2 * p * s);
      const lhs = (Math.sqrt(x + k) + Math.sqrt(x - k)) / (Math.sqrt(x + k) - Math.sqrt(x - k));
      expect(lhs, where).toBeCloseTo(p / s, 9);
      check(q, where, x, [
        [/Forgot to square/, () => (k * p) / s],
        [/^Cancelled the 2 beside x but kept/, () => 2 * x],
        [/under the first square root/, () => x + k],
        [/under the second square root/, () => x - k],
        [/^Cancelled the 2 beside \d+ but kept the 2 beside x/, () => x / 2],
        [/second componendo-dividendo result upside down/, () => (k * 2 * p * s) / (p * p + s * s)],
      ]);
      return `${p}/${s}`;
    }, ['3/2', '5/2', '4/3', '5/3', '5/4', '6/5']);
  });
});

// ---------------------------------------------------------------- c9 and c10 variation

/** Every figure of the prompt, with Indian grouping removed. */
const figs = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));

describe('Q01 probe: variation (c9, c10)', () => {
  it('variation-kind: doubling the second quantity shows the kind', () => {
    // What the first quantity is multiplied by when the second is doubled.
    const factor: [RegExp, number][] = [
      [/fixed distance/, 1 / 2], [/same wage for each day/, 2], [/prize of a fixed amount/, 1 / 2], [/area of a circle/, 4], [/circumference/, 2],
      [/same area/, 1 / 2], [/fixed sum on rice/, 1 / 2], [/Square floor tiles/, 4], [/simple interest/, 2], [/job of fixed size/, 1 / 2], [/one price per metre/, 2], [/painted on the outside/, 4],
    ];
    over('Q01.variation-kind', (q, where) => {
      const f = factor.find(([re]) => re.test(q.prompt.text))?.[1] ?? NaN;
      const of = (t: string) => (/^Directly as the square/.test(t) ? 4 : /^Inversely as the square/.test(t) ? 1 / 4 : /^Directly/.test(t) ? 2 : 1 / 2);
      expect(q.options.filter((o) => of(o.text) === f).map((o) => o.id), where).toEqual([q.answer]);
      return String(f);
    }, ['0.5', '2', '4']);
  });

  it('direct-variation: same quotient', () => {
    over('Q01.direct-variation', (q, where) => {
      const f = figs(q);
      const plain = /varies directly as x/.test(q.prompt.text);
      const [x1, y1, x2] = (plain ? [f[1], f[0], f[2]] : f) as [number, number, number];
      const y2 = (y1 * x2) / x1;
      check(q, where, y2, [
        [/inverse variation/, () => (y1 * x1) / x2],
        [/^Added the difference/, () => y1 + x2 - x1],
        [/only the change/, () => Math.abs(y2 - y1)],
        [/^Added the new/, () => y1 + y2],
        [/^Doubled/, () => 2 * y1],
      ]);
      return x2 > x1 ? 'up' : 'down';
    }, ['up', 'down']);
  });

  it('inverse-variation: same product', () => {
    over('Q01.inverse-variation', (q, where) => {
      const f = figs(q);
      const swap = /varies inversely as x|finishes an order/.test(q.prompt.text);
      const [x1, y1, x2] = (swap ? [f[1], f[0], f[2]] : f) as [number, number, number];
      const y2 = (y1 * x1) / x2;
      expect(Number.isInteger(y2), where).toBe(true);
      if (/hours a day/.test(q.prompt.text)) expect(Math.max(x1, x2), where).toBeLessThanOrEqual(12);
      check(q, where, y2, [
        [/direct variation/, () => (y1 * x2) / x1],
        [/^Took the difference/, () => y1 - (x2 - x1)],
        [/only the change/, () => Math.abs(y2 - y1)],
        [/^Added the new/, () => y1 + y2],
        [/two sizes together/, () => (x1 * y1) / (x1 + x2)],
      ]);
      return x2 > x1 ? 'up' : 'down';
    }, ['up', 'down']);
  });

  it('variation-as-square: ratio of the squares', () => {
    over('Q01.variation-as-square', (q, where) => {
      const f = figs(q);
      const [x1, y1, x2] = (/square of x,/.test(q.prompt.text) ? [f[1], f[0], f[2]] : f) as [number, number, number];
      const t = x2 / x1;
      check(q, where, y1 * t * t, [
        [/plain ratio/, () => y1 * t],
        [/^Turned/, () => y1 / (t * t)],
        [/^Doubled/, () => 2 * y1 * t],
        [/^Cubed/, () => y1 * t ** 3],
        [/only the change/, () => Math.abs(y1 * t * t - y1)],
      ]);
      return /mirror/.test(q.prompt.text) ? 'mirror' : /stone/.test(q.prompt.text) ? 'stone' : /plate/.test(q.prompt.text) ? 'plate' : 'plain';
    }, ['mirror', 'stone', 'plate', 'plain']);
  });

  it('inverse-percent-change: measured on the changed base', () => {
    over('Q01.inverse-percent-change', (q, where) => {
      const p = figs(q)[0] ?? NaN;
      const up = /rises by/.test(q.prompt.text);
      const base = up ? 100 + p : 100 - p;
      check(q, where, (100 * p) / base, [
        [/same percentage/, () => p],
        [/^Gave the new figure/, () => 10000 / base],
        [/other direction/, () => (100 * p) / (200 - base)],
        [/^Halved/, () => p / 2],
        [/away from 100/, () => 100 - p],
      ], 2);
      return up ? 'rise' : 'fall';
    }, ['rise', 'fall']);
  });

  it('joint-variation: the amount follows the product', () => {
    over('Q01.joint-variation', (q, where) => {
      const [a, b, z, c, d] = figs(q) as [number, number, number, number, number];
      check(q, where, (z * c * d) / (a * b), [
        [/change in (workers|tents|length) only/, () => (z * c) / a],
        [/change in (days|breadth) only/, () => (z * d) / b],
        [/inverse variation for days/, () => (z * c * b) / (a * d)],
        [/inverse variation for length/, () => (z * d * a) / (b * c)],
        [/^Added the two/, () => (z * (c + d)) / (a + b)],
        [/^Turned/, () => (z * a * b) / (c * d)],
      ]);
      return /carpet/.test(q.prompt.text) ? 'carpet' : /tents/.test(q.prompt.text) ? 'tents' : 'wages';
    }, ['carpet', 'tents', 'wages']);
  });

  it('direct-and-inverse-together: person-days for each unit of the job are fixed', () => {
    over('Q01.direct-and-inverse-together', (q, where) => {
      const f = figs(q) as [number, number, number, number, number];
      const pages = /report of/.test(q.prompt.text);
      const [w1, l1, d1, w2, l2] = pages ? [f[0], f[2], f[1], f[3], f[4]] : f;
      const d2 = (((w1 * d1) / l1) * l2) / w2;
      check(q, where, d2, [
        [/vary directly as the number/, () => (d1 * l2 * w2) / (l1 * w1)],
        [/size of the job only/, () => (d1 * l2) / l1],
        [/number of people only/, () => (d1 * w1) / w2],
        [/^Turned both/, () => (d1 * l1 * w2) / (l2 * w1)],
      ]);
      return pages ? 'typists' : 'wall';
    }, ['typists', 'wall']);
  });

  it('part-fixed-part-varying: F + kn from two totals', () => {
    over('Q01.part-fixed-part-varying', (q, where) => {
      const [e1, n1, e2, n2, n3] = figs(q) as [number, number, number, number, number];
      const k = (e2 - e1) / (n2 - n1);
      const F = e1 - k * n1;
      expect(F, where).toBeGreaterThan(0);
      check(q, where, F + k * n3, [
        [/second total as varying/, () => (e2 * n3) / n2],
        [/first total as varying/, () => (e1 * n3) / n1],
        [/^Left out/, () => k * n3],
        [/same step/, () => 2 * e2 - e1],
        [/^Added the varying part/, () => e2 + k * n3],
      ]);
      return 'one';
    }, ['one']);
  });

  it('part-fixed-per-head: totals first, then the fixed part', () => {
    over('Q01.part-fixed-per-head', (q, where) => {
      const [h1, n1, h2, n2, n3] = figs(q) as [number, number, number, number, number];
      const k = (h2 * n2 - h1 * n1) / (n2 - n1);
      const F = h1 * n1 - k * n1;
      check(q, where, k + F / n3, [
        [/same amount for each extra/, () => h2 - ((h1 - h2) * (n3 - n2)) / (n2 - n1)],
        [/^Left out/, () => k],
        [/^Kept the total/, () => (h2 * n2) / n3],
        [/unchanged/, () => h2],
        [/^Divided the first/, () => (h1 * n1) / n2],
      ]);
      return 'one';
    }, ['one']);
  });
});

describe('Q01 probe: coverage', () => {
  it('every template was probed', () => {
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).sort());
  });
});

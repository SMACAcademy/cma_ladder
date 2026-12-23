/**
 * Q13 templates on functions, limits and continuity (c10), marginal revenue from a demand relation
 * (c8), and where a curve rises or falls (c9). Each verify reads the printed function back and works
 * by another route: values close to the point, very large values, or signs of the slope on a grid.
 */
import type { McqQuestion } from '@/content/types';
import { formatRupees as rs } from '@/engine/math/money';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { person } from './Q05.shared';
import {
  Fraction,
  LN,
  answerFigure,
  answerText,
  between,
  coef,
  err,
  evalExpr,
  mcqMeta,
  num,
  numIn,
  poly,
  slopeOf,
  textMcq,
  valueMcq,
  whole,
  withRetries,
  xp,
  type McqBody,
} from './Q13.shared';

const near = (a: number, b: number, tol = 1e-3) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const step = (title: string, text: string) => ({ title, text });
const NONZERO = [-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7];

// ---------------------------------------------------------------- c10: a value of a function

export const functionValueTemplate: Template<McqQuestion> = {
  ...mcqMeta('value-of-a-function', 'c10', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const a = rng.int(2, 6);
    const b = rng.pick(NONZERO);
    const c = rng.pick(NONZERO);
    const k = rng.int(2, 5);
    const f = (x: number) => a * x * x + b * x + c;
    const text = poly([[a, 2], [b, 1], [c, 0]]);
    const bx = -b * k;
    return valueMcq(rng, {
      prompt: rich(`If f(x) = ${text}, what is f(−${k})?`),
      conventions: [],
      hints: [`Put −${k}, in brackets, wherever x stands.`],
      working: [
        step('Substitute', `f(−${k}) = ${a} × (−${k})² ${b < 0 ? '−' : '+'} ${Math.abs(b)} × (−${k}) ${c < 0 ? '−' : '+'} ${Math.abs(c)}`),
        step('Work out', `${a * k * k} ${bx < 0 ? '−' : '+'} ${Math.abs(bx)} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(f(-k))}`),
      ],
      explanation: `(−${k})² is ${k * k}, a positive number, and ${num(b)} × (−${k}) is ${num(bx)}. So f(−${k}) = ${num(f(-k))}.`,
      answer: whole(f(-k)),
      errors: [
        err(whole(-a * k * k - b * k + c), `Took (−${k})² as −${k * k}.`, `(−${k}) × (−${k}) = ${k * k}: the square of a negative number is positive.`, true),
        err(whole(f(k)), `Used x = ${k}.`, `The value to put in is −${k}, so the x term changes sign.`),
        err(whole(-2 * a * k - b * k + c), 'Doubled x instead of squaring it.', `x² means x × x, so it is ${k * k} here.`),
        err(whole(f(-k) - c), 'Left out the constant term.', `The constant ${num(c)} is part of f(x) for every x.`),
      ],
    });
  }),
  verify(q) {
    return near(evalExpr(between(q.prompt.text, 'f(x) = ', ', what'), { x: -numIn(q.prompt.text, /f\(−(\d+)\)\?/) }), answerFigure(q), 1e-9);
  },
};

// ---------------------------------------------------------------- c10: even or odd

export const evenOrOddTemplate: Template<McqQuestion> = {
  ...mcqMeta('even-or-odd-function', 'c10', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const c = () => rng.int(2, 9);
    const sign = () => (rng.bool() ? 1 : -1);
    const even = rng.bool() ? poly([[c(), 4], [sign() * c(), 2]]) : poly([[c(), 2], [sign() * c(), 0]]);
    const odd = rng.bool() ? poly([[c(), 3], [sign() * c(), 1]]) : poly([[c(), 5], [sign() * c(), 3]]);
    const mixed = poly([[c(), 2], [sign() * c(), 1]]);
    const shifted = poly([[c(), 3], [sign() * c(), 0]]);
    const wantEven = rng.bool();
    const [right, other] = wantEven ? [even, odd] : [odd, even];
    const name = wantEven ? 'even' : 'odd';
    const rule = wantEven ? 'f(−x) = f(x)' : 'f(−x) = −f(x)';
    return textMcq(rng, {
      prompt: rich(rng.pick([`${who} sorts these functions of x into even, odd and neither. Which one is ${name}?`, `Which of the functions in ${who}’s notes is an ${name} function of x?`])),
      conventions: [],
      hints: ['Put −x for x: an even power keeps its sign, an odd power changes it.', 'A constant term behaves like an even power, because it stays the same.'],
      working: [step('Test', `an ${name} function has ${rule} for every x`), step('Powers', `${right} has only ${wantEven ? 'even powers (a constant counts as one)' : 'odd powers'}`)],
      explanation: `In ${right} every term ${wantEven ? 'keeps its sign' : 'changes its sign'} when x becomes −x, so ${rule}.`,
      correct: right,
      errors: [
        err(other, `Swapped even and odd.`, `Here f(−x) = ${wantEven ? '−f(x), which makes it odd' : 'f(x), which makes it even'}.`, true),
        err(mixed, 'Looked only at the highest power.', 'The x² term keeps its sign and the x term changes it, so the function is neither even nor odd.'),
        err(shifted, 'Overlooked the constant term.', 'The x³ term changes sign but the constant does not, so the function is neither even nor odd.'),
      ],
    });
  }),
  verify(q) {
    const s = /(is|an) even/.test(q.prompt.text) ? 1 : -1;
    const fits = q.options.filter((o) => [1.3, 2.1].every((x) => near(evalExpr(o.text, { x: 0 - x }), s * evalExpr(o.text, { x }), 1e-9)));
    return fits.length === 1 && fits[0]?.id === q.answer;
  },
};

// ---------------------------------------------------------------- c10: a limit of the form 0/0

export const limitByFactorsTemplate: Template<McqQuestion> = {
  ...mcqMeta('limit-by-factors', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const a = rng.int(2, 9);
    const b = rng.pick([-8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8]);
    if (a === b || a + b === 0) return null;
    const m = rng.pick([1, 1, 2, 3]);
    const top = poly([[m, 2], [-m * (a + b), 1], [m * a * b, 0]]);
    const answer = m * (a - b);
    const factor = `(x ${b < 0 ? '+' : '−'} ${Math.abs(b)})`;
    const front = m === 1 ? '' : num(m);
    return valueMcq(rng, {
      prompt: rich(`Find the limit of (${top})/(x − ${a}) as x tends to ${a}.`),
      conventions: [],
      hints: [`At x = ${a} both parts are 0, so x − ${a} is a factor of the top.`, 'Cancel the common factor first, then put the value of x in.'],
      working: [
        step('Factors', `${top} = ${front}(x − ${a})${factor}`),
        step('Cancel', `for x not equal to ${a}, the function is ${front}${factor}`),
        step('Limit', `at x = ${a} this is ${num(answer)}`),
      ],
      explanation: `0/0 has no value, but near x = ${a} the function equals ${front}${factor}, which tends to ${num(answer)}.`,
      answer: whole(answer),
      errors: [
        err(whole(0), 'Read 0/0 as 0.', `0/0 only says that a common factor must be cancelled first.`, true),
        err(whole(m * (a + b)), 'Took the wrong sign in the factor that is left.', `The factor left is ${factor}: multiply it by x − ${a} to check.`),
        err(whole(-m * b), 'Put x = 0 after cancelling.', `x tends to ${a}, so ${a} goes into ${front}${factor}.`),
        err(whole(1), 'Read 0/0 as 1.', '0/0 has no value of its own; cancel the common factor first.'),
      ],
    });
  }),
  verify(q) {
    const f = between(q.prompt.text, 'limit of ', ' as x');
    const at = numIn(q.prompt.text, /tends to (\d+)/);
    return [at - 1e-5, at + 1e-5].every((x) => near(evalExpr(f, { x }), answerFigure(q)));
  },
};

// ---------------------------------------------------------------- c10: the two standard limits

export const standardLimitTemplate: Template<McqQuestion> = {
  ...mcqMeta('standard-limit', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    if (a === b) return null;
    const exponential = rng.bool();
    const top = exponential ? `(e^(${a}x) − 1)` : `log(1 + ${a}x)`;
    const answer = new Fraction(a, b);
    return valueMcq(rng, {
      prompt: rich(`Find the limit of ${top}/(${b}x) as x tends to 0.`),
      conventions: exponential ? [] : [LN],
      hints: [
        exponential ? 'As t tends to 0, (eᵗ − 1)/t tends to 1.' : 'As t tends to 0, log(1 + t)/t tends to 1.',
        `Take t as ${a}x, so that ${a}x is needed under the line too.`,
      ],
      working: [
        step('Make the standard form', `${top}/(${b}x) = ${top}/(${a}x) × ${a}/${b}`),
        step('Limit of the first part', `${top}/(${a}x) tends to 1`),
        step('Limit', `1 × ${a}/${b} = ${answer.toString()}`),
      ],
      explanation: `The standard limit needs the same ${a}x above and below the line. Only the factor ${a}/${b} is left over.`,
      answer,
      errors: [
        err(whole(1), 'Used the standard limit without matching the coefficients.', `The top has ${a}x but the bottom has ${b}x, so a factor of ${a}/${b} remains.`, true),
        err(whole(0), 'Read 0/0 as 0.', '0/0 has no value of its own; bring in the standard limit.'),
        err(new Fraction(b, a), 'Turned the factor upside down.', `The ${a} comes from the top and the ${b} from the bottom, so the factor is ${a}/${b}.`),
        err(whole(a), `Left out the ${b} under the line.`, `The ${b} in ${b}x still divides the limit.`),
      ],
    });
  }),
  verify(q) {
    const f = between(q.prompt.text, 'limit of ', ' as x');
    return [-1e-5, 1e-5].every((x) => near(evalExpr(f, { x }), answerFigure(q)));
  },
};

// ---------------------------------------------------------------- c10: a limit as x grows without end

export const limitAtInfinityTemplate: Template<McqQuestion> = {
  ...mcqMeta('limit-at-infinity', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [a, d] = [rng.int(1, 9), rng.int(2, 9)];
    const [b, e] = [rng.pick(NONZERO), rng.pick(NONZERO)];
    const [c, f] = [rng.int(1, 9), rng.int(1, 9)];
    const p = rng.pick([2, 2, 3]);
    const top = poly([[a, p], [b, 1], [c, 0]]);
    const bottom = poly([[d, p], [e, 1], [f, 0]]);
    if (d + e + f === 0) return null;
    const shown = (n: number, m: number) => new Fraction(n, m);
    const answer = shown(a, d);
    return valueMcq(rng, {
      prompt: rich(`Find the limit of (${top})/(${bottom}) as x tends to infinity.`),
      conventions: ['Give the exact value.'],
      hints: [`Divide the top and the bottom by the highest power, ${xp(p)}.`],
      working: [
        step('Divide', `by ${xp(p)}: the top tends to ${a} and the bottom to ${d}, because terms such as ${Math.abs(c)}/${xp(p)} tend to 0`),
        step('Limit', `${a}/${d}${a % d === 0 || answer.toString() !== `${a}/${d}` ? ` = ${answerOf(a, d)}` : ''}`),
      ],
      explanation: `When x is very large only the terms in ${xp(p)} matter, so the limit is ${coef(a, xp(p))} ÷ ${coef(d, xp(p))} = ${answerOf(a, d)}.`,
      answer,
      errors: [
        err(whole(1), 'Took infinity over infinity as 1.', 'Both parts grow without end, but at different rates; divide by the highest power to compare them.', true),
        err(shown(c, f), 'Put x = 0.', 'That compares the constant terms, which do not matter when x is very large.'),
        err(shown(a + b + c, d + e + f), 'Put x = 1.', 'x tends to infinity, so the lower powers fade away.'),
        err(whole(0), 'Took the limit as 0 because x is under the line.', `The top has a term in ${xp(p)} too, and it grows as fast as the bottom.`),
      ],
    });
  }),
  verify(q) {
    return near(evalExpr(between(q.prompt.text, 'limit of ', ' as x'), { x: 1e6 }), answerFigure(q), 1e-4);
  },
};

/** A fraction in its lowest terms, printed: '3/4', '2'. */
function answerOf(n: number, d: number): string {
  const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y));
  const k = g(n, d);
  return d / k === 1 ? `${n / k}` : `${n / k}/${d / k}`;
}

// ---------------------------------------------------------------- c10: the constant that closes a gap

export const continuityConstantTemplate: Template<McqQuestion> = {
  ...mcqMeta('constant-for-continuity', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const a = rng.int(2, 6);
    const m = rng.int(2, 7);
    const n = rng.int(1, 8);
    const c = rng.pick(NONZERO);
    if (m === n) return null;
    const left = m * a + c;
    const answer = left - n * a;
    if (answer === 0) return null;
    return valueMcq(rng, {
      prompt: rich(`f(x) = ${poly([[m, 1], [c, 0]])} when x ≤ ${a}, and f(x) = ${coef(n, 'x')} + k when x > ${a}. If f(x) is continuous at x = ${a}, find k.`),
      conventions: ['k is a constant.'],
      hints: [`The two rules must give the same value at x = ${a}.`],
      working: [
        step('From the left', `${m} × ${a} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(left)}`),
        step('From the right', `${n * a} + k`),
        step('Equal', `k = ${num(left)} − ${n * a} = ${num(answer)}`),
      ],
      explanation: `With no break at x = ${a}, ${n * a} + k must equal ${num(left)}, so k = ${num(answer)}.`,
      answer: whole(answer),
      errors: [
        err(whole(c), 'Matched the two constants.', `The x terms differ too: at x = ${a} they are ${m * a} and ${n * a}.`, true),
        err(whole(left), `Gave the value of the first rule at x = ${a}.`, `That is f(${a}). The second rule reaches it only when ${n * a} + k = ${num(left)}.`),
        err(whole(left + n * a), 'Changed the wrong sign when solving for k.', `${n * a} + k = ${num(left)} gives k = ${num(left)} − ${n * a}.`),
        err(whole(m + c - n), 'Joined the two rules at x = 1.', `The rules meet at x = ${a}.`),
      ],
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const at = numIn(t, /continuous at x = (\d+)/);
    const left = evalExpr(between(t, 'f(x) = ', ' when'), { x: at });
    const right = evalExpr(between(t, 'and f(x) = ', ' + k'), { x: at }) + answerFigure(q);
    return near(left, right, 1e-9);
  },
};

// ---------------------------------------------------------------- c8: marginal revenue from demand

export const marginalRevenueTemplate: Template<McqQuestion> = {
  ...mcqMeta('marginal-revenue-from-demand', 'c8', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const b = rng.int(2, 6);
    const x0 = rng.step(5, 40, 5);
    const a = rng.step(120, 600, 10);
    const answer = a - 2 * b * x0;
    if (answer <= 10) return null;
    return textMcq(rng, {
      prompt: rich(`A product sells x units when its price is p = ${a} − ${b}x. Find the marginal revenue at x = ${x0}.`),
      conventions: ['All amounts are in rupees. Marginal revenue is dR/dx, where R(x) = px.'],
      hints: ['Write revenue as a function of x first, then differentiate.'],
      working: [
        step('Revenue', `R(x) = ${a}x − ${b}x²`),
        step('Differentiate', `dR/dx = ${a} − ${2 * b}x`),
        step('Substitute', `${a} − ${2 * b * x0} = ${answer}`),
      ],
      explanation: `R(x) = ${a}x − ${b}x², so dR/dx = ${a} − ${2 * b}x, which is ${answer} at x = ${x0}.`,
      correct: rs(answer),
      errors: [
        err(rs(a - b * x0), 'Gave the price, which is the average revenue.', 'R(x) = px must be differentiated; the price falls on every unit, so marginal revenue is below the price.', true),
        err(rs(a * x0 - b * x0 * x0), 'Gave the total revenue.', 'Marginal revenue is the rate of change of the total, dR/dx.'),
        err(`−${rs(b)}`, 'Differentiated the price instead of the revenue.', 'dp/dx is the slope of the demand line. Marginal revenue is dR/dx with R = px.'),
        err(rs(a - 2 * b), 'Left x out after differentiating.', `dR/dx = ${a} − ${2 * b}x, and x = ${x0} must be put in.`),
      ],
    });
  }),
  verify(q) {
    const p = between(q.prompt.text, 'p = ', '. Find');
    return near(slopeOf((x) => x * evalExpr(p, { x }), numIn(q.prompt.text, /at x = (\d+)/)), answerFigure(q));
  },
};

// ---------------------------------------------------------------- c9: where a curve rises or falls

/** Reads 'x < 2 or x > 5', '2 < x < 5' or 'x > 3' as a test on x. */
function rangeTest(s: string): (x: number) => boolean {
  const v = (t: string | undefined) => Number((t ?? '').replace('−', '-'));
  const two = /^x < (−?\d+) or x > (−?\d+)$/.exec(s);
  if (two) return (x) => x < v(two[1]) || x > v(two[2]);
  const mid = /^(−?\d+) < x < (−?\d+)$/.exec(s);
  if (mid) return (x) => x > v(mid[1]) && x < v(mid[2]);
  const one = /^x (<|>) (−?\d+)$/.exec(s);
  return (x) => (one?.[1] === '<' ? x < v(one[2]) : x > v(one?.[2]));
}

export const risingRangeTemplate: Template<McqQuestion> = {
  ...mcqMeta('where-a-curve-rises-or-falls', 'c9', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const r = rng.int(-6, 5);
    const s = r + 2 * rng.int(1, 4);
    if (r === 0 || s === 0 || r + s === 0) return null;
    const mid = (r + s) / 2;
    const text = poly([[2, 3], [-3 * (r + s), 2], [6 * r * s, 1], [rng.int(1, 20), 0]]);
    const rises = rng.bool();
    const outside = (u: number, v: number) => `x < ${num(u)} or x > ${num(v)}`;
    const inside = (u: number, v: number) => `${num(u)} < x < ${num(v)}`;
    const word = rises ? 'increasing' : 'decreasing';
    const bracket = (k: number) => (k < 0 ? `(x + ${-k})` : `(x − ${k})`);
    const [right, wrong] = rises ? [outside, inside] : [inside, outside];
    return textMcq(rng, {
      prompt: rich(`For which values of x is f(x) = ${text} ${word}?`),
      conventions: ['Give every value of x that fits.'],
      hints: [`f(x) is ${word} where f′(x) is ${rises ? 'positive' : 'negative'}.`, 'Factorise f′(x), then test one value in each part of the number line.'],
      working: [
        step('Differentiate', `f′(x) = ${poly([[6, 2], [-6 * (r + s), 1], [6 * r * s, 0]])} = 6${bracket(r)}${bracket(s)}`),
        step('Signs', `f′(x) is negative between ${num(r)} and ${num(s)}, and positive outside`),
      ],
      explanation: `f′(x) = 6${bracket(r)}${bracket(s)} is ${rises ? 'positive' : 'negative'} when ${right(r, s)}.`,
      correct: right(r, s),
      errors: [
        err(wrong(r, s), 'Reversed the sign test.', `There f′(x) is ${rises ? 'negative, so f(x) falls' : 'positive, so f(x) rises'}.`, true),
        err(right(-s, -r), 'Took the roots of f′(x) with the wrong signs.', `f′(x) = 0 at x = ${num(r)} and x = ${num(s)}.`),
        err(rises ? `x > ${num(mid)}` : `x < ${num(mid)}`, 'Used the sign of f″(x) instead of f′(x).', 'The second derivative tells how the slope changes, not whether the curve rises.'),
      ],
    });
  }),
  verify(q) {
    const f = between(q.prompt.text, 'f(x) = ', q.prompt.text.includes(' increasing?') ? ' increasing?' : ' decreasing?');
    const sign = q.prompt.text.includes(' increasing?') ? 1 : -1;
    const test = rangeTest(answerText(q));
    for (let x = -12.25; x <= 12.25; x += 0.5) {
      const slope = slopeOf((v) => evalExpr(f, { x: v }), x);
      if (sign * slope > 0 !== test(x)) return false;
    }
    return true;
  },
};

/**
 * More Q03 templates: solving by square roots and with a leading coefficient (c6), the other root
 * (c8), word problems (c10), and equations that turn into a quadratic (c11). Each verify puts the
 * offered values back into the printed equation or story.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { Fraction } from '@/engine/math/fraction';
import type { Template } from '../api';
import {
  SQUARE_ROOT,
  WHOLE_ANSWER,
  eitherRoot,
  equationsIn,
  err,
  holds,
  mcqMeta,
  nonZero,
  person,
  poly,
  quadraticOf,
  realRoots,
  show,
  signed,
  slipMcq,
  valuesIn,
  withRetries,
  type McqBody,
} from './Q03.shared';

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const grouped = (v: number) => v.toLocaleString('en-IN');
const same = (a: number[], b: number[]) => {
  const [p, q] = [[...a].sort((m, n) => m - n), [...b].sort((m, n) => m - n)];
  return p.length === q.length && p.every((v, i) => Math.abs(v - (q[i] ?? NaN)) < 1e-9);
};
/** True when an option lists exactly the real roots of the printed equation. */
const isRootSet = (equation: string, option: string) => same(valuesIn(option), realRoots(...quadraticOf(equation)));
const onlyRootSet = (q: McqQuestion) => {
  const [eq = ''] = equationsIn(q.prompt.text);
  return q.options.every((o) => isRootSet(eq, o.text) === (o.id === q.answer));
};

// ---------------------------------------------------------------- c6: by square roots

export const pureQuadraticTemplate: Template<McqQuestion> = {
  ...mcqMeta('square-root-method', 'c6', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const m = rng.int(2, 12);
    if (rng.bool()) {
      const a = rng.int(2, 9);
      const equation = `${a}x² − ${a * m * m} = 0`;
      return slipMcq(
        rng,
        {
          prompt: rich(rng.pick([`Solve for x: ${equation}.`, `What are the roots of ${equation}?`])),
          conventions: [],
          hints: ['There is no x term, so find x² first.', 'Every positive number has two square roots.'],
          working: [
            { title: 'Find x²', text: `x² = ${a * m * m} ÷ ${a} = ${m * m}` },
            { title: 'Square roots', text: `x = ${m} or x = −${m}` },
          ],
          explanation: `x² = ${m * m}, and both ${m} and −${m} square to ${m * m}.`,
          correct: eitherRoot(-m, m),
          errors: [
            err(`x = ${m} only`, 'Kept only the positive square root.', `(−${m})² is ${m * m} as well.`, true),
            err(eitherRoot(-m * m, m * m), 'Stopped at the value of x².', `${m * m} is x², so x is its square root.`),
            err(eitherRoot(-a * m, a * m), `Multiplied by ${a} instead of dividing.`, `${a}x² = ${a * m * m} gives x² = ${m * m}.`),
          ],
        },
        (o) => isRootSet(equation, o),
      );
    }
    const p = nonZero(rng, 9);
    if (p === m || p === -m) return null;
    const equation = `(${poly([1, -p])})² = ${m * m}`;
    return slipMcq(
      rng,
      {
        prompt: rich(rng.pick([`Solve for x: ${equation}.`, `Which values of x satisfy ${equation}?`])),
        conventions: [],
        hints: ['Take the square root of both sides.', `The bracket can be ${m} or −${m}.`],
        working: [
          { title: 'Square roots', text: `${poly([1, -p])} = ${m} or ${poly([1, -p])} = −${m}` },
          { title: 'Solve each', text: `x = ${signed(p + m)} or x = ${signed(p - m)}` },
        ],
        explanation: `The bracket is ${m} when x = ${signed(p + m)} and −${m} when x = ${signed(p - m)}; both squares are ${m * m}.`,
        correct: eitherRoot(p + m, p - m),
        errors: [
          err(`x = ${signed(p + m)} only`, 'Kept only the positive square root.', `The bracket can also be −${m}, which gives x = ${signed(p - m)}.`, true),
          err(eitherRoot(-p + m, -p - m), 'Moved the number in the bracket across with the wrong sign.', `${poly([1, -p])} = ${m} gives x = ${m} ${p > 0 ? '+' : '−'} ${Math.abs(p)}.`),
          err(eitherRoot(p + m * m, p - m * m), `Did not take the square root of ${m * m}.`, `The bracket is ${m} or −${m}, not ${m * m}.`),
        ],
      },
      (o) => isRootSet(equation, o),
    );
  }, 20),
  verify: onlyRootSet,
};

// ---------------------------------------------------------------- c6: a leading coefficient

export const leadingCoefficientTemplate: Template<McqQuestion> = {
  ...mcqMeta('roots-with-coefficient', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    // (dx − n)(x − q) = dx² − (n + dq)x + nq
    const d = rng.int(2, 5);
    const n = nonZero(rng, 9);
    const q = nonZero(rng, 7);
    if (gcd(n, d) !== 1 || n === d * q) return null;
    const [b, c] = [-(n + d * q), n * q];
    if (b === 0) return null;
    const equation = `${poly([d, b, c])} = 0`;
    const D = b * b - 4 * d * c;
    const s = Math.sqrt(D);
    return slipMcq(
      rng,
      {
        prompt: rich(rng.pick([`Solve for x: ${equation}.`, `What are the roots of ${equation}?`])),
        conventions: [],
        hints: ['Use x = (−b ± √(b² − 4ac)) ÷ 2a, or split the middle term.', `a = ${d}, b = ${signed(b)} and c = ${signed(c)}.`],
        working: [
          { title: 'Discriminant', text: `b² − 4ac = ${b * b} ${c > 0 ? '−' : '+'} ${Math.abs(4 * d * c)} = ${D}, whose square root is ${s}` },
          { title: 'Formula', text: `x = (${signed(-b)} ± ${s}) ÷ ${2 * d}` },
          { title: 'Roots', text: eitherRoot(new Fraction(-b - s, 2 * d), new Fraction(-b + s, 2 * d)) },
        ],
        explanation: `The factors are (${poly([d, -n])})(${poly([1, -q])}), so x = ${show(n, d)} or x = ${signed(q)}.`,
        correct: eitherRoot(new Fraction(n, d), q),
        errors: [
          err(eitherRoot(new Fraction(-n, d), -q), 'Used b instead of −b in the formula.', `−b is ${signed(-b)} here, so the roots add up to ${show(-b, d)}.`, true),
          err(eitherRoot(new Fraction(2 * n, d), 2 * q), 'Divided by a instead of 2a.', `The formula divides by 2 × ${d} = ${2 * d}.`),
          err(eitherRoot(n, d * q), `Left out the division by the coefficient of x².`, `The roots multiply to c/a = ${show(c, d)}, not to ${signed(c * d)}.`),
          err(eitherRoot(new Fraction(d, n), q), 'Turned one root upside down.', `${poly([d, -n])} = 0 gives x = ${show(n, d)}.`),
        ],
      },
      (o) => isRootSet(equation, o),
    );
  }, 40),
  verify: onlyRootSet,
};

// ---------------------------------------------------------------- c8: the other root

export const otherRootTemplate: Template<McqQuestion> = {
  ...mcqMeta('the-other-root', 'c8', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const p = nonZero(rng, 9);
    const q = nonZero(rng, 12);
    if (p === q || p === -q || p + q === 0) return null;
    const hideC = rng.bool();
    const [b, c] = [-(p + q), p * q];
    const bText = `${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`;
    const eq = hideC ? `x² ${bText} + k = 0` : `x² + kx ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0`;
    const errors = hideC
      ? [
          err(signed(-(p + q) - p), 'Took the sum of the roots as b, not −b.', `The sum of the roots is −b/a = ${signed(p + q)}.`, true),
          err(signed(p + q), 'Gave the sum of the roots.', `${signed(p + q)} is both roots together; take away the known root ${signed(p)}.`),
          err(signed(p + q + p), 'Added the known root to the sum.', `The other root is ${signed(p + q)} − (${signed(p)}).`),
          err(signed(-q), 'Changed the sign of the answer.', `The two roots must add up to ${signed(p + q)}.`),
        ]
      : [
          err(signed(-q), 'Changed the sign of the answer.', `The two roots must multiply to ${signed(p * q)}.`, true),
          err(signed(p * q), 'Gave the product of the roots.', `${signed(p * q)} is both roots multiplied; divide by the known root ${signed(p)}.`),
          err(signed(p * q - p), 'Subtracted the known root from the constant term.', 'The constant term is the product of the roots, so divide.'),
          err(signed(p * q + p), 'Added the known root to the constant term.', 'The constant term is the product of the roots, so divide.'),
        ];
    return slipMcq(
      rng,
      {
        prompt: rich(`One root of ${eq} is ${signed(p)}. What is the other root?`),
        conventions: ['k is a constant.'],
        hints: ['Sum of the roots = −b/a; product of the roots = c/a.', hideC ? 'The x term is known, so use the sum.' : 'The constant term is known, so use the product.'],
        working: hideC
          ? [
              { title: 'Sum', text: `−b/a = ${signed(p + q)}` },
              { title: 'Other root', text: `${signed(p + q)} − (${signed(p)}) = ${signed(q)}` },
            ]
          : [
              { title: 'Product', text: `c/a = ${signed(p * q)}` },
              { title: 'Other root', text: `${signed(p * q)} ÷ (${signed(p)}) = ${signed(q)}` },
            ],
        explanation: hideC ? `The roots add up to ${signed(p + q)}, so the other is ${signed(q)}.` : `The roots multiply to ${signed(p * q)}, so the other is ${signed(q)}.`,
        correct: signed(q),
        errors,
      },
      (o) => valuesIn(o)[0] === q,
    );
  }, 40),
  verify(q) {
    const [eq = ''] = equationsIn(q.prompt.text);
    const known = valuesIn(/is ([−\d]+)\. What/.exec(q.prompt.text)?.[1] ?? '')[0] ?? NaN;
    // Find k from the known root, then put each option into the equation.
    const at = (x: number, k: number) => holds(eq, { x, k });
    const k = Array.from({ length: 501 }, (_, i) => i - 250).find((v) => at(known, v));
    if (k === undefined) return false;
    return q.options.every((o) => {
      const v = valuesIn(o.text)[0] ?? NaN;
      return (v !== known && at(v, k)) === (o.id === q.answer);
    });
  },
};

// ---------------------------------------------------------------- c10: two numbers

export const twoNumbersTemplate: Template<McqQuestion> = {
  ...mcqMeta('two-numbers', 'c10', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const small = rng.int(3, 20);
    const gap = rng.int(1, 9);
    const large = small + gap;
    const product = small * large;
    const kind = gap === 1 ? 'consecutive' : 'differ';
    const askLarge = rng.bool();
    const who = person(rng);
    const facts = kind === 'consecutive' ? `The product of two consecutive positive whole numbers is ${product}.` : rng.pick([`Two positive whole numbers differ by ${gap}, and their product is ${product}.`, `${who} thinks of two positive whole numbers. One is ${gap} more than the other, and their product is ${product}.`]);
    const [answer, other] = askLarge ? [large, small] : [small, large];
    return slipMcq(
      rng,
      {
        prompt: rich(`${facts} What is the ${askLarge ? 'larger' : 'smaller'} number?`),
        conventions: [],
        hints: [`Call the smaller number x; the larger is x + ${gap}.`, 'Their product gives a quadratic. Reject the negative root.'],
        working: [
          { title: 'Equation', text: `x(x + ${gap}) = ${product}, so ${poly([1, gap, -product])} = 0` },
          { title: 'Factors', text: `(x − ${small})(x + ${large}) = 0, so x = ${small}` },
          { title: 'Numbers', text: `${small} and ${large}` },
        ],
        explanation: `${small} × ${large} = ${product} and ${large} − ${small} = ${gap}, so the ${askLarge ? 'larger' : 'smaller'} is ${answer}.`,
        correct: show(answer),
        errors: [
          err(show(other), `Gave the ${askLarge ? 'smaller' : 'larger'} number.`, `The question asks for the ${askLarge ? 'larger' : 'smaller'} one, ${answer}.`, true),
          err(show(small + large), 'Added the two numbers.', `${small} + ${large} is not one of the numbers.`),
          err(show(askLarge ? large + gap : small - gap > 0 ? small - gap : small + 2 * gap), `${askLarge || small - gap <= 0 ? 'Added' : 'Took away'} the difference once too often.`, `The numbers are ${small} and ${large}; check that they multiply to ${product}.`),
          err(show(answer + 1), 'Settled on a number near the square root of the product without checking.', `${answer + 1} does not divide into ${product} with the right partner.`),
        ],
      },
      (o) => valuesIn(o)[0] === answer,
    );
  }, 30),
  verify(q) {
    const t = q.prompt.text;
    const v = valuesIn(t);
    const [gap, product] = /consecutive/.test(t) ? [1, v[0] ?? NaN] : [v[0] ?? NaN, v[1] ?? NaN];
    const want = Array.from({ length: 60 }, (_, i) => i + 1).find((x) => x * (x + gap) === product) ?? NaN;
    return q.options.every((o) => (valuesIn(o.text)[0] === (/larger number/.test(t) ? want + gap : want)) === (o.id === q.answer));
  },
};

// ---------------------------------------------------------------- c10: buying at a lower price

export const lotPriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('more-for-the-same-money', 'c10', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const price = rng.int(4, 40) * 5;
    const cut = rng.pick([2, 4, 5, 10, 15, 20]);
    if (cut >= price * 0.6) return null;
    // money/(price − cut) − money/price = extra
    const extra = rng.int(2, 12);
    const money = (extra * price * (price - cut)) / cut;
    if (!Number.isInteger(money) || money < 300 || money > 60000 || money % price !== 0) return null;
    const thing = rng.pick(['notebooks', 'steel tumblers', 'cotton towels', 'plant pots', 'umbrellas']);
    const rs = (v: number) => (Number.isInteger(v) && v > 0 ? `₹ ${grouped(v)}` : '');
    const n = money / price;
    return slipMcq(
      rng,
      {
        prompt: rich(`${person(rng)} spends ₹ ${grouped(money)} on ${thing}, all at one price. If each had cost ₹ ${cut} less, the same money would have bought ${extra} more. What was the price of each?`),
        conventions: [WHOLE_ANSWER],
        hints: [`At price x the money buys ${grouped(money)}/x; at x − ${cut} it buys ${grouped(money)}/(x − ${cut}).`, `The second is ${extra} more than the first.`],
        working: [
          { title: 'Equation', text: `${grouped(money)}/(x − ${cut}) − ${grouped(money)}/x = ${extra}` },
          { title: 'Quadratic', text: `${grouped(money)} × ${cut} = ${extra}x(x − ${cut}), so x² − ${cut}x − ${grouped((money * cut) / extra)} = 0` },
          { title: 'Roots', text: `(x − ${price})(x + ${price - cut}) = 0; a price cannot be negative, so x = ${price}` },
        ],
        explanation: `At ₹ ${price} the money buys ${n}; at ₹ ${price - cut} it buys ${n + extra}, which is ${extra} more.`,
        correct: rs(price),
        errors: [
          err(rs(price - cut), 'Gave the lower price.', `₹ ${price - cut} is the price after the cut; x is the price paid.`, true),
          err(rs(price + cut), `Added ₹ ${cut} at the end.`, `x is already the price paid, ₹ ${price}.`),
          err(rs(money / extra), 'Divided the money by the extra number bought.', `${extra} is only the increase in the number bought.`),
          err(rs(extra * cut), 'Multiplied the extra number by the cut in price.', 'That is not a price: the equation compares two numbers bought.'),
          err(rs(price - 2 * cut), `Took ₹ ${cut} off twice.`, 'Put the answer back into the story to check it.'),
        ],
      },
      (o) => {
        const x = valuesIn(o.replace(/,/g, ''))[0] ?? NaN;
        return Math.abs(money / (x - cut) - money / x - extra) < 1e-9;
      },
    );
  }, 200),
  verify(q) {
    const [money = NaN, cut = NaN, extra = NaN] = valuesIn(q.prompt.text.replace(/,(?=\d)/g, ''));
    const [, x = NaN] = realRoots(1, -cut, (-money * cut) / extra);
    return q.options.every((o) => (Math.abs((valuesIn(o.text.replace(/,/g, ''))[0] ?? NaN) - x) < 1e-9) === (o.id === q.answer));
  },
};

// ---------------------------------------------------------------- c11: a fourth power

export const fourthPowerTemplate: Template<McqQuestion> = {
  ...mcqMeta('fourth-power', 'c11', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const p = rng.int(1, 6);
    const q = rng.int(p + 1, 8);
    if (p === 1 && q === 3) return null;
    const [m, n] = [p * p, q * q];
    const equation = `x^4 − ${m + n}x² + ${m * n} = 0`;
    const positive = (a: number, b: number) => `${a} and ${b}`;
    return slipMcq(
      rng,
      {
        prompt: rich(`What are the positive roots of ${equation}?`),
        conventions: ['x^4 means x raised to the power 4.'],
        hints: ['x^4 is (x²)². Put u = x².', 'After finding u, take square roots to get back to x.'],
        working: [
          { title: 'Substitute', text: `u² − ${m + n}u + ${m * n} = 0` },
          { title: 'Roots in u', text: `(u − ${m})(u − ${n}) = 0, so u = ${m} or u = ${n}` },
          { title: 'Back to x', text: `x² = ${m} gives x = ±${p}; x² = ${n} gives x = ±${q}` },
        ],
        explanation: `The equation has four roots, ±${p} and ±${q}; the positive ones are ${p} and ${q}.`,
        correct: positive(p, q),
        errors: [
          err(positive(m, n), 'Stopped at the values of x².', `${m} and ${n} are values of u = x², so take their square roots.`, true),
          err(positive(m * m, n * n), 'Squared the values of u instead of taking square roots.', `x² = ${n} gives x = ${q}.`),
          err(positive(p, n), 'Took the square root of one value only.', `Both ${m} and ${n} are values of x².`),
          err(positive(2 * p, 2 * q), 'Doubled the square roots.', `${q} × ${q} = ${n}, so the root is ${q}.`),
        ],
      },
      (o) => same(valuesIn(o), [p, q]),
    );
  }, 20),
  verify(q) {
    const m = /x\^4 − (\d+)x² \+ (\d+) = 0/.exec(q.prompt.text);
    const f = (x: number) => x ** 4 - Number(m?.[1]) * x * x + Number(m?.[2]);
    return q.options.every((o) => (new Set(valuesIn(o.text)).size === 2 && valuesIn(o.text).every((x) => f(x) === 0)) === (o.id === q.answer));
  },
};

// ---------------------------------------------------------------- c11: a root inside a root, for ever

export const nestedRootTemplate: Template<McqQuestion> = {
  ...mcqMeta('nested-roots', 'c11', 'medium'),
  generate(rng): McqBody | null {
    const k = rng.int(3, 15);
    const plus = rng.bool();
    if (plus && k === 3) return null;
    const n = plus ? k * (k - 1) : k * (k + 1);
    const sign = plus ? '+' : '−';
    const other = plus ? k - 1 : k + 1;
    const line = `√(${n} ${sign} √(${n} ${sign} √(${n} ${sign} …)))`;
    return slipMcq(
      rng,
      {
        prompt: rich(rng.pick([`What is the value of ${line}, where the pattern goes on for ever?`, `If x = ${line}, with the pattern going on for ever, what is x?`])),
        conventions: [SQUARE_ROOT],
        hints: ['What stands inside the first root contains the whole expression again.', `So x² = ${n} ${sign} x.`],
        working: [
          { title: 'Square', text: `x² = ${n} ${sign} x, so x² ${plus ? '−' : '+'} x − ${n} = 0` },
          { title: 'Factors', text: `(x − ${k})(x + ${other}) = 0` },
          { title: 'Keep the positive root', text: `x is a square root, so x = ${k}` },
        ],
        explanation: `x = ${k} fits: ${k}² = ${k * k}, and ${n} ${sign} ${k} = ${k * k}.`,
        correct: show(k),
        errors: [
          err(show(other), 'Took the size of the rejected negative root.', `The roots are ${k} and −${other}; dropping the minus sign of the second does not make it a root.`, true),
          err(show(-other), 'Kept the negative root.', '√ means the positive square root, so x cannot be negative.'),
          err(show(n), 'Took the roots to cancel out and leave the number.', `x² = ${n} ${sign} x, so x is much smaller than ${n}.`),
          err(show(2 * k), 'Added the two equal parts of the expression.', `There is one unknown x, with x² = ${n} ${sign} x.`),
        ],
      },
      (o) => valuesIn(o)[0] === k,
    );
  },
  verify(q) {
    const m = /√\((\d+) ([+−]) √/.exec(q.prompt.text);
    const [n, s] = [Number(m?.[1]), m?.[2] === '−' ? -1 : 1];
    // Build the expression from the inside out until it settles.
    let x = Math.sqrt(n);
    for (let i = 0; i < 200; i++) x = Math.sqrt(n + s * x);
    return q.options.every((o) => (Math.abs((valuesIn(o.text)[0] ?? NaN) - x) < 1e-6) === (o.id === q.answer));
  },
};

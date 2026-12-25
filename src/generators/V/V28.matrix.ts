/** V28 figure templates on three securities: the matrix, a hidden correlation, the part of each holding in the risk, and additions that lower it. */
import { table } from '@/content/rich';
import { correlationMatrix, covarianceMatrix, partsOfVariance, portfolioVariance, possible, type Matrix } from '@/engine/investment/portfolio';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  PERCENT, PERCENT_1, SIGNED_2, SQUARED, SQUARED_UNIT, add, at, bare, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, keyedText, matrixTable, pairsTable, patiently, percent, pickShares, plain, rate,
  signedNumber, signedTemplate, twoMarks, within,
} from './V28.shared';

const PAIRS = [[0, 1], [0, 2], [1, 2]] as const;
const RS = [-0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7] as const;
const WEIGHTS = [[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.3, 0.5, 0.2], [0.2, 0.5, 0.3], [0.4, 0.35, 0.25], [0.6, 0.2, 0.2], [0.25, 0.25, 0.5], [0.3, 0.3, 0.4]] as const;
const cell = (m: Matrix, i: number, j: number): number => (m[i] as readonly number[])[j] as number;

interface Three {
  names: string[];
  w: readonly number[];
  sd: number[];
  r: number[];
  m: number[][];
  variance: number;
  /** The three squares, then the three joint terms, each with its factor 2. */
  squares: number[];
  joint: number[];
}
function drawThree(rng: Rng): Three | null {
  const sd = [rng.int(8, 20), rng.int(12, 30), rng.int(18, 36)];
  const r = [rng.pick(RS), rng.pick(RS), rng.pick(RS)];
  const w = rng.pick(WEIGHTS);
  const m = covarianceMatrix(sd, correlationMatrix(3, r));
  if (new Set(sd).size < 3 || new Set(r).size < 3 || !possible(m)) return null;
  return {
    names: pickShares(rng, 3), w, sd, r, m, variance: portfolioVariance(w, m),
    squares: w.map((x, i) => (x * at(sd, i)) ** 2),
    joint: PAIRS.map(([i, j]) => 2 * at(w, i) * at(w, j) * cell(m, i, j)),
  };
}
/** Reads weights, risks and correlations from a table of holdings and a table of pairs. */
const readThree = (q: Parameters<typeof columnOf>[0]) => ({ w: columnOf(q, 1).map((x) => x / 100), sd: columnOf(q, 2), r: columnOf(q, 1, 1) });
const holdings = (t: Three) => table(['Share', 'Weight', 'Standard deviation'], t.names.map((x, i) => [x, percent(at(t.w, i)), rate(at(t.sd, i))]));
const jointText = (t: Three, i: number): string => {
  const [a, b] = at(PAIRS, i);
  return `2 × ${plain(at(t.w, a))} × ${plain(at(t.w, b))} × ${bare(at(t.r, i))} × ${at(t.sd, a)} × ${at(t.sd, b)} = ${plain(at(t.joint, i), 2)}`;
};

const equalThree = figureTemplate({
  id: 'V28.variance-of-three-equal-holdings',
  conceptId: 'c3',
  difficulty: 'easy',
  format: SQUARED,
  build: patiently((rng) => {
    const t = drawThree(rng);
    if (!t) return null;
    const m = t.m.map((r) => r.map((x) => Math.round(x)));
    const diagonal = add([0, 1, 2].map((i) => cell(m, i, i)));
    const above = add(PAIRS.map(([i, j]) => cell(m, i, j)));
    const answer = (diagonal + 2 * above) / 9;
    if (answer < 20 || Math.abs(above) < 60) return null;
    return {
      text: 'One third of a portfolio is in each of three shares. What is the variance of its return?',
      tables: [matrixTable(t.names, m)],
      hints: ['How many cells does the table have, and which weight goes with each?', 'Every covariance stands in the table twice, and it counts twice.'],
      working: [
        { title: 'Sum of all nine cells', text: `${m.map((r) => r.map((x) => bare(x)).join(' + ')).join(' + ')} = ${plain(diagonal + 2 * above)}` },
        { title: 'Variance', text: `${plain(diagonal + 2 * above)} × ⅓ × ⅓ = ${plain(answer, 2)}` },
      ],
      explanation: `With equal weights each cell counts with ⅓ × ⅓ = one ninth. The variance is ${plain(answer, 1)}, and the standard deviation ${rate(Math.sqrt(answer))}.`,
      answer,
      errors: keyed(rng, [
        err(diagonal / 9, 'Added up the three variances alone.', 'The six covariances are part of the risk as well.'),
        err((diagonal + above) / 9, 'Counted each covariance once.', 'The pair P and Q stands in two cells, as P with Q and as Q with P.'),
        err((diagonal + 2 * above) / 3, 'Took one third of the sum.', 'Each cell is multiplied by two weights, so by one ninth.'),
        err(diagonal / 3, 'Took the average of the three variances.', 'Spreading the money changes the variance. It is not an average.'),
      ], 2),
    };
  }),
  check: (q) => {
    const m = [1, 2, 3].map((i) => columnOf(q, i));
    return add(m.flat()) / 9;
  },
});

const riskOfThree = figureTemplate({
  id: 'V28.risk-of-three-securities',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const t = drawThree(rng);
    if (!t || !t.r.some((x) => x < 0) || Math.abs(add(t.joint)) < 5) return null;
    const answer = Math.sqrt(t.variance);
    return {
      text: 'What is the standard deviation of the return of this portfolio of three shares?',
      tables: [holdings(t), pairsTable(t.names, t.r)],
      conventions: [SQUARED_UNIT],
      hints: ['Three squares and three joint terms.', 'A joint term is 2 × both weights × the correlation × both standard deviations. A correlation below nil makes it negative.'],
      working: [
        { title: 'Squares', text: t.squares.map((x, i) => `(${plain(at(t.w, i))} × ${at(t.sd, i)})² = ${plain(x, 2)}`).join('; ') },
        { title: 'Joint terms', text: [0, 1, 2].map((i) => jointText(t, i)).join('; ') },
        { title: 'Variance', text: `${plain(add(t.squares), 2)} ${add(t.joint) < 0 ? '−' : '+'} ${plain(Math.abs(add(t.joint)), 2)} = ${plain(t.variance, 2)}` },
        { title: 'Standard deviation', text: `√${plain(t.variance, 2)} = ${rate(answer)}` },
      ],
      explanation: `The portfolio has a risk of ${rate(answer)}. The average of the three risks, by weight, would be ${rate(add(t.w.map((x, i) => x * at(t.sd, i))))}. The gap is what spreading has removed.`,
      answer,
      errors: keyed(rng, [
        err(add(t.w.map((x, i) => x * at(t.sd, i))), 'Averaged the three standard deviations by weight.', 'This would be right only if every pair moved in perfect step.'),
        err(Math.sqrt(add(t.squares)), 'Left out the joint terms.', 'Shares that move together add risk, and shares that move apart remove some.'),
        err(Math.sqrt(add(t.squares) + add(t.joint.map(Math.abs))), 'Dropped the minus sign of a correlation.', 'A correlation below nil lowers the risk.'),
        err(Math.sqrt(Math.max(0, add(t.squares) + add(t.joint) / 2)), 'Forgot the 2 in the joint terms.', 'Each pair stands twice in the matrix.'),
      ], 2),
    };
  }),
  check: (q) => {
    const { w, sd, r } = readThree(q);
    const x = w.map((v, i) => v * at(sd, i));
    let v = add(x.map((a) => a * a));
    PAIRS.forEach(([i, j], k) => { v += 2 * at(x, i) * at(x, j) * at(r, k); });
    return Math.sqrt(v);
  },
});

const hiddenCorrelation = signedTemplate({
  id: 'V28.correlation-behind-the-risk-of-three',
  conceptId: 'c3',
  difficulty: 'complex',
  format: SIGNED_2,
  build: patiently((rng) => {
    const t = drawThree(rng);
    if (!t || Math.abs(at(t.joint, 0) + at(t.joint, 1)) < 8) return null;
    const answer = at(t.r, 2);
    const unit = 2 * at(t.w, 1) * at(t.w, 2) * at(t.sd, 1) * at(t.sd, 2);
    const known = add(t.squares) + at(t.joint, 0) + at(t.joint, 1);
    const [a, b, c] = t.names as [string, string, string];
    return {
      text: `The variance of the return of a portfolio of three shares is ${plain(t.variance)} in percent squared. The correlation between ${b} and ${c} has been lost. What was it?`,
      tables: [holdings(t), table(['Pair', 'Correlation'], [[`${a} and ${b}`, plain(at(t.r, 0))], [`${a} and ${c}`, plain(at(t.r, 1))], [`${b} and ${c}`, 'Lost']])],
      conventions: [SQUARED_UNIT],
      hints: ['Take from the variance all that you can work out.', 'What is left is one joint term with an unknown correlation.'],
      working: [
        { title: 'Squares', text: `${t.squares.map((x) => plain(x, 2)).join(' + ')} = ${plain(add(t.squares), 4)}` },
        { title: 'Known joint terms', text: `${jointText(t, 0)}; ${jointText(t, 1)}` },
        { title: 'Left for the last pair', text: `${plain(t.variance)} − ${bare(known)} = ${plain(t.variance - known)}` },
        { title: 'Correlation', text: `${plain(t.variance - known)} ÷ (2 × ${plain(at(t.w, 1))} × ${plain(at(t.w, 2))} × ${at(t.sd, 1)} × ${at(t.sd, 2)}) = ${plain(answer)}` },
      ],
      explanation: `The last joint term must be ${plain(t.variance - known, 2)}, and this needs a correlation of ${plain(answer)}.`,
      answer,
      errors: keyed(rng, within([
        err(2 * answer, 'Forgot the 2 in the last joint term.', 'Each pair stands twice in the matrix.'),
        err((t.variance - add(t.squares)) / unit, 'Left the two known joint terms in.', 'They have to be taken off before the last pair is looked at.'),
        err((t.variance - add(t.squares) - (at(t.joint, 0) + at(t.joint, 1)) / 2) / unit, 'Counted the two known pairs once.', 'Each of them stands twice in the matrix.'),
        err((t.variance - add(t.squares) - Math.abs(at(t.joint, 0)) - Math.abs(at(t.joint, 1))) / unit, 'Dropped a minus sign among the known pairs.', 'A correlation below nil gives a joint term below nil.'),
        err(-answer, 'Turned the last difference round.', 'The known terms are taken from the variance, and not the other way.'),
      ], -1, 1), 2),
    };
  }),
  check: (q) => {
    const { w, sd, r } = readThree(q);
    const x = w.map((v, i) => v * at(sd, i));
    const left = grab(q, /three shares is ([\d.]+) in/) - add(x.map((a) => a * a)) - 2 * at(x, 0) * (at(x, 1) * at(r, 0) + at(x, 2) * at(r, 1));
    return left / (2 * at(x, 1) * at(x, 2));
  },
});

const partOfRisk = figureTemplate({
  id: 'V28.part-of-one-holding-in-the-risk',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_1,
  build: patiently((rng) => {
    const t = drawThree(rng);
    if (!t) return null;
    const k = rng.int(0, 2);
    const parts = partsOfVariance(t.w, t.m);
    const answer = (at(parts, k) / t.variance) * 100;
    if (answer < 8 || answer > 90 || Math.abs(answer - at(t.w, k) * 100) < 4 || rate(answer, 1) !== rate((at(parts, k) / roundTo(t.variance, 2)) * 100, 1)) return null;
    const row = [0, 1, 2].map((j) => at(t.w, k) * at(t.w, j) * cell(t.m, k, j));
    const mean = add(t.w.map((x, i) => x * at(t.sd, i)));
    return {
      text: `The variance of this portfolio is ${plain(t.variance, 2)}. What percentage of it comes from the holding of ${at(t.names, k)}?`,
      tables: [table(['Share', 'Weight'], t.names.map((x, i) => [x, percent(at(t.w, i))])), matrixTable(t.names, t.m)],
      conventions: ['A holding brings its weight × its covariance with the whole portfolio. A joint term of two shares is thus split evenly between them.'],
      hints: ['One row of the table belongs to this share. Multiply each cell by both weights.', 'The three parts of all shares add up to the variance.'],
      working: [
        { title: 'Cells of this row, with both weights', text: row.map((x, j) => `${plain(at(t.w, k))} × ${plain(at(t.w, j))} × ${bare(cell(t.m, k, j))} = ${plain(x, 2)}`).join('; ') },
        { title: 'Sum of the row', text: plain(add(row), 2) },
        { title: 'Part of the variance', text: `${plain(add(row), 2)} ÷ ${plain(t.variance, 2)} = ${rate(answer, 1)}` },
      ],
      explanation: `The holding is ${percent(at(t.w, k))} of the money but ${rate(answer, 1)} of the risk.`,
      answer,
      errors: keyed(rng, [
        err(at(t.w, k) * 100, 'Took the part of the money for the part of the risk.', 'Shares with a high risk or a close tie to the others bring more risk than money.'),
        err((at(t.squares, k) / t.variance) * 100, 'Took the variance of the share alone.', 'What the share does together with the others belongs to it as well.'),
        err(((at(t.w, k) * at(t.sd, k)) / mean) * 100, 'Compared standard deviations.', 'This leaves out how the shares move together.'),
        err((at(t.squares, k) / add(t.squares)) * 100, 'Compared the three squares.', 'This leaves out the covariances.'),
        err(((2 * add(row) - at(t.squares, k)) / t.variance) * 100, 'Gave the joint terms wholly to this share.', 'Each pair is shared by two holdings.'),
      ].filter((e) => e.value <= 100), 2),
    };
  }),
  check: (q) => {
    const w = columnOf(q, 1).map((x) => x / 100);
    const m = [0, 1, 2].map((i) => (q.prompt.tables?.[1]?.rows[i] ?? []).slice(1).map(signedNumber));
    const k = (q.prompt.tables?.[0]?.rows ?? []).findIndex((r) => q.prompt.text.includes(`holding of ${r[0]}?`));
    const parts = m.map((r, i) => at(w, i) * r.reduce((s, x, j) => s + x * at(w, j), 0));
    return (at(parts, k) / add(parts)) * 100;
  },
});

const additionThatHelps = computedTextTemplate({
  id: 'V28.addition-that-lowers-the-risk',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const own = rng.int(11, 14);
    const names = pickShares(rng, 4);
    // The right one, the one with the lowest risk, the one with the lowest correlation, and any other.
    const r0 = rng.pick([0.35, 0.4, 0.45, 0.5]);
    const sd = [rng.int(19, 27), rng.int(own + 2, own + 4), rng.int(48, 62), rng.int(28, 40)];
    const r = [r0, rng.pick([0.94, 0.95, 0.96]), roundTo(r0 - 0.1, 2), rng.pick([0.6, 0.7, 0.75, 0.8])];
    const pull = sd.map((s, i) => s * at(r, i));
    if (at(pull, 0) > own - 1.2 || pull.slice(1).some((x) => x < own + 0.8)) return null;
    const order = rng.shuffle([0, 1, 2, 3]);
    const name = (i: number) => names[i] as string;
    return {
      text: `A portfolio has a standard deviation of ${own}%. Its manager will sell a small, even part of everything and put the money into one of four new shares. With which of them does the risk of the portfolio **fall**?`,
      tables: [table(['Share', 'Standard deviation', 'Correlation with the portfolio'], order.map((i) => [name(i), `${at(sd, i)}%`, plain(at(r, i))]))],
      conventions: ['Only a very small part of the money is moved.'],
      hints: ['What counts is the covariance of the new share with the portfolio.', 'Compare correlation × risk of the share with the risk of the portfolio.'],
      working: [
        { title: 'Rule', text: `A small addition lowers the risk if correlation × its risk is below ${own}%` },
        { title: 'The four shares', text: order.map((i) => `${name(i)}: ${plain(at(r, i))} × ${at(sd, i)} = ${plain(at(pull, i), 2)}`).join('; ') },
      ],
      explanation: `Only ${name(0)} stays below ${own}. It is riskier than the portfolio when held alone, but it moves so loosely with it that a small dose calms the whole.`,
      correct: name(0),
      errors: keyedText(rng, [
        err(name(1), 'Took the share with the lowest risk of its own.', `It moves almost in step with the portfolio: ${plain(at(r, 1))} × ${at(sd, 1)} = ${plain(at(pull, 1), 2)}, above ${own}.`),
        err(name(2), 'Looked at how loosely it moves with the portfolio, but not at how widely it swings.', `${plain(at(r, 2))} × ${at(sd, 2)} = ${plain(at(pull, 2), 2)}, above ${own}.`),
        err(name(3), 'Chose without working out the product.', `${plain(at(r, 3))} × ${at(sd, 3)} = ${plain(at(pull, 3), 2)}, above ${own}.`),
      ], 2),
    };
  }),
  check: (q) => {
    const own = grab(q, /deviation of (\d+)%/);
    const [s, r] = [columnOf(q, 1), columnOf(q, 2)];
    // Put 1% of the money into each share and see whether the variance falls.
    const v = (i: number) => (0.99 * own) ** 2 + (0.01 * at(s, i)) ** 2 + 2 * 0.99 * 0.01 * at(r, i) * own * at(s, i);
    const good = [0, 1, 2, 3].filter((i) => v(i) < own * own);
    return good.length === 1 ? (q.prompt.tables?.[0]?.rows[at(good, 0)]?.[0] ?? '') : '';
  },
});

export const matrixTemplates: Template[] = [equalThree, riskOfThree, hiddenCorrelation, partOfRisk, additionThatHelps].map((t) => twoMarks(t as Template));

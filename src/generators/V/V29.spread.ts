/** V29 figure templates on equal weights: the risk that is left, its floor, the holdings needed, and the correlation behind it. */
import { equalSpreadVariance, holdingsNeeded } from '@/engine/investment/portfolio';
import type { Template } from '../api';
import { COUNT, PERCENT, SIGNED_2, SQUARED, err, figureTemplate, grab, keyed, patiently, plain, rate, signedTemplate, twoMarks, within } from './V28.shared';

const EQUAL = 'The fund puts the same amount into each share.';

const spread = figureTemplate({
  id: 'V29.variance-of-an-equal-spread',
  conceptId: 'c1',
  difficulty: 'easy',
  format: SQUARED,
  build: patiently((rng) => {
    const n = rng.pick([5, 8, 10, 12, 15, 20]);
    const v = rng.int(12, 45) * 20;
    const c = Math.round((v * rng.int(15, 45)) / 100);
    const answer = equalSpreadVariance(n, v, c);
    return {
      text: `A fund holds ${n} shares. The average of their variances is ${v}, and the average covariance between two of them is ${c}. What is the variance of the fund?`,
      conventions: [EQUAL],
      hints: [`The matrix has ${n * n} cells. How many of them hold a variance?`, 'Give each average its part of the cells.'],
      working: [
        { title: 'Part of the variances', text: `${plain(v)} ÷ ${n} = ${plain(v / n, 2)}` },
        { title: 'Part of the covariances', text: `${c} × (1 − 1 ÷ ${n}) = ${plain(c * (1 - 1 / n), 2)}` },
        { title: 'Variance', text: `${plain(v / n, 2)} + ${plain(c * (1 - 1 / n), 2)} = ${plain(answer, 2)}` },
      ],
      explanation: `The variance is ${plain(answer, 1)}. Of the ${n * n} cells, ${n} hold variances and ${n * (n - 1)} hold covariances, and each cell counts with 1 ÷ ${n * n}.`,
      answer,
      errors: keyed(rng, [
        err(v / n, 'Left the covariances out.', 'This holds only for shares that have nothing to do with one another.'),
        err(v / n + c, 'Took the covariances in full.', `They fill ${n * (n - 1)} of the ${n * n} cells, and not all of them.`),
        err((v + c) / n, 'Divided both averages by the number of shares.', 'Only the variances fade in this way. The covariances stay.'),
        err(v / n + c / 2, 'Counted each pair in one cell only.', 'P with Q and Q with P are two cells.'),
        err(c * (1 - 1 / n), 'Left the variances out.', 'With this number of holdings they still count.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [n, v, c] = [grab(q, /holds (\d+) shares/), grab(q, /variances is (\d+)/), grab(q, /of them is (\d+)/)];
    return (n * v + n * (n - 1) * c) / (n * n);
  },
});

const riskLeft = figureTemplate({
  id: 'V29.risk-of-a-fund-of-equal-holdings',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const n = rng.pick([4, 5, 6, 8, 10, 12, 16, 20, 25]);
    const s = rng.int(20, 45);
    const r = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]);
    const v = s * s;
    const variance = equalSpreadVariance(n, v, v * r);
    const answer = Math.sqrt(variance);
    return {
      text: `Every share in a market has a standard deviation of ${s}%, and every pair of shares has a correlation of ${r}. What is the standard deviation of a fund of ${n} shares?`,
      conventions: [EQUAL],
      hints: ['Turn the correlation into a covariance first.', 'Variance = average variance ÷ n + average covariance × (1 − 1/n).'],
      working: [
        { title: 'Variance and covariance', text: `${s}² = ${plain(v)}; ${r} × ${s} × ${s} = ${plain(v * r)}` },
        { title: 'Variance of the fund', text: `${plain(v)} ÷ ${n} + ${plain(v * r)} × (1 − 1 ÷ ${n}) = ${plain(variance, 2)}` },
        { title: 'Standard deviation', text: `√${plain(variance, 2)} = ${rate(answer)}` },
      ],
      explanation: `The risk falls from ${s}% to ${rate(answer)}. However many shares are added, it stays above ${rate(s * Math.sqrt(r))}.`,
      answer,
      errors: keyed(rng, [
        err(s / Math.sqrt(n), 'Took the shares to be unrelated.', `Each pair has a correlation of ${r}.`),
        err(s * Math.sqrt(r), 'Gave the floor that endless spreading would reach.', `With ${n} shares, some own risk is left.`),
        err(s * Math.sqrt(1 / n + r), 'Counted the covariances in all cells.', 'The cells on the diagonal hold variances.'),
        err(s * (1 / n + r * (1 - 1 / n)), 'Weighted standard deviations in place of variances.', 'The rule is one for variances. The root comes last.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [s, r, n] = [grab(q, /deviation of (\d+)%/), grab(q, /correlation of (0\.\d+)/), grab(q, /fund of (\d+) shares/)];
    return s * Math.sqrt((1 + (n - 1) * r) / n);
  },
});

const floor = figureTemplate({
  id: 'V29.risk-that-no-spreading-removes',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const s = rng.int(18, 48);
    const r = rng.pick([0.15, 0.2, 0.3, 0.35, 0.4, 0.45]);
    const n = rng.pick([40, 50, 80, 100]);
    const answer = s * Math.sqrt(r);
    return {
      text: `Every share in a market has a standard deviation of ${s}%, and any two of them have a correlation of ${r}. A fund of ${n} equal holdings adds more and more shares. Below which standard deviation can it never fall?`,
      hints: ['Which cells of the matrix take over if the number of shares grows without end?', 'The floor is the root of the average covariance.'],
      working: [
        { title: 'Average covariance', text: `${r} × ${s}² = ${plain(r * s * s)}` },
        { title: 'Floor', text: `√${plain(r * s * s)} = ${rate(answer)}` },
      ],
      explanation: `The floor is ${rate(answer)}. The own risks are gone, and what all shares have in common is left. That is market risk.`,
      answer,
      errors: keyed(rng, [
        err(s * r, 'Multiplied the standard deviation by the correlation.', 'The correlation belongs to the variance. Take the root at the end.'),
        err(s * Math.sqrt(1 - r), 'Gave the part that spreading removes.', 'What the shares have in common is what stays.'),
        err(s / Math.sqrt(n), 'Took the shares to be unrelated.', 'Only then would the risk fade to nothing.'),
        err(s * (1 - r), 'Took the correlation off the whole risk.', 'The question asks for what stays, and the parts are parts of a variance.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [s, r] = [grab(q, /deviation of (\d+)%/), grab(q, /correlation of (0\.\d+)/)];
    return Math.sqrt(r * s * s);
  },
});

const needed = figureTemplate({
  id: 'V29.fewest-holdings-for-a-goal',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build: patiently((rng) => {
    const s = rng.pick([24, 25, 28, 30, 32, 35, 36, 40]);
    const r = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3]);
    const [v, c] = [s * s, s * s * r];
    const goal = Math.ceil(Math.sqrt(c)) + rng.int(0, 3);
    const n = holdingsNeeded(goal * goal, v, c);
    const exact = (v - c) / (goal * goal - c);
    if (n === null || n < 8 || n > 90 || Math.abs(exact - Math.round(exact)) < 0.05) return null;
    return {
      text: `Every share in a market has a standard deviation of ${s}%, and any two of them have a correlation of ${r}. A fund with equal holdings wants a standard deviation of at most ${goal}%. How many shares does it need **at least**?`,
      hints: ['Write the variance as covariance + (variance − covariance) ÷ n.', 'Find n, and round to the safe side.'],
      working: [
        { title: 'Variance and covariance', text: `${s}² = ${plain(v)}; ${r} × ${plain(v)} = ${plain(c)}` },
        { title: 'Condition', text: `${plain(c)} + (${plain(v)} − ${plain(c)}) ÷ n must be at most ${goal}² = ${plain(goal * goal)}` },
        { title: 'Number', text: `n = ${plain(v - c)} ÷ ${plain(goal * goal - c)} = ${plain(exact, 2)}, so ${n}` },
      ],
      explanation: `${n} shares are enough, and ${n - 1} are one too few. The floor of ${rate(Math.sqrt(c))} is not far away, so each further point of risk needs many more shares.`,
      answer: n,
      errors: keyed(rng, [
        ...rng.shuffle([
          err(Math.ceil(v / (goal * goal - c)), 'Set the whole variance against the gap.', 'Only the part above the covariance fades with more shares.'),
          err(Math.ceil((v + c) / (goal * goal - c)), 'Added the covariance to the variance.', 'The part that fades is variance − covariance.'),
        ]).slice(0, rng.int(0, 2)),
        ...rng.shuffle([
          err(Math.ceil((s - Math.sqrt(c)) / (goal - Math.sqrt(c))), 'Worked with standard deviations in place of variances.', 'It is the variance whose own part is divided by the number of shares.'),
          err(Math.ceil(v / (goal * goal)), 'Took the shares to be unrelated.', 'The covariances stay, whatever the number.'),
          err(Math.ceil((v - c) / (goal * goal)), 'Forgot the covariance in the goal.', 'The own part may only fill the gap between the covariance and the goal.'),
        ]),
      ], 2),
    };
  }),
  check: (q) => {
    const [s, r, goal] = [grab(q, /deviation of (\d+)%/), grab(q, /correlation of (0\.\d+)/), grab(q, /at most (\d+)%/)];
    let n = 1;
    while (s * s * ((1 + (n - 1) * r) / n) > goal * goal + 1e-9) n += 1;
    return n;
  },
});

const furtherFall = figureTemplate({
  id: 'V29.fall-of-the-variance-from-more-holdings',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SQUARED,
  build: patiently((rng) => {
    const [a, b] = rng.pick([[5, 10], [5, 20], [8, 20], [10, 20], [10, 25], [10, 40], [20, 50], [4, 16]] as const);
    const v = rng.int(20, 50) * 20;
    const c = Math.round((v * rng.int(15, 40)) / 100);
    const answer = (v - c) * (1 / a - 1 / b);
    if (answer < 5) return null;
    return {
      text: `Shares of a market have an average variance of ${v} and an average covariance of ${c}. A fund with equal holdings goes from ${a} shares to ${b}. By how much does the variance of the fund fall?`,
      hints: ['Work out the variance before and after, or look only at the part that changes.', 'The part that fades is (variance − covariance) ÷ n.'],
      working: [
        { title: `With ${a} shares`, text: `${c} + ${v - c} ÷ ${a} = ${plain(c + (v - c) / a, 2)}` },
        { title: `With ${b} shares`, text: `${c} + ${v - c} ÷ ${b} = ${plain(c + (v - c) / b, 2)}` },
        { title: 'Fall', text: `${plain(c + (v - c) / a, 2)} − ${plain(c + (v - c) / b, 2)} = ${plain(answer, 2)}` },
      ],
      explanation: `The variance falls by ${plain(answer, 1)}. All further shares together could remove only ${plain((v - c) / b, 1)} more, as ${c} always stays.`,
      answer,
      errors: keyed(rng, [
        err(v * (1 / a - 1 / b), 'Let the whole variance fade.', 'What the shares have in common does not fade.'),
        err((v - c) / b, 'Gave the part that is still left to remove.', 'The question asks for the fall from the first number to the second.'),
        err((v - c) / (b - a), 'Divided by the number of new shares.', 'Work out the own part for each number, then subtract.'),
        err((v - c) / a, 'Took all own risk to be gone.', `With ${b} shares a part is still there.`),
      ], 3),
    };
  }),
  check: (q) => {
    const [v, c, a, b] = [grab(q, /variance of (\d+) and/), grab(q, /covariance of (\d+)/), grab(q, /from (\d+) shares/), grab(q, /shares to (\d+)/)];
    return equalSpreadVariance(a, v, c) - equalSpreadVariance(b, v, c);
  },
});

const hidden = signedTemplate({
  id: 'V29.average-correlation-behind-a-fund',
  conceptId: 'c1',
  difficulty: 'complex',
  format: SIGNED_2,
  build: patiently((rng) => {
    const n = rng.pick([5, 6, 8, 10, 12, 15, 16, 20]);
    const s = rng.int(22, 40);
    const f = rng.int(9, 26);
    const answer = (f * f - (s * s) / n) / (s * s * (1 - 1 / n));
    if (answer < 0.05 || answer > 0.7) return null;
    return {
      text: `A fund holds ${n} shares in equal parts. Each share has a standard deviation of ${s}%, and the fund itself has ${f}%. What is the average correlation between two of its shares?`,
      hints: ['Work backwards: which part of the variance of the fund comes from the variances of the shares?', 'The rest is (1 − 1/n) × average covariance.'],
      working: [
        { title: 'Variance of the fund', text: `${f}² = ${f * f}` },
        { title: 'Part of the variances', text: `${plain(s * s)} ÷ ${n} = ${plain((s * s) / n, 2)}` },
        { title: 'Average covariance', text: `(${f * f} − ${plain((s * s) / n, 2)}) ÷ (1 − 1 ÷ ${n}) = ${plain((f * f - (s * s) / n) / (1 - 1 / n), 2)}` },
        { title: 'Correlation', text: `${plain((f * f - (s * s) / n) / (1 - 1 / n), 2)} ÷ ${plain(s * s)} = ${plain(answer, 2)}` },
      ],
      explanation: `The average correlation is ${plain(answer, 2)}. Unrelated shares would have brought the fund down to ${rate(s / Math.sqrt(n))}.`,
      answer,
      errors: keyed(rng, within([
        err((f * f) / (s * s), 'Compared the two variances straight away.', 'A part of the variance of the fund comes from the variances of the shares themselves.'),
        err((f * f - (s * s) / n) / (s * s), 'Took the covariances to fill all cells.', `They fill only ${n - 1} of ${n} parts of the matrix.`),
        err(f / s, 'Compared the two standard deviations.', 'The rule holds for variances.'),
        err((f - s / Math.sqrt(n)) / s, 'Subtracted standard deviations.', 'Only variances may be subtracted.'),
        err((f * f - (s * s) / n) / (s * s * (1 - 1 / n)) / 2, 'Counted each pair twice over.', 'All cells beside the diagonal are already in the number n × (n − 1).'),
      ], -1, 1), 2),
    };
  }),
  check: (q) => {
    const [n, s, f] = [grab(q, /holds (\d+) shares/), grab(q, /deviation of (\d+)%/), grab(q, /itself has (\d+)%/)];
    return ((n * f * f) / (s * s) - 1) / (n - 1);
  },
});

export const spreadTemplates: Template[] = [spread, riskLeft, floor, needed, furtherFall, hidden].map((t) => twoMarks(t as Template));

/** V29 figure templates on three securities and more: least risk, the straight line of weights, and the number of estimates. */
import { table } from '@/content/rich';
import { estimatesNeeded, leastRiskWeights, portfolioVariance, possible } from '@/engine/investment/portfolio';
import type { CommonError } from '@/content/types';
import type { Template } from '../api';
import {
  COUNT, PERCENT_1, add, at, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, keyedText, matrixTable, patiently, percent, pickFunds, pickShares, plain, rate, twoMarks,
} from './V28.shared';

const unrelated = figureTemplate({
  id: 'V29.least-risk-of-three-unrelated-shares',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT_1,
  build: patiently((rng) => {
    const s = [rng.int(8, 20), rng.int(14, 30), rng.int(20, 45)];
    if (new Set(s).size < 3) return null;
    const names = pickShares(rng, 3);
    const k = rng.int(0, 2);
    const one = s.map((x) => 1 / (x * x));
    const answer = (at(one, k) / add(one)) * 100;
    const plainOne = s.map((x) => 1 / x);
    const big = 10_000;
    return {
      text: `Three shares have nothing to do with one another: every correlation is nil. Which part of the money goes into ${at(names, k)} in the portfolio with the **least risk**?`,
      tables: [table(['Share', 'Standard deviation'], names.map((x, i) => [x, `${at(s, i)}%`]))],
      hints: ['At least risk, every share has the same covariance with the portfolio.', 'Without correlations this is weight × variance. So the weights follow 1 ÷ variance.'],
      working: [
        { title: '10,000 ÷ variance', text: s.map((x, i) => `${at(names, i)}: 10,000 ÷ ${plain(x * x)} = ${plain(big / (x * x), 2)}`).join('; ') },
        { title: 'Sum', text: plain(add(one) * big, 2) },
        { title: `Weight of ${at(names, k)}`, text: `${plain(at(one, k) * big, 2)} ÷ ${plain(add(one) * big, 2)} = ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} go into ${at(names, k)}. Every share gets a place, even the wildest: without a tie to the others, a little of it always calms the whole.`,
      answer,
      errors: keyed(rng, [
        err((at(plainOne, k) / add(plainOne)) * 100, 'Used 1 ÷ standard deviation.', 'What has to be equal is weight × variance.'),
        err(100 / 3, 'Split the money evenly.', 'This is right only if all risks are equal.'),
        err(((at(s, k) ** 2) / add(s.map((x) => x * x))) * 100, 'Gave more money to the riskier share.', 'The weights run against the variances.'),
        err(((1 - at(s, k) / add(s)) / 2) * 100, 'Took what is left of the sum of the risks.', 'With three shares this does not make the covariances equal.'),
      ], 2),
    };
  }),
  check: (q) => {
    const s = columnOf(q, 1);
    const k = (q.prompt.tables?.[0]?.rows ?? []).findIndex((r) => q.prompt.text.includes(r[0] ?? '-'));
    return at(leastRiskWeights(s.map((x, i) => s.map((_, j) => (i === j ? x * x : 0)))), k) * 100;
  },
});

const between = figureTemplate({
  id: 'V29.weight-on-the-line-between-two-portfolios',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_1,
  build: patiently((rng) => {
    const names = pickShares(rng, 3);
    const cut = (): number[] => { const a = rng.int(1, 8) * 5; const b = rng.int(4, 10) * 5; return [a, b, 100 - a - b]; };
    const [p, q] = [cut(), cut()];
    const [rp, rq] = [rng.int(9, 12), rng.int(14, 19)];
    const goal = rng.int(rp + 1, rq - 1);
    const part = (rq - goal) / (rq - rp);
    const k = rng.int(0, 2);
    const mix = (f: number) => f * at(p, k) + (1 - f) * at(q, k);
    const answer = mix(part);
    if (Math.min(...p, ...q) < 5 || Math.abs(at(p, k) - at(q, k)) < 15 || Math.abs(part - 0.5) < 0.05) return null;
    const [f, g] = pickFunds(rng, 2) as [string, string];
    return {
      text: `Two portfolios of the same three shares each have the least risk for their own expected return: ${f} with ${rp}%, ${g} with ${rq}%. Which weight does ${at(names, k)} have in the portfolio with the least risk for an expected return of ${goal}%?`,
      tables: [table(['Share', f, g], names.map((x, i) => [x, `${at(p, i)}%`, `${at(q, i)}%`]))],
      conventions: ['Short sales are allowed, so the least-risk portfolios lie on one straight line of weights.'],
      hints: ['Mix the two portfolios so that the return fits.', 'The weights of the shares are mixed in the same way.'],
      working: [
        { title: `Part of ${f}`, text: `(${rq} − ${goal}) ÷ (${rq} − ${rp}) = ${plain(part, 4)}` },
        { title: `Weight of ${at(names, k)}`, text: `${plain(part, 4)} × ${at(p, k)}% + ${plain(1 - part, 4)} × ${at(q, k)}% = ${rate(answer, 1)}` },
      ],
      explanation: `${at(names, k)} has ${rate(answer, 1)}. Two portfolios of this set are enough to build all the others. Nobody has to solve the whole problem again for each return.`,
      answer,
      errors: keyed(rng, [
        err(mix(1 - part), 'Exchanged the two portfolios.', `The nearer the goal is to ${rp}%, the more of ${f} is needed.`),
        err(mix(0.5), 'Took half of each.', `This gives a return of ${plain((rp + rq) / 2)}%, and not ${goal}%.`),
        err(goal < (rp + rq) / 2 ? at(p, k) : at(q, k), 'Kept the weights of the nearer portfolio.', 'Its return is not the one that is asked for.'),
        err(at(p, k) * part, `Left out what ${g} holds of the share.`, 'Both portfolios bring their part.'),
      ], 2),
    };
  }),
  check: (q) => {
    const m = /: (.+? Fund) with (\d+)%, (.+? Fund) with (\d+)%.*Which weight does (.+?) have .* return of (\d+)%\?/.exec(q.prompt.text);
    const row = q.prompt.tables?.[0]?.rows.find((r) => r[0] === m?.[5]) ?? [];
    const [p, w] = [row[1], row[2]].map((x) => Number((x ?? 'x').replace('%', ''))) as [number, number];
    const [a, b, goal] = [m?.[2], m?.[4], m?.[6]].map(Number) as [number, number, number];
    // A straight line through two points.
    return p + ((w - p) * (goal - a)) / (b - a);
  },
});

const SETS = [[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1], [0.5, 0.4, 0.1], [0.6, 0.2, 0.2], [0.4, 0.3, 0.3], [0.7, 0.2, 0.1]] as const;
const show = (w: readonly number[]) => w.map(percent).join(' / ');
const testOfWeights = computedTextTemplate({
  id: 'V29.which-weights-have-the-least-risk',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const w = rng.shuffle([...rng.pick(SETS)]);
    const [ab, ac, bc] = [rng.int(-6, 9) * 10, rng.int(-6, 9) * 10, rng.int(-6, 9) * 10] as [number, number, number];
    const k = rng.int(9, 22) * 10;
    const [a, b, c] = w as [number, number, number];
    // The variances are set so that every row of the matrix gives the same covariance with these weights.
    const diagonal = [(k - b * ab - c * ac) / a, (k - a * ab - c * bc) / b, (k - a * ac - b * bc) / c];
    if (diagonal.some((x) => Math.abs(x - Math.round(x)) > 1e-9 || x < 100 || x > 2500) || new Set([ab, ac, bc]).size < 3) return null;
    const d = diagonal.map((x) => Math.round(x));
    const m = [[at(d, 0), ab, ac], [ab, at(d, 1), bc], [ac, bc, at(d, 2)]];
    if (!possible(m)) return null;
    const one = d.map((x) => 1 / x);
    const near5 = (x: number) => Math.round(x * 20) / 20;
    const inverse = [near5(at(one, 0) / add(one)), near5(at(one, 1) / add(one))];
    const least = d.indexOf(Math.min(...d));
    const others = [
      { w: [...inverse, Math.round((1 - add(inverse)) * 20) / 20], e: err('', 'Set the weights by the variances alone.', 'This is right only if all covariances are nil.') },
      { w: [0, 1, 2].map((i) => (i === least ? 0.8 : 0.1)), e: err('', 'Put nearly all money into the calmest share.', 'The other shares calm it further, as they do not move in step.') },
      { w: [b, c, a], e: err('', 'Gave the weights to the wrong shares.', 'Test each row of the table with its own weights.') },
      { w: [c, a, b], e: err('', 'Gave the weights to the wrong shares.', 'Test each row of the table with its own weights.') },
    ];
    const seen = new Set([show(w)]);
    const errors: CommonError<string>[] = [];
    for (const o of others) {
      const text = show(o.w);
      if (seen.has(text) || o.w.some((x) => x < 0.05) || errors.some((e) => e.mistake === o.e.mistake)) continue;
      seen.add(text);
      const rows = m.map((r) => add(r.map((x, i) => x * at(o.w, i))));
      errors.push({ ...o.e, value: text, why: `${o.e.why} Here the three rows give ${rows.map((x) => plain(x, 1)).join(', ')}, so money should still be moved.` });
    }
    if (errors.length < 3) return null;
    const names = pickShares(rng, 3);
    const line = (r: readonly number[]) => `${r.map((x, i) => `${plain(at(w, i))} × ${x < 0 ? `(${plain(x)})` : x}`).join(' + ')} = ${plain(k)}`;
    return {
      text: `Which weights give the portfolio of ${names.join(', ')} the **least risk**? The weights are listed in this order.`,
      tables: [matrixTable(names, m)],
      hints: ['There is a test: at least risk, all shares have the same covariance with the portfolio.', 'Multiply each row of the table by the weights and add up.'],
      working: [
        { title: 'Test of the rows', text: m.map(line).join('; ') },
        { title: 'Result', text: `All three rows give ${plain(k)}, which is then also the variance` },
      ],
      explanation: `${show(w)}. If one share had a lower covariance with the portfolio than another, moving a little money to it would lower the risk. Here nothing can be gained.`,
      correct: show(w),
      errors: keyedText(rng, errors.slice(0, 3), 2),
    };
  }),
  check: (q) => {
    const m = [1, 2, 3].map((i) => columnOf(q, i));
    const risks = q.options.map((o) => portfolioVariance(o.text.split(' / ').map((x) => Number(x.replace('%', '')) / 100), m));
    const best = risks.indexOf(Math.min(...risks));
    return leastRiskWeights(m).every((x, i) => Math.abs(x * 100 - Number(q.options[best]?.text.split(' / ')[i]?.replace('%', ''))) < 1e-6) ? (q.options[best]?.text ?? '') : '';
  },
});

const covariances = figureTemplate({
  id: 'V29.covariances-to-be-estimated',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build: (rng) => {
    const n = rng.int(12, 120);
    const answer = estimatesNeeded(n).covariances;
    return {
      text: `An analyst wants to find the efficient portfolios of ${n} securities by the method of Markowitz. How many different **covariances** have to be estimated?`,
      hints: ['In a square table with n lines, how many cells lie beside the diagonal?', 'Each pair stands there twice.'],
      working: [
        { title: 'Cells beside the diagonal', text: `${n} × ${n - 1} = ${plain(n * (n - 1))}` },
        { title: 'Each pair once', text: `${plain(n * (n - 1))} ÷ 2 = ${plain(answer)}` },
      ],
      explanation: `${plain(answer)} covariances. ${n} expected returns and ${n} variances come on top. The number of covariances grows nearly with the square of the number of securities.`,
      answer,
      errors: keyed(rng, [
        ...rng.shuffle([
          err(3 * n, 'Took a fixed number for each security.', 'Each security has a covariance with every other one.'),
          err(((n - 1) * (n - 2)) / 2, 'Left one security out.', `The first security has ${n - 1} partners, the second one ${n - 2} new ones, and so on down to one.`),
        ]).slice(0, rng.int(0, 2)),
        err(n * (n - 1), 'Counted each pair twice.', 'The covariance of P with Q is that of Q with P.'),
        err((n * (n + 1)) / 2, 'Counted the variances as well.', 'The diagonal holds variances.'),
        err(n * n, 'Counted all cells of the table.', 'The diagonal holds variances, and every pair stands there twice.'),
      ], 2),
    };
  },
  check: (q) => {
    const n = grab(q, /portfolios of (\d+) securities/);
    let pairs = 0;
    for (let i = 1; i < n; i++) pairs += i;
    return pairs;
  },
});

const extraWork = figureTemplate({
  id: 'V29.extra-estimates-for-a-wider-list',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build: patiently((rng) => {
    const a = rng.int(4, 30) * 5;
    const b = a + rng.int(1, 6) * 5;
    const [x, y] = [estimatesNeeded(a), estimatesNeeded(b)];
    const answer = y.all - x.all;
    return {
      text: `A fund uses the full method of Markowitz. Its list of securities grows from ${a} to ${b}. How many **further** estimates does it need in all: expected returns, variances and covariances?`,
      hints: ['Count all three kinds for each list.', 'For n securities: 2n + n(n − 1) ÷ 2.'],
      working: [
        { title: `With ${b}`, text: `2 × ${b} + ${b} × ${b - 1} ÷ 2 = ${plain(y.all)}` },
        { title: `With ${a}`, text: `2 × ${a} + ${a} × ${a - 1} ÷ 2 = ${plain(x.all)}` },
        { title: 'Further estimates', text: `${plain(y.all)} − ${plain(x.all)} = ${plain(answer)}` },
      ],
      explanation: `${plain(answer)} further estimates for only ${b - a} new securities. Each new one needs a covariance with every old one.`,
      answer,
      errors: keyed(rng, [
        err(y.covariances - x.covariances, 'Counted the covariances alone.', 'Each new security also needs an expected return and a variance.'),
        err(estimatesNeeded(b - a).all, 'Counted the new securities by themselves.', 'They also need covariances with the old ones.'),
        err(answer + y.covariances - x.covariances, 'Counted each pair twice.', 'The covariance of P with Q is that of Q with P.'),
        err(y.all, 'Gave all estimates for the longer list.', 'The estimates for the old list exist already.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [a, b] = [grab(q, /from (\d+) to/), grab(q, /to (\d+)\. How/)];
    // Each new security brings a return, a variance and a covariance with all before it.
    let all = 0;
    for (let i = a + 1; i <= b; i++) all += 2 + (i - 1);
    return all;
  },
});

export const setTemplates: Template[] = [unrelated, between, testOfWeights, covariances, extraWork].map((t) => twoMarks(t as Template));

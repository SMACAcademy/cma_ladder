/** V29.d3: three shares: a test for least risk, the price of equal weights, and a wanted return built from two portfolios, with a short sale. */
import { table } from '@/content/rich';
import { covarianceWithPortfolio, leastRiskWeights, portfolioReturn, portfolioVariance, possible, solve } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, percent, pickPerson, pickShares, plain, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;
const SAFE = [[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.5, 0.25, 0.25], [0.4, 0.3, 0.3], [0.6, 0.2, 0.2]] as const;
const BOLD = [[-0.2, 0.5, 0.7], [-0.1, 0.4, 0.7], [-0.4, 0.6, 0.8], [-0.3, 0.6, 0.7], [-0.2, 0.4, 0.8], [-0.5, 0.7, 0.8]] as const;

function build(rng: Rng): DeskSheet | null {
  const [w, q] = [rng.pick(SAFE), rng.pick(BOLD)];
  const [ab, ac, bc] = [rng.int(-4, 8) * 10, rng.int(-4, 8) * 10, rng.int(-4, 8) * 10] as [number, number, number];
  const k = rng.int(9, 20) * 10;
  const [a, b, c] = w;
  const d = [(k - b * ab - c * ac) / a, (k - a * ab - c * bc) / b, (k - a * ac - b * bc) / c];
  if (!whole(...d) || Math.min(...d) < 80 || Math.max(...d) > 1600) return null;
  const m = [[at(d, 0), ab, ac], [ab, at(d, 1), bc], [ac, bc, at(d, 2)]].map((r) => r.map((x) => Math.round(x)));
  const even = m.flat().reduce((x, y) => x + y, 0) / 9;
  if (!possible(m) || !whole(even) || even < k + 8) return null;
  // Returns that make the bold portfolio one of least risk for its own return.
  const pull = covarianceWithPortfolio(q, m);
  const per = rng.pick([20, 25, 40, 50, 80, 100]);
  const base = rng.pick([7, 8, 9, 10]);
  const e = pull.map((x) => base + (x - Math.min(...pull)) / per);
  const [rw, rq] = [portfolioReturn(w, e), portfolioReturn(q, e)];
  if (!whole(...e.map((x) => x * 2)) || Math.max(...e) > 26 || rq - rw < 3 || !whole(rw * 20, rq * 20)) return null;
  const part = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
  const goal = part * rq + (1 - part) * rw;
  const mix = w.map((x, i) => (1 - part) * x + part * at(q, i));
  const money = rng.pick([10, 20, 30, 40, 50]) * LAKH;
  const sums = mix.map((x) => x * money);
  if (!whole(goal * 100, ...sums) || mix.some((x) => Math.abs(x) < 0.02)) return null;
  const vMix = portfolioVariance(mix, m);
  const names = pickShares(rng, 3);
  const who = pickPerson(rng);
  const short = at(sums, 0) < 0;
  const tell = (x: number, i: number) => (x < 0 ? `sell ${at(names, i)} short for **${inr(-x)}**` : `buy ${at(names, i)} for **${inr(x)}**`);
  const line = (i: number, v: readonly number[]) => v.map((x, j) => `${x < 0 ? `(${plain(x)})` : plain(x)} × ${at(at(m, i), j) < 0 ? `(${plain(at(at(m, i), j))})` : at(at(m, i), j)}`).join(' + ');
  return {
    prompt: {
      text: `${who} has ${inr(money)} for three shares. The table shows their expected returns, variances and covariances. A program has found two portfolios. Portfolio L is said to have the least risk of all. Portfolio H has the least risk for its own expected return.\n- **L:** ${w.map((x, i) => `${percent(x)} ${at(names, i)}`).join(', ')}\n- **H:** ${q.map((x, i) => `${percent(x).replace('-', '−')} ${at(names, i)}`).join(', ')}\n\n(a) Check the claim for Portfolio L without trying other weights. What is its variance?\n(b) How much higher would the variance be with a third in each share?\n(c) Find the expected returns of L and H.\n(d) ${who} wants an expected return of ${rate(goal)} with as little risk as possible. How many rupees go into each share?\n(e) What does the minus sign in Portfolio H mean, and which danger does the simple model leave out? Would you advise ${who} to follow (d)?`,
      tables: [table(['Share', 'Expected return', ...names.map((x) => `With ${x}`)], names.map((x, i) => [x, rate(at(e, i)), ...at(m, i).map((y) => sq(y))]))],
    },
    conventions: ['Returns are in percent, so variances and covariances are in percent squared.', 'Short sales are allowed, and the money from them can be used at once. Ignore tax and dealing costs.'],
    checkpoints: [
      squareCheck('least', 'Variance of Portfolio L', k, 'Multiply each row of the table by the weights.'),
      squareCheck('even', 'Variance with a third in each share', even, 'Nine cells, each with one ninth.'),
      squareCheck('more', 'How much higher it is than that of L', even - k, 'Compare the two.', (o) => (o.even ?? 0) - (o.least ?? 0)),
      amount('second', `Money in ${at(names, 1)}`, near(at(sums, 1)), 'Mix L and H so that the return fits. Then mix the weights.'),
      amount('third', `Money in ${at(names, 2)}`, near(at(sums, 2)), 'The same mixture of L and H.'),
      amount('first', `Money in ${at(names, 0)}, without a sign`, near(Math.abs(at(sums, 0))), 'All three positions together come to the own money.', (o) => Math.abs(money - (o.second ?? 0) - (o.third ?? 0))),
    ],
    answer: [
      { text: `**(a) Portfolio L**\nAt least risk, every share has the same covariance with the portfolio:\n${[0, 1, 2].map((i) => `- ${at(names, i)}: ${line(i, w)} = ${plain(k)}`).join('\n')}\n\nAll three are equal, so no small move of money can lower the risk. **The claim is right.** The variance is the same figure, **${sq(k)}**, or ${rootOf(k)} as a standard deviation.` },
      { text: `**(b) A third in each**\nSum of the nine cells ÷ 9 = ${sq(even * 9)} ÷ 9 = **${sq(even)}**. This is **${sq(even - k)}** more than for L.` },
      { text: `**(c) Expected returns**\n- L: ${w.map((x, i) => `${plain(x)} × ${plain(at(e, i))}`).join(' + ')} = **${rate(rw)}**\n- H: ${q.map((x, i) => `${x < 0 ? `(${plain(x)})` : plain(x)} × ${plain(at(e, i))}`).join(' + ')} = **${rate(rq)}**` },
      {
        text: `**(d) A return of ${rate(goal)}**\nBoth portfolios belong to the set of least risk, so a mixture of them does too. Part of H = (${plain(goal)} − ${plain(rw)}) ÷ (${plain(rq)} − ${plain(rw)}) = ${percent(part)}, and ${percent(1 - part)} of L.`,
        tables: [table(['Share', 'From L', 'From H', 'Weight', 'Money (₹)'], [0, 1, 2].map((i) => [at(names, i), `${plain(1 - part)} × ${plain(at(w, i) * 100)}%`, `${plain(part)} × ${at(q, i) < 0 ? `(${plain(at(q, i) * 100)}%)` : `${plain(at(q, i) * 100)}%`}`, `${plain(at(mix, i) * 100)}%`, sq(at(sums, i))]))],
      },
      { text: `So ${who} should ${sums.map(tell).join(', ').replace(/, ([^,]*(?:,\d+)*[^,]*)$/, ' and $1')}. The variance of this portfolio is ${plain(vMix, 2)}, or ${rootOf(vMix)}.` },
      { text: `**(e) The minus sign, and advice**\nIn Portfolio H, borrowed shares of ${at(names, 0)} are sold, and the money buys more of the other two. If the price of ${at(names, 0)} rises, buying them back costs more, and this loss has no upper limit. The model also leaves out that the lender asks for a deposit and may want the shares back at a bad time.\n**${short ? 'Advice: be careful.' : 'Advice: the plan can be followed.'}** ${short ? `The plan of (d) needs a short sale of ${inr(near(-at(sums, 0)))}. Someone who cannot bear this danger should give up a part of the return and stay at a mixture without a short sale.` : 'The mixture itself needs no short sale, as the shares of L outweigh the minus of H.'} All figures are estimates, and small errors in them would move the weights.` },
    ],
    guide: [
      step(1, 'Three equal covariances with the portfolio as the test for least risk'),
      step(0.5, `Variance of ${sq(k)} for Portfolio L`),
      step(1, `Variance of ${sq(even)} with a third in each, ${sq(even - k)} more`),
      step(1, `Returns of ${rate(rw)} and ${rate(rq)}`),
      step(1, `Part of ${percent(part)} in H, from the wanted return`),
      step(1, `Money in each share: ${inr(near(at(sums, 1)))} in ${at(names, 1)} and ${inr(near(at(sums, 2)))} in ${at(names, 2)}`),
      step(1, 'Meaning of the minus sign, with a loss that has no limit'),
      step(0.5, 'Advice that fits the plan of (d)'),
    ],
    watch: [
      'You need not solve any equations. Test the weights that are given.',
      'Mix the weights of L and H, and not their variances.',
      'Weights add up to 100%, also with a short sale.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const e = cells(s, 1);
  const m = [2, 3, 4].map((i) => cells(s, i));
  const [money, goal] = [grab(s, /has ₹ ([\d,]+) for/), grab(s, /return of ([\d.]+)% with/)];
  const least = leastRiskWeights(m);
  const l = (/\*\*L:\*\* (.*)/.exec(s.prompt.text)?.[1] ?? '').split(', ').map((x) => parseFloat(x) / 100);
  if (l.some((x, i) => Math.abs(x - at(least, i)) > 1e-9)) return false;
  // Least risk for the wanted return, solved afresh from the matrix with two side conditions.
  const big = [...m.map((r, i) => [...r, 1, at(e, i)]), [1, 1, 1, 0, 0], [...e, 0, 0]];
  const x = solve(big, [0, 0, 0, 1, goal]).slice(0, 3).map((y) => y * money);
  const k = portfolioVariance(least, m);
  const even = m.flat().reduce((a, b) => a + b, 0) / 9;
  return answerTextOf(s).includes(at(x, 0) < 0 ? 'Advice: be careful.' : 'Advice: the plan can be followed.')
    && agrees(s, { least: Math.round(k), even, more: Math.round(even - k), second: near(at(x, 1)), third: near(at(x, 2)), first: near(Math.abs(at(x, 0))) });
}

export const threeUnit = unitsFor('V29')(3, 'Two portfolios that build all the others', 'A test for least risk, equal weights compared, two expected returns, money in each share for a wanted return, and a short sale judged', { build: patient(build, 20000), verify });

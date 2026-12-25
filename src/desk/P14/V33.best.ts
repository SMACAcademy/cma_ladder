/** V33.d1: the best portfolio from four shares by ranking and a cut-off rate; its gain and risk; a client who prefers equal parts. */
import type { Rng } from '@/generators/rng';
import { bestByCutOff, portfolioInIndexModel, type Candidate } from '@/engine/investment/factorModels';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, about, amount, at, bare, cells, dec, get, near, patient, plainCheck, rate, sum, tidy } from './V33.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** Excess return ÷ beta, beta and own variance of four shares, in the order of the ranking. Three enter, with whole percents. */
const CASES = [
  { vm: 225, xs: [[11, 0.6, 120], [10, 0.5, 200], [7, 1, 150], [5, 0.8, 250]] },
  { vm: 400, xs: [[11, 1, 300], [10, 0.6, 200], [9, 1.6, 400], [5, 0.8, 40]] },
  { vm: 100, xs: [[8, 1, 150], [7, 0.5, 50], [6, 2, 200], [4, 0.6, 160]] },
  { vm: 100, xs: [[9, 0.6, 160], [7, 1, 80], [6, 1.6, 160], [4, 0.5, 240]] },
  { vm: 100, xs: [[12, 1, 300], [10, 1.5, 240], [7, 0.5, 100], [5, 2, 50]] },
  { vm: 100, xs: [[9, 1, 125], [8, 0.6, 300], [7, 1.2, 200], [4, 1.5, 240]] },
  { vm: 100, xs: [[12, 0.5, 50], [10, 1.2, 160], [9, 1, 50], [5, 2, 200]] },
  { vm: 100, xs: [[12, 0.6, 150], [11, 1.2, 120], [9, 0.5, 50], [6, 1.6, 60]] },
  { vm: 100, xs: [[10, 1.5, 300], [8, 0.5, 100], [7, 1, 100], [4, 0.8, 40]] },
  { vm: 100, xs: [[9, 0.5, 150], [7, 1, 200], [5, 2, 160], [4, 1.2, 40]] },
] as const satisfies readonly { vm: number; xs: readonly (readonly [number, number, number])[] }[];
const NAMES = [
  ['Nilgiri Tea', 'Bhoomi Tractors', 'Tarang Radio', 'Shikhar Lifts'],
  ['Moti Pearls', 'Vayu Fans', 'Kisan Pumps', 'Amrit Juices'],
  ['Lahar Boats', 'Pushpa Perfumes', 'Dhruv Watches', 'Mitti Bricks'],
  ['Gagan Kites', 'Safed Paints', 'Chakra Cycles', 'Neem Remedies'],
] as const;
const FOUR = [0, 1, 2, 3] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const names = rng.pick(NAMES);
  const client = rng.pick(['Leela', 'Imran', 'Rosy', 'Jaspal', 'Tarun']);
  const f = rng.pick([5, 6, 7]);
  const value = rng.step(10, 60, 5) * LAKH;
  const order = rng.shuffle([...FOUR]);
  const xs: Candidate[] = order.map((i) => { const [k, beta, own] = c.xs[i]; return { excess: tidy(k * beta), beta, own }; });
  const best = bestByCutOff(xs, c.vm);
  const w = best.weights.map((x) => tidy(Math.round(x * 100) / 100));
  const [one, two, three, last] = best.ranked as [(typeof best.ranked)[0], (typeof best.ranked)[0], (typeof best.ranked)[0], (typeof best.ranked)[0]];
  const name = (i: number) => get(names, i);
  const money = w.map((x) => near(x * value));
  const pf = portfolioInIndexModel(xs.map((x, i) => ({ weight: at(w, i), beta: x.beta, own: x.own })), c.vm);
  const eq = portfolioInIndexModel(xs.map((x) => ({ weight: 0.25, beta: x.beta, own: x.own })), c.vm);
  const [ret, eqRet] = [tidy(f + sum(xs.map((x, i) => at(w, i) * x.excess))), tidy(f + sum(xs.map((x) => x.excess / 4)))];
  const gain = near((value * ret) / 100);
  const variance = near(pf.total);
  const [risk, eqRisk] = [Math.sqrt(pf.total), Math.sqrt(eq.total)];
  const same = near((value * (f + ((ret - f) * eqRisk) / risk)) / 100);
  const equal = near((value * eqRet) / 100);
  const stretch = eqRisk / risk;
  if (best.taken !== 3 || !clean(at(money, one.index), at(money, two.index), gain, variance, same, equal) || Math.abs((pf.total % 1) - 0.5) < 0.05 || Math.abs(stretch - 1) < 0.04) return null;
  const loan = stretch > 1;
  const running = best.ranked.map((_, k) => [sum(best.ranked.slice(0, k + 1).map((r) => r.reward)), sum(best.ranked.slice(0, k + 1).map((r) => r.load))] as const);
  return {
    prompt: {
      text: `${client} wants to invest ${inr(value)}. An adviser has estimated the figures below for four shares, with the single index model. The risk-free rate is ${f}%, and the standard deviation of the index is ${Math.sqrt(c.vm)}%. Shares are not sold short.\n\n(a) Rank the shares for the best portfolio.\n(b) Find the cut-off rate. Which shares enter?\n(c) How much money goes into each share?\n(d) Find the expected gain in one year and the variance of this portfolio, split into its market part and its own part.\n(e) ${client} asks: “Why not simply a quarter in each of the four?” Find the expected gain and the risk of equal parts. Show what the portfolio of (c) would gain at **the same risk**, if part of the money is held in treasury bills or a loan is taken up at the risk-free rate. Advise.`,
      tables: [{ head: ['Share', 'Expected return', 'Beta', 'Own variance'], rows: xs.map((x, i) => [name(i), rate(f + x.excess), String(x.beta), String(x.own)]) }],
    },
    conventions: ['Variances are in percent squared. Own variance is the variance of the part of the return that the index does not explain.', 'C = variance of index × sum of (excess return × beta ÷ own variance) ÷ [1 + variance of index × sum of (beta² ÷ own variance)].', 'Z = beta ÷ own variance × (excess return ÷ beta − cut-off rate).'],
    checkpoints: [
      amount('first', `Money for ${name(one.index)}`, at(money, one.index), 'Find Z for each share that enters. Divide it by the sum of all Z.', undefined, 0.005),
      amount('second', `Money for ${name(two.index)}`, at(money, two.index), 'The same rule. The share that stays out gets nothing.', undefined, 0.005),
      amount('gain', 'Expected gain of the best portfolio in one year', gain, 'Weigh the expected returns, not the excess returns.', (o) => near(((o.first ?? 0) * (f + get(xs, one.index).excess) + (o.second ?? 0) * (f + get(xs, two.index).excess) + (value - (o.first ?? 0) - (o.second ?? 0)) * (f + get(xs, three.index).excess)) / 100), 0.005),
      plainCheck('variance', 'Variance of the best portfolio, in percent squared and to the nearest whole number', variance, 'Beta of the portfolio squared × variance of the index, plus the sum of weight squared × own variance.', undefined, 0.9 * Math.max(0.5, 0.005 * variance)),
      amount('equal', 'Expected gain with a quarter in each share', equal, 'The plain average of the four expected returns. Do not round it before you multiply.', undefined, 0.001),
      amount('same', 'Expected gain of the best portfolio at the risk of the equal parts', same, 'Stretch the reward for risk by the ratio of the two standard deviations. Then add the risk-free rate.', (o) => near((value * f) / 100 + (((o.gain ?? 0) - (value * f) / 100) * eqRisk) / Math.sqrt(o.variance ?? 1)), 0.005),
    ],
    answer: [
      {
        text: `**(a) and (b) Ranking and cut-off rate**\nVariance of the index: ${Math.sqrt(c.vm)}² = ${c.vm}. The table is in the order of the ranking. S1 and S2 are the sums so far of (excess return × beta ÷ own variance) and of (beta² ÷ own variance).`,
        tables: [{
          caption: 'Ranking by excess return ÷ beta',
          head: ['Share', 'Excess return ÷ beta', 'S1', 'S2', 'C', 'Enters?'],
          rows: best.ranked.map((r, k) => [name(r.index), `${bare(get(xs, r.index).excess)} ÷ ${get(xs, r.index).beta} = ${bare(r.ratio)}`, bare(get(running, k)[0], 5), bare(get(running, k)[1], 5), k === 2 ? `**${bare(r.cut, 3)}**` : bare(r.cut, 3), k < 3 ? 'Yes' : 'No']),
        }],
      },
      { text: `A share enters while its ratio is above the C of its own line. The **cut-off rate is ${bare(best.cutOff, 3)}**. ${name(last.index)} has a ratio of ${bare(last.ratio)} only and stays out.` },
      {
        text: '**(c) Weights and money**',
        tables: [{
          caption: 'Shares that enter',
          head: ['Share', 'Z', 'Part', 'Money (₹)'],
          rows: [...[one, two, three].map((r) => { const x = get(xs, r.index); return [name(r.index), `${x.beta} ÷ ${x.own} × (${bare(r.ratio)} − ${bare(best.cutOff, 3)}) = ${bare((x.beta / x.own) * (r.ratio - best.cutOff), 5)}`, `${near(at(w, r.index) * 100)}%`, `**${num(at(money, r.index))}**`]; }), ['**Total**', '', '100%', `**${num(value)}**`]],
        }],
      },
      { text: `**(d) Gain and risk**\nExpected return: ${[one, two, three].map((r) => `${at(w, r.index)} × ${rate(f + get(xs, r.index).excess)}`).join(' + ')} = ${rate(ret, 4)}. Gain: **${inr(gain)}**.\nBeta: ${bare(pf.beta)}. Market part of the variance: ${bare(pf.beta)}² × ${c.vm} = ${bare(pf.market, 2)}.\nOwn part: ${[one, two, three].map((r) => `${at(w, r.index)}² × ${get(xs, r.index).own}`).join(' + ')} = ${bare(pf.own, 2)}.\nVariance: ${about(pf.total)}. Standard deviation: ${rate(risk)}.` },
      { text: `**(e) A quarter in each**\nExpected return: ${rate(eqRet, 4)}, a gain of **${inr(equal)}**. Beta ${bare(eq.beta)}. Variance: ${bare(eq.market, 2)} + ${bare(eq.own, 2)} = ${bare(eq.total, 2)}. Standard deviation: ${rate(eqRisk)}.\nTo bring the best portfolio to this risk, multiply the money in it by ${rate(eqRisk)} ÷ ${rate(risk)} = ${bare(stretch, 3)}${loan ? ', so a loan is needed' : ', and hold the rest in treasury bills'}. Expected return: ${f}% + ${bare(stretch, 3)} × ${rate(ret - f)} = ${rate(f + (ret - f) * stretch)}. Gain: **${inr(same)}**.` },
      { text: `**Advice: follow the ranking, not equal parts.** At the same risk, the best portfolio promises ${inr(same - equal)} more. Equal parts put money into ${name(last.index)}, which pays too little for its beta, and they take no account of own risk.\nIf ${client} does not want ${loan ? 'a loan' : 'bills'}, the portfolio of (c) can be held as it is, with a standard deviation of ${rate(risk)} and a gain of ${inr(gain)}.\nTwo limits: all figures are estimates, and the ranking reacts strongly to the expected returns. And the model takes the own parts of the shares as not related.` },
    ],
    guide: [
      step(1, `Ranking by excess return to beta, with ${name(one.index)} first and ${name(last.index)} last`),
      step(1, `C after each share, and a cut-off rate of ${bare(best.cutOff, 3)}`),
      step(1, `Z and money, with ${inr(at(money, one.index))} for ${name(one.index)}`),
      step(1, `Expected gain of ${inr(gain)}`),
      step(1, `Variance of about ${variance}, split into ${bare(pf.market, 2)} and ${bare(pf.own, 2)}`),
      step(1, `Equal parts: gain of ${inr(equal)} and standard deviation of ${rate(eqRisk)}`),
      step(0.5, `Gain of ${inr(same)} at the same risk`),
      step(0.5, 'Advice from the comparison at equal risk, with a limit of the method'),
    ],
    watch: [
      'Rank by beta and not by standard deviation. The own variance comes in only with the weights.',
      'The 1 in the divisor of C is easily forgotten. Without it, the cut-off rate comes out too high.',
      'Do not compare two gains before both plans have the same risk.',
    ],
  };
}

/** Not rounded, as the terms are small. */
const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
function verify(s: DeskSheet): boolean {
  const [r, b, o] = [cells(s, 1), cells(s, 2), cells(s, 3)];
  const [value, f, sm] = [dec(s, /invest ₹ ([\d,]+)\./), dec(s, /risk-free rate is (\d+)%/), dec(s, /index is (\d+)%/)];
  // Solve for the weights directly: every set of shares is tried, and the one with all Z above nil and the highest reward for risk is kept.
  let top = { q: 0, w: [] as number[] };
  for (let m = 1; m < 16; m += 1) {
    const on = FOUR.filter((i) => (m >> i) & 1);
    const c = (sm ** 2 * add(on.map((i) => ((at(r, i) - f) * at(b, i)) / at(o, i)))) / (1 + sm ** 2 * add(on.map((i) => at(b, i) ** 2 / at(o, i))));
    const z = FOUR.map((i) => (on.includes(i) ? (at(r, i) - f - c * at(b, i)) / at(o, i) : 0));
    if (z.some((x) => x < 0)) continue;
    const w = z.map((x) => x / z.reduce((p, q) => p + q, 0));
    const q = w.reduce((p, x, i) => p + x * (at(r, i) - f), 0) / Math.sqrt(risk2(w, b, o, sm));
    if (q > top.q + 1e-9) top = { q, w };
  }
  const { w } = top;
  const ret = w.reduce((p, x, i) => p + x * at(r, i), 0);
  const ranks = [...FOUR].sort((i, j) => (at(r, j) - f) / at(b, j) - (at(r, i) - f) / at(b, i));
  const quarter = [0.25, 0.25, 0.25, 0.25];
  return agrees(s, {
    first: near(value * at(w, at(ranks, 0))),
    second: near(value * at(w, at(ranks, 1))),
    gain: near((value * ret) / 100),
    variance: near(risk2(w, b, o, sm)),
    equal: near((value * add(r)) / 400),
    same: near((value * (f + top.q * Math.sqrt(risk2(quarter, b, o, sm)))) / 100),
  });
}
const risk2 = (w: readonly number[], b: readonly number[], o: readonly number[], sm: number): number =>
  (w.reduce((p, x, i) => p + x * at(b, i), 0) * sm) ** 2 + w.reduce((p, x, i) => p + x * x * at(o, i), 0);

export const bestUnit = wholeQuestion(unitsFor('V33')(1, 'Four shares and a cut-off rate', 'A ranking by excess return to beta, the best portfolio, its gain and risk, and a client who prefers equal parts', { build: patient(build, 400), verify }));

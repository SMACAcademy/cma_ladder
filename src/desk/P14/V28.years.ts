/** V28.d2: two shares and the market over five years: averages, betas, both parts of each variance, and which share suits which holder. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, answerTextOf, at, bare, cells, patient, pickPerson, pickShares, plain, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

/** Distances of the market from its average in five years, all even. */
const MARKETS = [[-16, 4, 10, -8, 10], [-12, 16, -6, 8, -6], [-10, 14, -14, 10, 0], [-18, 6, 12, -6, 6], [-14, 12, 2, -10, 10], [-20, 10, 0, 10, 0], [-8, 18, -12, 6, -4], [-10, -10, 20, 0, 0]] as const;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const dot = (xs: readonly number[], ys: readonly number[]) => add(xs.map((x, i) => x * at(ys, i)));

/** Own movements that have nothing to do with the market: both sums are nil, and the average square is whole. */
function ownMoves(rng: Rng, m: readonly number[], reach: number): number[] | null {
  for (let t = 0; t < 400; t++) {
    const e = [rng.int(-reach, reach), rng.int(-reach, reach), rng.int(-reach, reach)];
    const [s, d] = [add(e), e.reduce((v, x, i) => v + x * at(m, i), 0)];
    const gap = at(m, 3) - at(m, 4);
    if (gap === 0) return null;
    const fourth = (at(m, 4) * s - d) / gap;
    const all = [...e, fourth, -s - fourth];
    if (whole(fourth) && Math.max(...all.map(Math.abs)) <= reach + 4 && add(all.map((x) => x * x)) % 5 === 0) return all.map((x) => Math.round(x));
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const m = rng.pick(MARKETS);
  const vm = dot(m, m) / 5;
  const betas = [rng.pick([0.5, 1]), rng.pick([1.5, 2])];
  const e = [ownMoves(rng, m, 22), ownMoves(rng, m, 6)];
  if (!e[0] || !e[1] || !whole(vm)) return null;
  const [mean, a, b] = [rng.int(9, 13), rng.int(10, 15), rng.int(13, 19)];
  const names = pickShares(rng, 2) as [string, string];
  const people = rng.shuffle([0, 1]);
  const [one, two] = [pickPerson(rng), pickPerson(rng)];
  const dev = [0, 1].map((k) => m.map((x, i) => at(betas, k) * x + at(e[k] as number[], i)));
  const v = dev.map((d) => dot(d, d) / 5);
  const pull = betas.map((x) => x * x * vm);
  const own = v.map((x, k) => x - at(pull, k));
  // The first share swings more by itself, the second follows the market more strongly.
  if (one === two || !whole(...v, ...pull) || at(v, 0) < at(v, 1) + 25 || at(own, 1) < 4) return null;
  const market = m.map((x) => x + mean);
  const returns = [at(dev, 0).map((x) => x + a), at(dev, 1).map((x) => x + b)];
  const order = people as [number, number];
  const [p, q] = order;
  const YEARS = ['2022', '2023', '2024', '2025', '2026'];
  const means = [a, b];
  const cov = betas.map((x) => x * vm);
  const show = (k: number) => at(dev, k).map((x, i) => `${bare(x)} × ${bare(at(m, i))}`).join(' + ');
  const line = (k: number) => [at(names, k), sq(at(v, k)), sq(at(pull, k)), sq(at(own, k)), rate((at(pull, k) / at(v, k)) * 100, 0)];
  return {
    prompt: {
      text: `The table shows the yearly returns of two shares and of the whole market.\n\n${one} wants to put all savings into **one** of the two shares. ${two} already owns a fund that spreads its money over the whole market, and wants to add a **small** holding of one of them.\n\n(a) Find the average return and the variance of both shares and of the market.\n(b) Find the beta of both shares.\n(c) Split the variance of each share into market risk and own risk. Which part of it does the market explain?\n(d) Which share is riskier for ${one}, and which for ${two}? Give reasons.`,
      tables: [table(['Year', at(names, p), at(names, q), 'Market'], YEARS.map((y, i) => [y, rate(at(at(returns, p), i)), rate(at(at(returns, q), i)), rate(at(market, i))]))],
    },
    conventions: ['Treat the five years as the whole population: divide by 5.', 'Take returns in percent, as 12 and not 0.12.'],
    checkpoints: [
      squareCheck('vm', 'Variance of the market', vm, 'Average of the squared distances from the average of the market.'),
      squareCheck('v0', `Variance of ${at(names, p)}`, at(v, p), 'Use its own average.'),
      squareCheck('v1', `Variance of ${at(names, q)}`, at(v, q), 'Use its own average.'),
      squareCheck('m0', `Market part of the variance of ${at(names, p)}`, at(pull, p), 'Beta² × variance of the market.'),
      squareCheck('o0', `Own part of the variance of ${at(names, p)}`, at(own, p), 'Subtract variances, not standard deviations.', (o) => (o.v0 ?? 0) - (o.m0 ?? 0)),
      squareCheck('gap', 'Difference between the variances of the two shares', Math.abs(at(v, 0) - at(v, 1)), 'Take the smaller from the larger.', (o) => Math.abs((o.v0 ?? 0) - (o.v1 ?? 0))),
    ],
    answer: [
      { text: `**(a) Averages and variances**\n- ${at(names, p)}: average **${at(means, p)}%**; variance ${at(dev, p).map((x) => `${bare(x)}²`).join(' + ')} = ${sq(at(v, p) * 5)}, ÷ 5 = **${sq(at(v, p))}**, or ${rootOf(at(v, p))}\n- ${at(names, q)}: average **${at(means, q)}%**; variance ${at(dev, q).map((x) => `${bare(x)}²`).join(' + ')} = ${sq(at(v, q) * 5)}, ÷ 5 = **${sq(at(v, q))}**, or ${rootOf(at(v, q))}\n- Market: average **${mean}%**; variance ${m.map((x) => `${bare(x)}²`).join(' + ')} = ${sq(vm * 5)}, ÷ 5 = **${sq(vm)}**, or ${rootOf(vm)}` },
      { text: `**(b) Betas**\nBeta = covariance with the market ÷ variance of the market.\n- ${at(names, p)}: (${show(p)}) ÷ 5 = ${sq(at(cov, p))}; beta ${sq(at(cov, p))} ÷ ${sq(vm)} = **${plain(at(betas, p))}**\n- ${at(names, q)}: (${show(q)}) ÷ 5 = ${sq(at(cov, q))}; beta ${sq(at(cov, q))} ÷ ${sq(vm)} = **${plain(at(betas, q))}**` },
      {
        text: '**(c) Two parts of each variance**\nMarket part = beta² × variance of the market. Own part = the rest.',
        tables: [table(['Share', 'Variance', 'Market part', 'Own part', 'Explained by the market'], [line(p), line(q)])],
      },
      { text: `The variances differ by **${sq(Math.abs(at(v, 0) - at(v, 1)))}**. As standard deviations, the own risks are ${rootOf(at(own, p))} for ${at(names, p)} and ${rootOf(at(own, q))} for ${at(names, q)}.` },
      {
        text: [
          '**(d) Riskier for whom?**',
          `- **For ${one}: ${names[0]}.** With one share only, all of its variance is felt. ${sq(at(v, 0))} is more than ${sq(at(v, 1))}.`,
          `- **For ${two}: ${names[1]}.** In a wide spread, own risk of one small holding is offset by others. Market risk stays, and here beta is ${plain(at(betas, 1))} against ${plain(at(betas, 0))}.`,
          'So the same share can be the safer and the riskier one. It depends on what else is held. Five years are a short record, and both betas may be different in the years to come.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Averages, and the distances of each year from them'),
      step(1, 'Three variances, each divided by 5'),
      step(1, 'Covariances with the market, with their signs'),
      step(1, `Betas of ${plain(at(betas, p))} and ${plain(at(betas, q))}`),
      step(1, 'Market part with beta squared, and own part as the rest'),
      step(1, `Total risk counts for ${one}, so ${names[0]} is riskier`),
      step(1, `Beta counts for ${two}, so ${names[1]} is riskier`),
    ],
    watch: [
      'Take each distance from the average of its own column.',
      'Add up and subtract variances only. The roots come last.',
      'In (d), ask what else the person holds before you name a measure.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [x, y, m] = [1, 2, 3].map((i) => cells(s, i)) as [number[], number[], number[]];
  const c = (a: readonly number[], b: readonly number[]) => dot(a, b) / 5 - (add(a) * add(b)) / 25;
  const [vx, vy, vm] = [c(x, x), c(y, y), c(m, m)];
  const [px, py] = [c(x, m) ** 2 / vm, c(y, m) ** 2 / vm];
  const heads = s.prompt.tables?.[0]?.head ?? [];
  const text = answerTextOf(s);
  const [wild, tied] = [vx > vy ? heads[1] : heads[2], px > py ? heads[1] : heads[2]];
  return wild !== tied && new RegExp(`\\*\\*For \\w+: ${wild}\\.\\*\\* With one`).test(text) && new RegExp(`\\*\\*For \\w+: ${tied}\\.\\*\\* In a wide`).test(text)
    && agrees(s, { vm, v0: vx, v1: vy, m0: px, o0: vx - px, gap: Math.abs(vx - vy) });
}

export const yearsUnit = unitsFor('V28')(2, 'The same share, safer for one and riskier for the other', 'Averages, variances and betas from five years, the split of each variance, and which share is riskier for whom', { build: patient(build, 1500), verify });

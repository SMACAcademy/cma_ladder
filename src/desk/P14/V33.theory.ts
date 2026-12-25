/** V33.d4: a case without figures. One market factor is not enough for a fund; arbitrage pricing explained; then fund alpha, the choice of factors, or the index model. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; what: string; force: string; how: string; other: string }
const CASES: Case[] = [
  { firm: 'Samundar Shipping Fund', what: 'shares of ports and ship owners', force: 'the price of ship’s fuel', how: 'dear fuel eats into the profit of nearly all its shares', other: 'the volume of world trade' },
  { firm: 'Harit Farm Fund', what: 'shares of makers of seeds, tractors and fertiliser', force: 'the monsoon', how: 'a poor monsoon hits the sales of nearly all its shares at once', other: 'the price of natural gas' },
  { firm: 'Vastra Export Fund', what: 'shares of textile firms that sell abroad', force: 'the value of the rupee', how: 'a strong rupee lowers what nearly all its firms earn at home', other: 'the price of cotton' },
  { firm: 'Niwas Housing Fund', what: 'shares of builders and home lenders', force: 'long-term interest rates', how: 'dearer home loans slow the business of nearly all its firms', other: 'the growth of incomes in the cities' },
  { firm: 'Urja Power Fund', what: 'shares of power stations and grid firms', force: 'the price of coal', how: 'dear coal lowers the margins of nearly all its firms', other: 'the pace of industrial output' },
  { firm: 'Safar Travel Fund', what: 'shares of airlines and hotels', force: 'the oil price', how: 'dear oil makes journeys costly for the guests of nearly all its firms', other: 'the spending of households' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const first = (x: Case): Part => ({
  ask: '(a) Explain to the trustees why one market beta may miss an important risk of this fund, and how arbitrage pricing theory deals with it. (4 marks)',
  title: '(a) More than one common force',
  points: [
    `**What one beta leaves out.** The capital asset pricing model pays for one risk, the link with the market. For the ${x.firm}, ${x.how}. This force, ${x.force}, does not run in step with the market, so beta shows only a part of it.`,
    `**Why spreading does not help.** The fund holds ${x.what}. The news of a single firm cancels out among many. But this force moves them all the same way, so it stays, however many such shares are bought.`,
    `**How the theory works.** The return of a fund follows several common factors, for instance ${x.force} and ${x.other}. For each factor the fund has a sensitivity. The expected return is the risk-free rate plus each sensitivity × the price of its factor. The price is the extra return for a sensitivity of 1.`,
    '**Why prices keep to it.** Two widely spread funds with the same sensitivities must return the same. If one returns more, traders buy it and sell the other, without own money and without factor risk. Their trades close the gap. No market portfolio is needed for this, and no equal beliefs of all investors.',
  ],
  guide: [`the pricing model with one beta, and ${x.force} as a risk beside it`, 'common force that does not cancel out among such shares', 'risk-free rate plus sensitivities × factor prices', 'gain without risk as the force that keeps prices in line'],
});

const SECOND: Record<'alpha' | 'choice' | 'index', (x: Case) => Part> = {
  alpha: () => ({
    ask: '(b) The manager shows an alpha of 2 points a year in the capital asset pricing model. In a three-factor model it is nil. Explain the three factors and what the trustees should conclude. (3 marks)',
    title: '(b) Alpha and three factors',
    points: [
      '**The factors.** They are the market less the risk-free rate, shares of small firms less those of large ones, and shares with a high book-to-price ratio less those with a low one. The last two stand for size and value.',
      '**What the result means.** The fund leans towards small or cheaply priced firms. Such shares gave more over the period. The simple model calls this lead alpha, while the wider one names its source.',
      '**Conclusion.** Alpha is always measured against a model. What a simple rule can copy is not skill, so the trustees should not pay a high fee for it. They should also ask whether they want this lean, as such shares can trail the market for years.',
    ],
    guide: ['market, size and value, each as a difference of two returns', 'lean towards small or cheap firms as the source of the lead', 'no higher fee, or a decision on whether the lean is wanted'],
  }),
  choice: (x) => ({
    ask: '(b) An analyst offers a model with twelve factors, as “it explains the past best”. What should the trustees ask before they use it? (3 marks)',
    title: '(b) How many factors?',
    points: [
      '**Fit is not forecast.** Each further factor makes the fit to past returns better or leaves it the same, even if it is pure chance. The trustees should ask how the model did in years and markets that were not used to build it.',
      `**Is there a reason?** The theory does not name the factors. So each one needs a cause that touches many firms and that investors want to be paid for. For this fund ${x.force} has such a cause. Other factors may have none.`,
      '**Errors and work.** Each factor needs a sensitivity for every share and a price, and each of these is an estimate with an error. A model with two or three sound factors can serve the trustees better than one with twelve.',
    ],
    guide: ['fit to the past against a test on new data', 'economic reason for each factor, as the theory names none', 'errors of estimates that grow with each factor'],
  }),
  index: (x) => ({
    ask: '(b) The adviser finds the risk of this fund with the single index model. What does that model assume, what does it save, and why is its figure doubtful here? (3 marks)',
    title: '(b) The single index model',
    points: [
      '**What it assumes.** The return of each share is alpha + beta × return of the index + an own part. The own parts of two shares are not related to each other. So shares are linked only through the index.',
      '**What it saves.** For each share, alpha, beta and own variance are enough, with two figures for the index. All covariances follow from the betas. Without the model, a covariance is needed for every pair of shares.',
      `**Why it is doubtful here.** The fund holds ${x.what}. Their own parts are related through ${x.force}. The model takes this link as nil, so the risk it shows is too low. A second factor, or measured covariances, would help.`,
    ],
    guide: ['alpha, beta and own part, with own parts that are not related', 'three figures a share and two for the index in place of a covariance for each pair', `risk shown too low, as the shares are linked through ${x.force}`],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [first(x), SECOND[rng.pick(['alpha', 'choice', 'index'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `A college trust wants to buy units of the ${x.firm}, which holds ${x.what}. Its beta with the market is 1, so one trustee says: “It carries the same risk as the market and should return the same.” Another trustee points out that ${x.how}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Say what a factor price is. It is an extra return and not the return of the factor itself.',
      'The theory does not fix the number or the names of the factors.',
      'Keep a model that describes movements apart from one that sets a fair return.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.includes(`units of the ${v.firm},`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.what, x.force, x.how, x.other].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('V33')(4, 'Case: a fund with a beta of 1 and another risk', 'Why one beta is not enough and how arbitrage pricing works; then fund alpha, the number of factors, or the single index model', { build, verify });

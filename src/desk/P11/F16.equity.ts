/** F16.d3: the cost of equity of one company by four approaches. */
import { capmCost, growthCost, retentionGrowth } from '@/engine/finance/capital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { percentCheck, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F16');

/** Share paid out, return on what is kept, and earnings over price (all %), with whole results throughout. */
const PAYOUTS = [
  { out: 40, keepAt: [10, 15], yields: [10, 15, 20] },
  { out: 50, keepAt: [10, 12, 14, 16], yields: [8, 10, 12, 14, 16] },
  { out: 60, keepAt: [10, 15, 20], yields: [10, 15] },
] as const;
const MARKETS = [[0.8, 5], [1.2, 5], [1.4, 5], [1.25, 8], [1.5, 6], [0.75, 8], [1.6, 5], [0.9, 10], [1.1, 10]] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const { out, keepAt, yields } = rng.pick(PAYOUTS);
  const [ret, ep] = [rng.pick(keepAt), rng.pick(yields)];
  const eps = rng.step(10, 60, 5);
  const price = (eps * 100) / ep;
  const next = (eps * out) / 100;
  const dy = (ep * out) / 100;
  const growth = retentionGrowth(100 - out, ret);
  const [beta, premium] = rng.pick(MARKETS);
  const free = rng.int(6, 8);
  const market = free + premium;
  const [kg, km] = [growthCost(next, price, growth), Math.round(capmCost(free, beta, market) * 1e6) / 1e6];
  if (!whole(price, next, dy, growth, kg, km) || price < 80 || kg < 9 || kg > 20 || new Set([dy, kg, ep, km]).size < 4 || km < 9) return null;
  const spread = Math.abs(kg - km);
  if (spread > 6) return null;
  const higher = ret > kg;

  return {
    prompt: {
      text: `The directors of ${firm} disagree about what its equity costs. The first says that the company pays only the dividend. The second wants to count all the earnings. The third points out that dividends grow, and the fourth that the shares are ${beta > 1 ? 'riskier' : 'less risky'} than the market. The finance team gives them the figures below.\n\n(a) Work out the next dividend per share and the rate at which dividends will grow.\n(b) Work out the cost of equity by each of the four approaches: dividend and price, dividend and growth, earnings and price, and the capital asset pricing model.\n(c) Which of the first three fits this company best, and why? Why does the asset pricing model give a different figure again?`,
      tables: [
        {
          head: ['Particulars', 'Figure'],
          rows: [
            ['Expected earnings per share, next year', inr(eps)],
            ['Share of earnings paid out each year', `${out}%`],
            ['Return earned on profit that is kept', `${ret}%`],
            ['Market price of a share', inr(price)],
            ['Yield on government securities', `${free}%`],
            ['Return expected from the market', `${market}%`],
            ['Beta of the shares', String(beta)],
          ],
        },
      ],
    },
    conventions: ['The share paid out and the return on kept profit will stay as they are.', 'Growth of dividends = share of earnings kept × return on it.', 'The company has no preference shares.'],
    checkpoints: [
      rupeeCheck('next', 'Next dividend per share', next, 'The part of next year’s earnings that is paid out.', undefined, 0),
      percentCheck('growth', 'Growth of dividends', growth, 'Use the share that is kept, and not the share paid out.'),
      percentCheck('dy', 'Cost by dividend and price', dy, 'The next dividend against the market price.', (o) => ((o.next ?? 0) / price) * 100),
      percentCheck('kg', 'Cost by dividend and growth', kg, 'The dividend yield with the growth added.', (o) => (o.dy ?? 0) + (o.growth ?? 0)),
      percentCheck('ep', 'Cost by earnings and price', ep, 'All the earnings of a share against its price.'),
      percentCheck('km', 'Cost by the capital asset pricing model', km, 'Beta goes with the premium, and not with the whole return of the market.'),
    ],
    answer: [
      { text: `**(a) Dividend and growth**\nNext dividend: ${inr(eps)} × ${out}% = ${inr(next)}.\nGrowth: (100% − ${out}%) × ${ret}% = ${pct(growth)} a year.` },
      {
        text: '**(b) Cost of equity**',
        tables: [
          statement('Four approaches', ['Working', 'Cost'], [
            ['Dividend and price', `${inr(next)} ÷ ${inr(price)}`, pct(dy)],
            ['Dividend and growth', `${inr(next)} ÷ ${inr(price)} + ${pct(growth)}`, pct(kg)],
            ['Earnings and price', `${inr(eps)} ÷ ${inr(price)}`, pct(ep)],
            ['Capital asset pricing model', `${free}% + ${beta} × (${market}% − ${free}%)`, pct(km)],
          ]),
        ],
      },
      {
        text: `**(c) Which fits?**\nDividend and growth fits best, at ${pct(kg)}. The company keeps ${100 - out}% of its earnings and puts them to work at ${ret}%, so its dividend will rise by ${pct(growth)} a year. The first approach takes the dividend as fixed, and so leaves the growth out.\nThe earnings approach treats kept profit as if it earned just the cost of equity. Here it earns ${ret}%, which is ${higher ? 'more' : 'less'} than ${pct(kg)}, so that approach gives too ${higher ? 'low' : 'high'} a figure.\nThe asset pricing model does not use dividends or earnings at all. It builds the cost from the risk-free rate and the market risk of the share, with a beta of ${beta}. Growth, beta and the premium of the market are all estimates, so the results differ. A careful analyst checks them again, and may then take a figure between ${pct(Math.min(kg, km))} and ${pct(Math.max(kg, km))}.`,
      },
    ],
    guide: [
      step(1, `Next dividend of ${inr(next)} and growth of ${pct(growth)}, worked from the share kept`),
      step(1, `Dividend and price: ${pct(dy)}`),
      step(1, `Dividend and growth: ${pct(kg)}`),
      step(1, `Earnings and price: ${pct(ep)}`),
      step(1, `Asset pricing model: ${pct(km)}, with beta on the premium only`),
      step(1, 'Chooses dividend and growth, since kept profit makes the dividend rise'),
      step(1, 'Explains that the asset pricing model starts from market risk, and that all the inputs are estimates'),
    ],
    watch: [
      'Growth comes from what is **kept**. Using the share paid out is a common slip.',
      'The earnings are those of next year, so the dividend is the next one already. Do not raise it by the growth.',
      'In part (c), use the facts of this company. A list of general merits earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const [e, out, ret, p] = [f('Expected earnings per share, next year'), f('Share of earnings paid out each year') / 100, f('Return earned on profit that is kept'), f('Market price of a share')];
  const [free, market, beta] = [f('Yield on government securities'), f('Return expected from the market'), f('Beta of the shares')];
  const g = ret - ret * out;
  return agrees(s, { next: e * out, growth: g, dy: (100 * e * out) / p, kg: (100 * e * out) / p + g, ep: (100 * e) / p, km: beta * market + (1 - beta) * free });
}

export const equityUnit = unitOf(3, 'One company, four costs of equity', 'The cost of equity by dividends, growth, earnings and the asset pricing model, with a choice', { build, verify });

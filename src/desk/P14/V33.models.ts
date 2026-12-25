/** V33.d5: one share judged with one market factor and with four factors, a forecast from three states, a fair price, and what to do if the two models disagree. */
import type { Rng } from '@/generators/rng';
import { requiredReturn } from '@/engine/finance/riskReturn';
import { factorReturn } from '@/engine/investment/factorModels';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, bare, cells, dec, near, patient, points, rate, readRate, sign, sum, tidy } from './V33.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

/** `minus`: the factor whose rise harms the firm. */
const CASES = [
  { firm: 'Lahar Shipping', minus: 3, factors: ['Industrial output', 'Inflation', 'The dollar in rupees', 'The oil price'], states: ['World trade grows fast', 'World trade grows slowly', 'World trade shrinks'] },
  { firm: 'Dhanush Exports', minus: 3, factors: ['Household spending abroad', 'Inflation', 'The dollar in rupees', 'Interest rates'], states: ['Strong orders', 'Usual orders', 'Weak orders'] },
  { firm: 'Pavan Turbines', minus: 1, factors: ['Growth of the economy', 'The price of steel', 'Inflation', 'The price of coal'], states: ['Many new wind parks', 'Some new wind parks', 'Hardly any new wind parks'] },
  { firm: 'Griha Home Loans', minus: 2, factors: ['Growth of the economy', 'Inflation', 'Interest rates', 'Household incomes'], states: ['Housing boom', 'Steady demand', 'Housing slump'] },
] as const;
const CHANCES = [[0.25, 0.5, 0.25], [0.3, 0.5, 0.2], [0.2, 0.5, 0.3], [0.3, 0.4, 0.3], [0.2, 0.6, 0.2]] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const who = rng.pick(['Farida', 'Gopal', 'Mercy', 'Sukhdev', 'Ila']);
  const [f, p] = [rng.pick([5, 6, 7]), rng.pick([5, 6, 7, 8])];
  const beta = rng.pick([0.8, 0.9, 1.1, 1.2, 1.3, 1.4]);
  const prices = [rng.pick([3, 4, 5]), rng.pick([1.5, 2, 3]), rng.pick([1, 1.5, 2]), rng.pick([1, 2, 2.5])];
  const { minus } = c;
  const bs = [rng.pick([0.7, 0.9, 1.1, 1.3]), rng.pick([0.4, 0.6, 0.8]), rng.pick([0.5, 0.8, 1.2]), rng.pick([0.4, 0.8, 1.2])].map((b, i) => (i === minus ? -b : b));
  const [capm, apt] = [requiredReturn(f, beta, f + p), factorReturn(f, bs, prices)];
  const price = rng.pick([200, 250, 400, 500, 800]);
  const chances = rng.pick(CHANCES);
  const values = [rng.int(22, 40), rng.int(8, 18), rng.int(-20, 2)].map((r) => tidy(price * (1 + r / 100)));
  const later = sum(values.map((v, i) => v * at(chances, i)));
  const expects = tidy((later / price - 1) * 100);
  const exact = later / (1 + apt / 100);
  const fair = near(exact);
  if (!clean(later, expects * 1000, capm * 1000, apt * 1000) || values.some((v) => !Number.isInteger(v)) || Math.abs((exact % 1) - 0.5) < 0.02) return null;
  if (Math.min(Math.abs(apt - capm), Math.abs(expects - capm)) < 0.8 || Math.abs(expects - apt) < 1.5 || Math.max(Math.abs(expects - apt), Math.abs(apt - capm)) > 4) return null;
  const [cheapOne, cheap] = [expects > capm, expects > apt];
  const same = cheapOne === cheap;
  const parts = bs.map((b, i) => tidy(b * at(prices, i)));
  const top = parts.indexOf(Math.max(...parts.slice(1)));
  const low = (x: boolean) => (x ? 'too low' : 'too high');
  const act = cheap ? 'buy more shares' : 'sell the shares';
  return {
    prompt: {
      text: `${who} holds shares of ${c.firm}, which stand at ${inr(price)} today. An adviser sets the risk-free rate at ${f}% and the market premium at ${p} points. The beta of the share with the market is ${beta}. The adviser has also estimated a model with four factors. The second table shows what a share will be worth in a year, dividend included.\n\n(a) Which return does the capital asset pricing model require?\n(b) Which return does arbitrage pricing theory call for with the four factors?\n(c) Which return can be expected at the price of today?\n(d) Is the price too high or too low in each of the two models? At what price today would the share be fair in the model with four factors?\n(e) Why do the two models give different figures? Should ${who} buy more shares or sell?`,
      tables: [
        { caption: 'Four factors', head: ['Factor', 'Factor price', 'Sensitivity of the share'], rows: c.factors.map((x, i) => [x, rate(at(prices, i)), sign(at(bs, i))]) },
        { caption: 'Value of one share in a year', head: ['State', 'Probability', 'Value with dividend'], rows: c.states.map((x, i) => [x, String(at(chances, i)), inr(at(values, i))]) },
      ],
    },
    conventions: ['The factor price is the extra return for a sensitivity of 1.', 'Round the fair price to the nearest rupee. Ignore tax and dealing costs.'],
    checkpoints: [
      amount('capm', `Gain a year on ${inr(LAKH)} that the capital asset pricing model requires`, near(capm * 1000), 'Risk-free rate + beta × market premium. The premium is given, not the market return.'),
      amount('apt', `Gain a year on ${inr(LAKH)} that the model with four factors calls for`, near(apt * 1000), 'Each sensitivity earns the price of its own factor. Mind the sign.'),
      amount('later', 'Expected value of one share in a year', later, 'Weigh the three values with their probabilities.'),
      amount('gain', `Expected gain a year on ${inr(LAKH)} at the price of today`, near(expects * 1000), 'Set the expected value against the price of today.', (o) => near(((o.later ?? 0) / price - 1) * LAKH), 0.001),
      amount('fair', 'Fair price today in the model with four factors', fair, 'Discount the expected value at the return of (b).', (o) => near((o.later ?? 0) / (1 + (o.apt ?? 0) / LAKH))),
    ],
    answer: [
      { text: `**(a) One factor: the market**\n${f}% + ${beta} × ${p}% = **${rate(capm)}**, that is ${inr(capm * 1000)} on ${inr(LAKH)}.` },
      {
        text: '**(b) Four factors**',
        tables: [{
          caption: 'Return called for, in points',
          head: ['Source', 'Working', 'Points'],
          rows: [['Risk-free rate', '', bare(f)], ...c.factors.map((x, i) => [x, `${sign(at(bs, i))} × ${at(prices, i)}`, `${sign(at(parts, i))}`]), ['**Total**', '', `**${bare(apt)}**`]],
        }],
      },
      { text: `The share has to return **${rate(apt)}**, that is ${inr(apt * 1000)} on ${inr(LAKH)}.` },
      { text: `**(c) Forecast**\n${values.map((v, i) => `${at(chances, i)} × ${inr(v)}`).join(' + ')} = **${inr(later)}**.\n${inr(later)} ÷ ${inr(price)} − 1 = **${rate(expects, 3)}**, that is ${inr(expects * 1000)} on ${inr(LAKH)}.` },
      { text: `**(d) Two verdicts and a fair price**\n- Market factor alone: ${rate(expects, 3)} is ${points(expects - capm, 3)} ${cheapOne ? 'more' : 'less'} than required. The price is **${low(cheapOne)}**.\n- Four factors: ${rate(expects, 3)} is ${points(expects - apt, 3)} ${cheap ? 'more' : 'less'} than called for. The price is **${low(cheap)}**.\nFair price with four factors: ${inr(later)} ÷ ${bare(1 + apt / 100, 5)} = **${inr(fair)}**.` },
      {
        text: [
          '**(e) Why the figures differ, and advice**',
          `The capital asset pricing model pays for one risk only, the link with the market. The other model pays for each common force by itself. Beside the first factor, “${c.factors[top as 0]}” adds most (${sign(at(parts, top))}), and “${c.factors[minus as 1]}” takes ${points(at(parts, minus))} off, as the share gains when this factor surprises on the low side. One market beta cannot show this.`,
          `**${who} should ${act}.** ${same ? `Both models say that the price is ${low(cheap)}, so the advice does not hang on the choice between them.` : `The two models disagree. The figure with four factors counts, as it also holds the risks that beta leaves out. But the case is weaker than if both agreed.`} The step pays until the price is near ${inr(fair)}.`,
          `Two limits: four sensitivities and four prices are estimates, each with an error. And the theory is proved for widely spread portfolios. For a single share it holds only roughly${cheap ? ', so the share should stay a small part of the wealth' : ', so a new look at the estimates should come before the sale'}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Required return of ${rate(capm)} from the market beta`),
      step(1, `Return of ${rate(apt)} from four factors, with the sign of “${c.factors[minus as 1]}” kept`),
      step(1, `Expected value of ${inr(later)} and a return of ${rate(expects, 3)}`),
      step(1, `Price ${low(cheapOne)} with one factor and ${low(cheap)} with four, each with its reason`),
      step(1, `Fair price of ${inr(fair)}`),
      step(1, 'Reason for the difference: one paid risk against several'),
      step(1, `Advice to ${act}, with a limit of the models`),
    ],
    watch: [
      'The market premium is the market return less the risk-free rate already. Do not take the risk-free rate off again.',
      'A sensitivity below nil lowers the return that is called for.',
      'A share that returns more than it has to is cheap, not dear.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [f, p, b, price] = [dec(s, /risk-free rate at (\d+)%/), dec(s, /premium at (\d+) points/), dec(s, /with the market is (\d\.\d)\./), dec(s, /stand at ₹ ([\d,]+) today/)];
  const [lambda, load] = [cells(s, 1), (s.prompt.tables?.[0]?.rows ?? []).map((r) => readRate(r[2]?.replace('+', '')))];
  const rows = (s.prompt.tables?.[1]?.rows ?? []).map((r) => [Number(r[1]), Number(r[2]?.replace(/[₹,\s]/g, ''))] as const);
  const later = rows.reduce((t, [q, v]) => t + q * v, 0);
  const apt = lambda.reduce((t, x, i) => t + x * at(load, i), f);
  const fair = later / (1 + apt / 100);
  return Math.abs(rows.reduce((t, [q]) => t + q, 0) - 1) < 1e-9 && s.answer.some((a) => a.text.includes('should buy more shares')) === fair > price
    && agrees(s, { capm: near((f + b * p) * 1000), apt: near(apt * 1000), later: near(later), gain: near((later / price - 1) * LAKH), fair: near(fair) });
}

export const modelsUnit = unitsFor('V33')(5, 'Two models and one forecast', 'Required return with one and with four factors, a forecast from three states, a fair price, and advice if the models disagree', { build: patient(build, 4000), verify });

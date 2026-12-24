/** F03.d4: four holdings: beta of the whole, required and expected gain in rupees, prices judged, and beta brought down. */
import { requiredReturn } from '@/engine/finance/riskReturn';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, column, dot, grab, plainCheck, rate, rupeeCheck, statement, sum } from './F03.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F03');
const NAMES = ['Kaveri Steel', 'Nila Foods', 'Tungabhadra Motors', 'Periyar Pharma'] as const;

function build(rng: Rng): DeskSheet | null {
  const free = rng.pick([5, 6, 7]);
  const premium = rng.pick([6, 7, 8, 9]);
  const market = free + premium;
  const total = rng.pick([1_000_000, 2_000_000, 4_000_000]);
  const shares = rng.shuffle(rng.pick([[30, 20, 35, 15], [25, 25, 40, 10], [20, 30, 35, 15], [15, 25, 40, 20]] as const));
  const value = shares.map((x) => (x * total) / 100);
  const betas = [rng.pick([1.1, 1.2, 1.3]), rng.pick([0.5, 0.6, 0.7]), rng.pick([1.4, 1.5, 1.6]), rng.pick([0.8, 0.9])];
  const need = betas.map((b) => roundTo(requiredReturn(free, b, market), 4));
  const low = rng.int(1, 3);
  const gaps = rng.shuffle([0, 1, 2, 3].map((i) => rng.pick([0.5, 1, 1.5, 2, 2.5]) * (i < low ? 1 : -1)));
  const offers = need.map((x, i) => roundTo(x + at(gaps, i), 4));
  const weighted = dot(value, betas);
  const beta = roundTo(weighted / total, 4);
  const required = (total * free) / 100 + (weighted * premium) / 100;
  const hoped = dot(value, offers) / 100;
  if (hoped === required || beta < 0.95) return null;
  // The riskiest share is sold in part and the money lent at the risk-free rate.
  const target = Math.floor(beta * 10) / 10 - 0.1;
  const sell = (weighted - target * total) / at(betas, 2);
  if (!Number.isInteger(Math.round(sell * 1e6) / 1e6) || sell % 100 !== 0 || sell > 0.9 * at(value, 2)) return null;
  const t = toDecimals(target, 1);
  const above = hoped > required;
  const pct = (x: number) => rate((x / total) * 100);
  return {
    prompt: {
      text: `A trust holds the four shares in the table and nothing else. The risk-free rate is ${free}%, and the market is expected to return ${market}%.\n\n(a) Find the beta of the whole portfolio.\n(b) What gain in rupees should the trust require for the year under the capital asset pricing model? What gain does it expect?\n(c) Which shares lie above the security market line, and which below? What does this say about their prices?\n(d) The trustees want a portfolio beta of ${t}. They will sell a part of ${NAMES[2]} and put the money into treasury bills, taken as risk-free. For how many rupees must they sell?`,
      tables: [{ head: ['Share', 'Market value (₹)', 'Beta', 'Expected return'], rows: NAMES.map((x, i) => [x, num(at(value, i)), String(at(betas, i)), rate(at(offers, i))]) }],
    },
    conventions: ['Weights are based on market values. Ignore tax and the costs of selling.'],
    checkpoints: [
      rupeeCheck('weighted', 'Market values × betas, added up', weighted, 'Each beta counts with the money in its share.'),
      rupeeCheck('required', 'Gain required for the year', required, 'The risk-free rate on the whole sum, and the premium on the sum weighted by beta.', (o) => (total * free) / 100 + ((o.weighted ?? 0) * premium) / 100, 100),
      rupeeCheck('hoped', 'Gain expected for the year', hoped, 'Each share earns its own expected return on its own value.'),
      rupeeCheck('sell', `Part of ${NAMES[2]} to be sold`, sell, 'Every rupee moved to treasury bills takes away the beta of the share sold.', (o) => ((o.weighted ?? 0) - target * total) / at(betas, 2), 100),
      plainCheck('count', 'Number of shares that are priced too low', low, 'Work out the required return for each beta and compare.'),
    ],
    answer: [
      {
        text: '**(a) Beta of the portfolio**',
        tables: [statement('Weights and betas', ['Market value (₹)', 'Beta', 'Value × beta (₹)'], [...NAMES.map((x, i) => [x, at(value, i), String(at(betas, i)), roundTo(at(value, i) * at(betas, i), 4)] as const), ['**Total**', total, '', weighted]])],
      },
      { text: `Beta = ${inr(weighted)} ÷ ${inr(total)} = **${beta}**.` },
      { text: `**(b) Required and expected gain**\nRequired return = ${free}% + ${beta} × (${market}% − ${free}%) = ${rate((required / total) * 100, 3)}. On ${inr(total)} this is **${inr(required)}**.\nExpected gain = ${NAMES.map((_, i) => `${inr(at(value, i))} × ${rate(at(offers, i))}`).join(' + ')} = **${inr(hoped)}**, or ${pct(hoped)}.\nThe portfolio as a whole is expected to give ${inr(Math.abs(hoped - required))} ${above ? 'more' : 'less'} than its risk calls for.` },
      {
        text: `**(c) Each share against the line**\nPriced too low: **${low}** of the four. Priced too high: ${4 - low}.`,
        tables: [{ caption: 'Required and expected return', head: ['Share', 'Required', 'Expected', 'Difference in points', 'Price'], rows: NAMES.map((x, i) => [x, rate(at(need, i)), rate(at(offers, i)), rate(at(gaps, i)).replace('%', ''), at(gaps, i) > 0 ? 'Too low (above the line)' : 'Too high (below the line)']) }],
      },
      { text: `**(d) Bringing beta down to ${t}**\nWanted: ${t} × ${inr(total)} = ${inr(Math.round(target * total))} of value × beta, against ${inr(weighted)} now. So ${inr(Math.round(weighted - target * total))} has to go.\nEach rupee moved out of ${NAMES[2]} takes away ${at(betas, 2)}, as treasury bills have a beta of nil.\nSale: ${inr(Math.round(weighted - target * total))} ÷ ${at(betas, 2)} = **${inr(sell)}**.` },
    ],
    guide: [
      step(1, `Values × betas of ${inr(weighted)}`),
      step(0.5, `Beta of the portfolio: ${beta}`),
      step(1, `Required gain of ${inr(required)}`),
      step(1, `Expected gain of ${inr(hoped)}`),
      step(1, 'Required return worked out for each of the four shares'),
      step(1, 'Shares above the line are priced too low, and shares below it too high'),
      step(1, `Fall of ${inr(Math.round(weighted - target * total))} needed in value × beta`),
      step(0.5, `Sale of ${inr(sell)}`),
    ],
    watch: [
      'Weigh betas by market value, and never take their plain average.',
      'A share with a high expected return may still be too dear, if its beta is high.',
      'Selling a rupee of a share takes away its **beta**, and not one full rupee of value × beta.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, b, r] = [column(s, 1), column(s, 2), column(s, 3)];
  const [free, market] = [grab(s, /risk-free rate is (\d+)%/), grab(s, /to return (\d+)%/)];
  const target = Number(/portfolio beta of (\d\.\d)/.exec(s.prompt.text)?.[1]);
  const weighted = sum(v.map((x, i) => x * at(b, i)));
  const required = sum(v.map((x, i) => (x * (free + at(b, i) * (market - free))) / 100));
  const low = r.filter((x, i) => x - free - at(b, i) * (market - free) > 1e-9).length;
  return agrees(s, { weighted: Math.round(weighted), required: Math.round(required), hoped: Math.round(sum(v.map((x, i) => (x * at(r, i)) / 100))), sell: Math.round((weighted - target * sum(v)) / at(b, 2)), count: low });
}

export const portfolioUnit = unitOf(4, 'A trust and its four shares', 'Portfolio beta, required and expected gain in rupees, prices against the market line, and a sale that lowers beta', { build, verify });

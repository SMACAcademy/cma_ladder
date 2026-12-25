/** V33.d2: the risk of a small fund in the single index model, and what happens if two of its shares are linked beyond the index. */
import type { Rng } from '@/generators/rng';
import { indexCovariance, portfolioInIndexModel } from '@/engine/investment/factorModels';
import type { DeskSheet } from '../types';
import { LAKH, at, bare, about, cells, dec, get, near, patient, plainCheck, rate, sum, tidy } from './V33.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const FUNDS = [
  { owner: 'The Udaan Teachers’ Trust', a: 'Kumkum Spices', b: 'Vajra Cement', c: 'Setu Cement', trade: 'cement makers', force: 'the price of coal and the building season' },
  { owner: 'The Sneh Hospital Fund', a: 'Nadi Software', b: 'Parvaz Airways', c: 'Megh Airways', trade: 'airlines', force: 'the price of jet fuel' },
  { owner: 'The Pragati Sports Trust', a: 'Ganna Sugar', b: 'Loha Steel', c: 'Fauladi Steel', trade: 'steel makers', force: 'the price of ore and the demand of builders' },
  { owner: 'The Vidya Library Fund', a: 'Suvas Soaps', b: 'Prabhat Bank', c: 'Sandhya Bank', trade: 'banks', force: 'bad loans and interest rates' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(FUNDS);
  const names = [c.a, c.b, c.c];
  const sm = rng.pick([15, 20]);
  const betas = sm === 20 ? [rng.pick([0.5, 0.6, 0.7, 0.8]), rng.pick([1.1, 1.2, 1.4]), rng.pick([0.9, 1, 1.3, 1.5])] : [rng.pick([0.4, 0.6, 0.8]), rng.pick([1.2, 1.4]), rng.pick([1, 1.6])];
  const risks = betas.map((b) => Math.round(b * sm) + rng.int(4, 14));
  const owns = risks.map((r, i) => tidy(r * r - (at(betas, i) * sm) ** 2));
  const w = rng.pick([[0.4, 0.3, 0.3], [0.5, 0.3, 0.2], [0.3, 0.3, 0.4], [0.2, 0.4, 0.4], [0.4, 0.4, 0.2]]);
  const value = rng.step(20, 80, 10) * LAKH;
  const pf = portfolioInIndexModel(w.map((x, i) => ({ weight: x, beta: at(betas, i), own: at(owns, i) })), sm * sm);
  const model = indexCovariance(at(betas, 1), at(betas, 2), sm * sm);
  const link = rng.pick([0.4, 0.5, 0.6, 0.7]);
  const real = Math.round((model + link * Math.sqrt(at(owns, 1) * at(owns, 2))) / 10) * 10;
  const more = tidy(2 * at(w, 1) * at(w, 2) * (real - model));
  const [total, truth] = [near(pf.total), near(pf.total + more)];
  const [s0, s1] = [Math.sqrt(pf.total), Math.sqrt(pf.total + more)];
  const breaks = rng.bool();
  const limit = breaks ? Math.floor(s1 * 2 - 0.1) / 2 : Math.ceil(s1 * 2 + 0.4) / 2;
  if (!clean(at(owns, 0), at(owns, 1), at(owns, 2), model, total, truth) || (breaks && limit <= s0 + 0.1) || [pf.total, pf.total + more].some((x) => Math.abs((x % 1) - 0.5) < 0.05) || truth - total < 12 || Math.max(truth, model, ...owns) >= 1000) return null;
  const ownNow = tidy(pf.own + more);
  return {
    prompt: {
      text: `${c.owner} holds shares of three companies worth ${inr(value)}. Its rules allow a standard deviation of ${rate(limit)} at the most. The adviser uses the single index model. The standard deviation of the index is ${sm}%.\n\n(a) Split the variance of each share into a market part and an own part.\n(b) Which covariance does the model give for ${c.b} and ${c.c}?\n(c) Find the variance and the standard deviation of the fund in the model. How much of the variance is own risk?\n(d) Past returns show a covariance of ${real} between ${c.b} and ${c.c}, both of them ${c.trade}. Explain the difference, and correct the variance of the fund.\n(e) Does the fund keep its rule? What do you advise the trustees?`,
      tables: [{ head: ['Share', 'Part of the money', 'Beta', 'Standard deviation'], rows: names.map((n, i) => [n, `${near(at(w, i) * 100)}%`, String(at(betas, i)), `${at(risks, i)}%`]) }],
    },
    conventions: ['Take returns in percent, as 12 and not 0.12. Variances and covariances are then in percent squared.', `The other two pairs of shares are linked only through the index.`],
    checkpoints: [
      plainCheck('ownB', `Own variance of ${c.b}, in percent squared`, at(owns, 1), 'Total variance less beta squared × variance of the index.'),
      plainCheck('link', `Covariance of ${c.b} and ${c.c} in the model`, model, 'Multiply both betas by the variance of the index.'),
      plainCheck('total', 'Variance of the fund in the model, to the nearest whole number', total, 'Beta of the fund squared × variance of the index, plus the sum of weight squared × own variance.', (o) => tidy(pf.market + at(w, 0) ** 2 * at(owns, 0) + at(w, 1) ** 2 * (o.ownB ?? 0) + at(w, 2) ** 2 * at(owns, 2)), 0.6),
      plainCheck('truth', 'Variance of the fund after the correction, to the nearest whole number', truth, 'The pair counts twice, each time with both weights.', (o) => tidy((o.total ?? 0) + 2 * at(w, 1) * at(w, 2) * (real - (o.link ?? 0))), 1.1),
    ],
    answer: [
      {
        text: `**(a) Two parts of each variance**\nVariance of the index: ${sm}² = ${sm * sm}.`,
        tables: [{
          caption: 'Variances (percent squared)',
          head: ['Share', 'Total', 'Market part', 'Own part'],
          rows: names.map((n, i) => [n, `${at(risks, i)}² = ${num(at(risks, i) ** 2)}`, `${at(betas, i)}² × ${sm * sm} = ${bare((at(betas, i) * sm) ** 2)}`, `**${bare(at(owns, i))}**`]),
        }],
      },
      { text: `**(b) Covariance in the model**\n${at(betas, 1)} × ${at(betas, 2)} × ${sm * sm} = **${bare(model)}**.` },
      { text: `**(c) The fund**\nBeta: ${w.map((x, i) => `${x} × ${at(betas, i)}`).join(' + ')} = ${bare(pf.beta)}. Market part: ${bare(pf.beta)}² × ${sm * sm} = ${bare(pf.market, 2)}.\nOwn part: ${w.map((x, i) => `${x}² × ${bare(at(owns, i))}`).join(' + ')} = ${bare(pf.own, 2)}.\nVariance: ${about(pf.total)}. Standard deviation: **${rate(s0)}**. Own risk makes up ${rate((pf.own / pf.total) * 100, 0)} of the variance.` },
      { text: `**(d) The missing link**\nThe model lets two shares move together only through the index. But two ${c.trade} also share other forces, such as ${c.force}. Their own parts are related, and the model takes this link as nil.\nMissing: ${real} − ${bare(model)} = ${bare(real - model)}. In the fund it counts twice: 2 × ${at(w, 1)} × ${at(w, 2)} × ${bare(real - model)} = ${bare(more, 2)}.\nCorrected variance: ${bare(pf.total, 2)} + ${bare(more, 2)} = ${about(pf.total + more)}. Standard deviation: **${rate(s1)}**.` },
      {
        text: [
          '**(e) The rule and advice**',
          breaks
            ? `In the model the fund keeps the limit of ${rate(limit)}. With the true link it **does not**: ${rate(s1)} is above it. The trustees should go by the corrected figure.`
            : `The fund **keeps** the limit of ${rate(limit)}, even with the corrected figure of ${rate(s1)}. But the adviser’s figure of ${rate(s0)} looks safer than it is.`,
          `Of the corrected variance, ${bare(ownNow, 2)} is not market risk. Under the capital asset pricing model nobody is paid for bearing it, and it can be spread away. **Advice:** exchange one of the two ${c.trade} for shares of other trades${breaks ? ', and bring the risk below the limit in this way' : ''}. The adviser should add a factor for the industry, or use measured covariances for shares of one trade.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Market parts and own parts of all three shares, with ${bare(at(owns, 1))} for ${c.b}`),
      step(1, `Covariance of ${bare(model)} from the two betas`),
      step(1, `Beta of ${bare(pf.beta)} and a market part of ${bare(pf.market, 2)} for the fund`),
      step(1, `Variance of about ${total} and a standard deviation of ${rate(s0)}`),
      step(1, `Reason for the gap: ${c.trade} share more than the index`),
      step(1, `Corrected variance of about ${truth}, with the pair counted twice`),
      step(1, `Rule ${breaks ? 'broken' : 'kept'} at ${rate(s1)}, and advice to spread over other trades`),
    ],
    watch: [
      'In the own part of a portfolio, weights count squared.',
      'Add variances, and take the root only at the end.',
      'A covariance stands twice in the variance of a portfolio.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [w, b, r] = [cells(s, 1).map((x) => x / 100), cells(s, 2), cells(s, 3)];
  const [sm, real, limit] = [dec(s, /index is (\d+)%/), dec(s, /covariance of (\d+) between/), dec(s, /deviation of ([\d.]+)% at the most/)];
  // The full table of covariances.
  const table = (link: number) => [0, 1, 2].reduce((t, i) => t + [0, 1, 2].reduce((u, j) => u + at(w, i) * at(w, j) * (i === j ? at(r, i) ** 2 : i + j === 3 ? link : at(b, i) * at(b, j) * sm * sm), 0), 0);
  const model = at(b, 1) * at(b, 2) * sm * sm;
  const truth = table(real);
  return sum(w) === 1 && get(s.answer, 4).text.includes('**does not**') === Math.sqrt(truth) > limit && agrees(s, { ownB: near(at(r, 1) ** 2 - (at(b, 1) * sm) ** 2), link: near(model), total: near(table(model)), truth: near(truth) });
}

export const riskUnit = unitsFor('V33')(2, 'A small fund and a missing link', 'Variances in two parts, covariance from betas, the risk of a fund, a link that the index does not see, and advice', { build: patient(build, 800), verify });

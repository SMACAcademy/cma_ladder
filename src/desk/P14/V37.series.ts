/** V37.d2: do old prices foretell new ones? A runs test and the serial correlation of one share, a trade on it, and a verdict on the weak form. */
import { expectedRuns, runsDeviation } from '@/engine/investment/efficiency';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { LAKH, amount, dec, near, patient, plainCheck, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** Rises and falls whose expected number of runs is a whole number. */
const SPLITS = [[120, 80], [80, 120], [110, 90], [90, 110], [150, 100], [100, 150], [180, 120], [120, 180], [210, 140], [140, 210], [240, 160], [160, 240]] as const;
const SHARES = ['Girnar Biscuits', 'Mandara Pumps', 'Nandi Ceramics', 'Kailash Fabrics', 'Anjani Lamps', 'Trikuta Papers'] as const;
const sg = (x: number, dp: number) => `${x < 0 ? '−' : '+'}${toDecimals(Math.abs(x), dp)}`;

function build(rng: Rng): DeskSheet | null {
  const [up, down] = rng.pick(SPLITS);
  const [n, share] = [up + down, rng.pick(SHARES)];
  const expected = expectedRuns(up, down);
  const deviation = roundTo(runsDeviation(up, down), 1);
  // Links between neighbours lower the number of runs, so both tests lean the same way.
  const strong = rng.bool(0.6);
  const wantsPay = rng.bool();
  const seen = near(expected - deviation * (strong ? 2.4 + 1.3 * rng.next() : 0.4 + 1.1 * rng.next()));
  const z = roundTo((seen - expected) / deviation, 2);
  const limit = roundTo(2 / Math.sqrt(n), 3);
  const r = strong ? rng.int(15, 26) / 100 : rng.int(3, 8) / 100;
  const squares = rng.step(600, 1200, 50);
  const products = tidy(r * squares);
  const rise = rng.pick([2, 3, 4]);
  const forecast = near(r * rise * 1000);
  const fits = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].filter((x) => forecast > x * 1000 === (strong && wantsPay));
  if (fits.length === 0) return null;
  const cost = rng.pick(fits);
  const net = forecast - near(cost * 1000);
  if (!clean(expected, products, forecast, Math.abs(net)) || Math.abs(Math.abs(z) - 1.96) < 0.1 || (Math.abs(z) > 1.96) !== strong || Math.abs(net) < 60 || Math.abs(r - limit) < 0.015 || r > limit !== strong) return null;
  const pays = net > 0;
  return {
    prompt: {
      text: `A trader believes that the share of ${share} “runs in streaks” and wants to buy after each day with a rise. An assistant has collected figures for the last ${n} trading days. Days without a change are left out.\n\n(a) Carry out the runs test.\n(b) Find the serial correlation of the returns from one day to the next, and test it.\n(c) Today the share rose by ${rise}%. Which gain does the serial correlation suggest for tomorrow, on ${inr(LAKH)}? What is left if purchase and sale together cost ${toDecimals(cost, 2)}% of this sum?\n(d) Advise the trader. What do the results say about the weak form of market efficiency?`,
      tables: [{
        head: ['Figure', 'Value'],
        rows: [
          ['Days with a rise', num(up)], ['Days with a fall', num(down)], ['Runs seen', num(seen)], ['Standard deviation of the number of runs, if chance rules', toDecimals(deviation, 1)],
          ['Sum of (return × return of the day before)', num(products)], ['Sum of the squared returns', num(squares)],
        ],
      }],
    },
    conventions: [
      'Runs expected by chance = 2 × rises × falls ÷ (rises + falls) + 1. A z beyond ±1.96 counts as more than chance.',
      `Serial correlation = sum of the products ÷ sum of the squares. It counts as more than chance beyond ±2 ÷ √(number of days). √${n} = ${toDecimals(Math.sqrt(n), 3)}.`,
      'Returns are in percent, and their average is taken as nil. Forecast = serial correlation × return of today.',
      'Give z and the correlation to two decimal places.',
    ],
    checkpoints: [
      plainCheck('expected', 'Number of runs that chance would give', expected, 'Do not forget the + 1.'),
      plainCheck('z', 'z of the runs test in hundredths, without its sign (1.25 is 125)', near(Math.abs(z) * 100), 'Runs seen less runs expected, ÷ the standard deviation.', (o) => near((Math.abs(seen - (o.expected ?? 0)) / deviation) * 100)),
      plainCheck('r', 'Serial correlation in hundredths (0.25 is 25)', near(r * 100), 'The products stand on top, the squares below.'),
      amount('forecast', `Gain suggested for tomorrow on ${inr(LAKH)}`, forecast, 'Multiply the rise of today by the correlation.', (o) => near((o.r ?? 0) * rise * 10)),
      amount('net', 'What is left after costs, without its sign', Math.abs(net), 'Take the costs of both deals off.', (o) => near(Math.abs((o.forecast ?? 0) - cost * 1000))),
    ],
    answer: [
      { text: `**(a) Runs test**\nExpected: 2 × ${up} × ${down} ÷ ${n} + 1 = **${num(expected)}**.\nz = (${seen} − ${num(expected)}) ÷ ${toDecimals(deviation, 1)} = **${sg(z, 2)}**, in hundredths **${num(near(Math.abs(z) * 100))}**.\n${strong ? 'This lies beyond −1.96. There are too few runs, so streaks are longer than chance would make them.' : 'This lies within ±1.96. There are somewhat fewer runs than expected, but chance explains this.'}` },
      { text: `**(b) Serial correlation**\n${num(products)} ÷ ${num(squares)} = **${sg(r, 2)}**, in hundredths **${num(near(r * 100))}**.\nLimit: 2 ÷ ${toDecimals(Math.sqrt(n), 3)} = ±${toDecimals(limit, 3)}. The figure lies ${strong ? 'beyond it, so there is a link between neighbouring days.' : 'within it, so no link is shown.'}` },
      { text: `**(c) A trade on it**\nForecast: ${toDecimals(r, 2)} × ${rise}% = ${toDecimals(r * rise, 2)}%, or **${inr(forecast)}** on ${inr(LAKH)}.\nCosts: ${toDecimals(cost, 2)}%, or ${inr(near(cost * 1000))}. What is left: ${net < 0 ? '−' : ''}**${inr(Math.abs(net))}**.` },
      {
        text: strong
          ? pays
            ? `**(d) Advice: do not rush.** Both tests find streaks, and after a rise of ${rise}% a gain is left on average. If this holds up, it speaks against the weak form, and with it against the other two forms.\nBefore any money is used, the rule should be tested on days that played no part in finding it, against simply holding the share, and at equal risk. After a small rise the gain would not cover the costs, as these stay the same.`
            : `**(d) Advice: do not trade on it.** Both tests find streaks, so the price is no pure random walk. But the pattern is too small to pay for the costs, even after a rise of ${rise}%. A market in which the pattern cannot be used still counts as weak-form efficient.\nThe finding may help someone who has to buy or sell anyway, for example in choosing the day.`
          : '**(d) Advice: drop the plan.** Neither test finds more than chance. The streaks that the trader sees are of the kind that tosses of a coin also give. The costs would be paid on every trade for nothing.\nThe results do not contradict the weak form. They do not prove it either, as other patterns were not tested.',
      },
    ],
    guide: [
      step(1, `Expected number of runs: ${num(expected)}`),
      step(1, `z of ${sg(z, 2)}, set against ±1.96`),
      step(1, `Serial correlation of ${sg(r, 2)}, set against ±${toDecimals(limit, 3)}`),
      step(1, 'Meaning: few runs and a positive correlation both speak of streaks'),
      step(1, `Suggested gain of ${inr(forecast)}, and the costs taken off`),
      step(1, `Advice: ${strong ? (pays ? 'test on fresh days before any trade' : 'no trade, as costs eat up the gain') : 'no trade, as chance explains the figures'}`),
      step(1, `Weak form: ${strong ? (pays ? 'contradicted, if the pattern lasts on fresh days and at equal risk' : 'not contradicted, as the pattern cannot be used after costs') : 'not contradicted, but not proved either'}`),
    ],
    watch: [
      'Few runs mean long streaks, and not many turns.',
      'A pattern that is more than chance can still be too small to pay.',
      'A test that finds nothing does not prove that nothing is there.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (i: number) => Number((s.prompt.tables?.[0]?.rows[i]?.[1] ?? '').replace(/,/g, ''));
  const [up, down, seen, deviation, products, squares] = [0, 1, 2, 3, 4, 5].map(cell) as [number, number, number, number, number, number];
  const [rise, cost] = [dec(s, /rose by (\d)%/), dec(s, /cost ([\d.]+)% of this/)];
  const expected = 1 + 2 / (1 / up + 1 / down);
  const r = products / squares;
  const strong = Math.abs((seen - expected) / deviation) > 1.96;
  const net = r * rise * 1000 - cost * 1000;
  const advice = s.answer[3]?.text ?? '';
  return strong === r > 2 / Math.sqrt(up + down) && advice.includes(strong ? (net > 0 ? 'do not rush' : 'do not trade on it') : 'drop the plan')
    && agrees(s, { expected: near(expected), z: near((Math.abs(seen - expected) / deviation) * 100), r: near(r * 100), forecast: near(r * rise * 1000), net: near(Math.abs(net)) });
}

export const seriesUnit = unitsFor('V37')(2, 'Does the share run in streaks?', 'A runs test, a serial correlation, a trade on it after costs, and a verdict on the weak form', { build: patient(build, 600), verify });

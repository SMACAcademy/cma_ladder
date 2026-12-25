/** V28 figure templates on market risk and own risk: the split of one share and of a whole portfolio, beta from sums, and which risk counts for whom. */
import { table } from '@/content/rich';
import { splitByBeta } from '@/engine/investment/portfolio';
import type { Template } from '../api';
import {
  LAKH, PERCENT, PERCENT_1, RATIO, add, at, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, patiently, percent, percents, pickPerson, pickShares, plain, rate, rupees, twoMarks,
} from './V28.shared';

const ownPart = figureTemplate({
  id: 'V28.own-risk-as-a-standard-deviation',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const r2 = rng.pick([19, 36, 51, 64, 75, 84]);
    const s = rng.int(16, 44);
    const left = 1 - r2 / 100;
    const answer = s * Math.sqrt(left);
    return {
      text: `The return on shares of ${pickShares(rng, 1)[0]} has a standard deviation of ${s}%. The market explains ${r2}% of the variance. How large is the own (unsystematic) risk of the share, as a standard deviation?`,
      hints: ['Percentages of a risk may be added up only for variances.', 'Find the part of the variance that is left, then take the root.'],
      working: [
        { title: 'Total variance', text: `${s}² = ${plain(s * s)}` },
        { title: 'Own part', text: `${100 - r2}% of ${plain(s * s)} = ${plain(s * s * left, 2)}` },
        { title: 'As a standard deviation', text: `√${plain(s * s * left, 2)} = ${rate(answer)}` },
      ],
      explanation: `The own risk is ${rate(answer)}, and the market risk √(${r2}% of ${plain(s * s)}) = ${rate(s * Math.sqrt(r2 / 100))}. The two do not add up to ${s}%. Their squares add up to ${plain(s * s)}.`,
      answer,
      errors: keyed(rng, [
        err(s * left, 'Split the standard deviation instead of the variance.', 'The percentage belongs to the variance. Take the root at the end.'),
        err(s * Math.sqrt(r2 / 100), 'Gave the market risk.', 'The own risk is what the market does not explain.'),
        err((s * r2) / 100, 'Took the part of the market, and of the standard deviation.', 'The question asks for the own part, and the percentage belongs to the variance.'),
        err(s * (1 - Math.sqrt(r2 / 100)), 'Took the market risk away from the total as a plain difference.', 'Standard deviations of separate risks add up by their squares.'),
      ], 4),
    };
  }),
  check: (q) => {
    const [s, r2] = percents(q) as [number, number];
    return Math.sqrt(s * s - (s * s * r2) / 100);
  },
});

const betaFromSums = figureTemplate({
  id: 'V28.beta-from-ready-sums',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATIO,
  build: patiently((rng) => {
    const n = rng.pick([5, 6, 8, 10]);
    const m = Array.from({ length: n }, () => rng.int(-12, 30));
    const slope = rng.pick([0.6, 0.8, 1.1, 1.3, 1.5]);
    const s = m.map((x) => Math.round(slope * x + rng.int(-5, 8)));
    const [am, as] = [add(m) / n, add(s) / n];
    if (!Number.isInteger(am) || !Number.isInteger(as) || am < 4 || as < 4) return null;
    const [ms, mm] = [add(m.map((x, i) => x * at(s, i))), add(m.map((x) => x * x))];
    const [top, under] = [ms - n * am * as, mm - n * am * am];
    const answer = top / under;
    if (answer < 0.3 || answer > 2.2) return null;
    return {
      text: `An analyst has added up the returns of a share and of the market over ${n} years, in percent. What is the beta of the share?`,
      tables: [table(['Sum over all years', 'Figure'], [['Returns of the market', plain(add(m))], ['Returns of the share', plain(add(s))], ['Return of the market × return of the share', plain(ms)], ['Squares of the returns of the market', plain(mm)]])],
      hints: ['The averages have to be taken out of both sums.', 'Take off n × average × average, on top and below.'],
      working: [
        { title: 'Averages', text: `Market ${plain(add(m))} ÷ ${n} = ${plain(am)}; share ${plain(add(s))} ÷ ${n} = ${plain(as)}` },
        { title: 'On top', text: `${plain(ms)} − ${n} × ${plain(am)} × ${plain(as)} = ${plain(top)}` },
        { title: 'Below', text: `${plain(mm)} − ${n} × ${plain(am)}² = ${plain(under)}` },
        { title: 'Beta', text: `${plain(top)} ÷ ${plain(under)} = ${plain(answer, 2)}` },
      ],
      explanation: `Beta is ${plain(answer, 2)}. Both sums are divided by the same number of years in a covariance and a variance, so that number cancels out.`,
      answer,
      errors: keyed(rng, [
        err(ms / mm, 'Divided the two sums as they stand.', 'Covariance and variance are measured from the averages.'),
        err(top / mm, 'Took the averages out on top only.', 'The variance of the market is measured from its average too.'),
        err(ms / under, 'Took the averages out below only.', 'The covariance is measured from the averages too.'),
        err(as / am, 'Divided the average returns.', 'Beta compares movements, and not averages.'),
        err((ms - am * as) / (mm - am * am), 'Left out the number of years.', 'Each year has its own distance, so n products of averages come off.'),
      ], 2),
    };
  }),
  check: (q) => {
    const n = grab(q, /over (\d+) years/);
    const [m, s, ms, mm] = columnOf(q, 1) as [number, number, number, number];
    return (n * ms - m * s) / (n * mm - m * m);
  },
});

const wholeRisk = figureTemplate({
  id: 'V28.risk-of-a-portfolio-from-betas-and-own-risks',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const names = pickShares(rng, 4);
    const w = rng.pick([[0.25, 0.25, 0.25, 0.25], [0.4, 0.3, 0.2, 0.1], [0.3, 0.3, 0.2, 0.2], [0.35, 0.25, 0.25, 0.15]] as const);
    const betas = [0, 1, 2, 3].map(() => rng.int(6, 17) / 10);
    const own = [0, 1, 2, 3].map(() => rng.int(8, 32));
    const market = rng.pick([12, 14, 15, 16, 18, 20]);
    const s = splitByBeta(w, betas, own, market);
    const answer = Math.sqrt(s.total);
    if (new Set(own).size < 4 || new Set(betas).size < 3) return null;
    const mean = add(w.map((x, i) => x * at(own, i) ** 2));
    return {
      text: `The standard deviation of the market is ${market}%. The own risks of the four shares have nothing to do with one another. What is the standard deviation of the whole portfolio?`,
      tables: [table(['Share', 'Weight', 'Beta', 'Own risk (standard deviation)'], names.map((x, i) => [x, percent(at(w, i)), plain(at(betas, i)), `${at(own, i)}%`]))],
      hints: ['Market risk: one beta for the whole, then squared.', 'Own risk: square weight × own risk for each share, and add up.'],
      working: [
        { title: 'Beta of the portfolio', text: `${w.map((x, i) => `${x} × ${at(betas, i)}`).join(' + ')} = ${plain(s.beta)}` },
        { title: 'Market part', text: `(${plain(s.beta)} × ${market})² = ${plain(s.market, 2)}` },
        { title: 'Own part', text: `${w.map((x, i) => `(${x} × ${at(own, i)})²`).join(' + ')} = ${plain(s.own, 2)}` },
        { title: 'Together', text: `√(${plain(s.market, 2)} + ${plain(s.own, 2)}) = ${rate(answer)}` },
      ],
      explanation: `The risk is ${rate(answer)}. Of the variance, ${rate((s.market / s.total) * 100, 0)} comes from the market. The own risks shrink fast, as each weight is squared.`,
      answer,
      errors: keyed(rng, [
        err(Math.sqrt(s.market + mean), 'Averaged the own variances without squaring the weights.', 'Separate risks add up with squared weights.'),
        err(Math.sqrt(s.market), 'Left out the own risks.', 'Four shares are too few to spread them away.'),
        err(Math.sqrt(s.own), 'Left out the market part.', 'All four shares follow the market.'),
        err(s.beta * market + Math.sqrt(s.own), 'Added two standard deviations.', 'Two risks that are not related add up by their squares.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [w, b, own] = [columnOf(q, 1), columnOf(q, 2), columnOf(q, 3)];
    const m = grab(q, /market is (\d+)%/);
    // Straight from the matrix: shares are tied to each other only through the market.
    let v = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) v += ((at(w, i) * at(w, j)) / 1e4) * (at(b, i) * at(b, j) * m * m + (i === j ? at(own, i) ** 2 : 0));
    return Math.sqrt(v);
  },
});

const switched = figureTemplate({
  id: 'V28.beta-after-one-share-is-exchanged',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RATIO,
  build: patiently((rng) => {
    const total = rng.pick([10, 20, 25, 40, 50]) * LAKH;
    const before = rng.int(80, 130) / 100;
    const [out, into] = [rng.int(60, 170) / 100, rng.int(30, 190) / 100];
    const part = rng.pick([10, 15, 20, 25, 30]);
    const move = (total * part) / 100;
    const answer = before + (part / 100) * (into - out);
    if (Math.abs(into - out) < 0.35 || answer <= 0.3) return null;
    const [a, b] = pickShares(rng, 2) as [string, string];
    return {
      text: `A portfolio of ${rupees(total)} has a beta of ${plain(before)}. Shares of ${a} worth ${rupees(move)}, with a beta of ${plain(out)}, are sold. The money goes into ${b}, with a beta of ${plain(into)}. What is the beta of the portfolio now?`,
      conventions: ['Dealing costs are left out.'],
      hints: ['Which part of the money moves, and by how much does its beta change?'],
      working: [
        { title: 'Part that moves', text: `${rupees(move)} ÷ ${rupees(total)} = ${part}%` },
        { title: 'Change', text: `${part}% × (${plain(into)} − ${plain(out)}) = ${plain((part / 100) * (into - out))}` },
        { title: 'New beta', text: `${plain(before)} ${into > out ? '+' : '−'} ${plain(Math.abs((part / 100) * (into - out)))} = ${plain(answer)}` },
      ],
      explanation: `Beta ${into > out ? 'rises' : 'falls'} from ${plain(before)} to ${plain(answer, 2)}. The rest of the portfolio stays as it was.`,
      answer,
      errors: keyed(rng, [
        err(before - (part / 100) * (into - out), 'Exchanged the share that is sold and the share that is bought.', 'The beta of the new share comes in, and that of the old share goes out.'),
        err(before + (part / 100) * into, 'Did not take out the share that is sold.', 'Its beta leaves the portfolio with it.'),
        err((1 - part / 100) * before + (part / 100) * into, 'Took the rest of the portfolio to have the old beta.', `The rest is what remains without ${a}, so its beta is not ${plain(before)}.`),
        err(before + into - out, 'Counted the change of beta for the whole portfolio.', `Only ${part}% of the money moves.`),
        err((before + into) / 2, 'Averaged the old beta and the new share.', 'The weights are far from equal.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [t, m] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((x) => Number((x[1] ?? '').replace(/,/g, ''))) as [number, number];
    const [b, o, i] = [...q.prompt.text.matchAll(/beta of (\d(?:\.\d+)?)/g)].map((x) => Number(x[1])) as [number, number, number];
    return (t * b - m * o + m * i) / t;
  },
});

const marketShareOfPortfolio = figureTemplate({
  id: 'V28.market-part-of-the-variance-of-a-portfolio',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_1,
  build: patiently((rng) => {
    const names = pickShares(rng, 3);
    const w = rng.pick([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.25, 0.25, 0.5], [0.3, 0.3, 0.4]] as const);
    const betas = [0, 1, 2].map(() => rng.int(5, 16) / 10);
    const market = rng.pick([12, 14, 15, 16, 18, 20]);
    const beta = add(w.map((x, i) => x * at(betas, i)));
    const s = rng.int(16, 34);
    const pull = beta * market;
    const answer = (pull / s) ** 2 * 100;
    if (new Set(betas).size < 3 || answer < 20 || answer > 88) return null;
    return {
      text: `A portfolio of three shares has a standard deviation of ${s}%, and the market has ${market}%. What percentage of the **variance** of the portfolio comes from the market?`,
      tables: [table(['Share', 'Weight', 'Beta'], names.map((x, i) => [x, percent(at(w, i)), plain(at(betas, i))]))],
      hints: ['Find the beta of the portfolio first.', 'Market part = beta² × variance of the market.'],
      working: [
        { title: 'Beta of the portfolio', text: `${w.map((x, i) => `${x} × ${at(betas, i)}`).join(' + ')} = ${plain(beta)}` },
        { title: 'Market part', text: `${plain(beta)}² × ${market}² = ${plain(pull ** 2, 2)}` },
        { title: 'Of the whole', text: `${plain(pull ** 2, 2)} ÷ ${s}² = ${rate(answer, 1)}` },
      ],
      explanation: `The market explains ${rate(answer, 1)} of the variance. The other ${rate(100 - answer, 1)} is own risk that more holdings could still remove.`,
      answer,
      errors: keyed(rng, [
        err((pull / s) * 100, 'Compared standard deviations.', 'That is the correlation with the market. The part of the variance is its square.'),
        err(100 - answer, 'Gave the own part.', 'The question asks for what the market explains.'),
        err(((beta * market * market) / (s * s)) * 100, 'Did not square beta.', 'In a variance, beta counts with its square.'),
        err(((market * market) / (s * s)) * 100, 'Left out beta.', 'The portfolio follows the market with its own strength.'),
      ].filter((e) => e.value < 100), 2),
    };
  }),
  check: (q) => {
    const [w, b] = [columnOf(q, 1), columnOf(q, 2)];
    const [s, m] = percents(q) as [number, number];
    return 100 * (add(w.map((x, i) => (x * at(b, i)) / 100)) ** 2) * (m / s) ** 2;
  },
});

const riskForWhom = computedTextTemplate({
  id: 'V28.which-share-is-riskier-for-this-holder',
  conceptId: 'c7',
  difficulty: 'easy',
  build: patiently((rng) => {
    const names = pickShares(rng, 4);
    const who = pickPerson(rng);
    const market = rng.pick([14, 15, 16, 18, 20]);
    const single = rng.bool();
    const sd = [0, 1, 2, 3].map(() => rng.int(18, 48));
    const r = [0, 1, 2, 3].map(() => rng.int(3, 18) * 0.05);
    const betas = sd.map((s, i) => (s * at(r, i)) / market);
    const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const second = (xs: readonly number[]) => [...xs].sort((a, b) => b - a) as [number, number];
    const [bySd, byBeta, byR] = [top(sd), top(betas), top(r)];
    if (new Set([bySd, byBeta, byR]).size < 3 || second(sd)[0] - second(sd)[1] < 3 || second(betas)[0] - second(betas)[1] < 0.12) return null;
    const right = single ? bySd : byBeta;
    const rest = [0, 1, 2, 3].find((i) => i !== bySd && i !== byBeta && i !== byR) as number;
    const say = (i: number) => at(names, i);
    const betaText = (i: number) => `${plain(at(r, i), 2)} × ${at(sd, i)} ÷ ${market} = ${plain(at(betas, i), 2)}`;
    return {
      text: `${single ? `${who} will put **all** savings into one of four shares.` : `${who} holds a fund that spreads money over the whole market, and will add **a little** of one of four shares.`} The market has a standard deviation of ${market}%. Which share brings the **most** risk?`,
      tables: [table(['Share', 'Standard deviation', 'Correlation with the market'], names.map((x, i) => [x, `${at(sd, i)}%`, plain(at(r, i), 2)]))],
      hints: ['Can the own risk of the share be spread away in this case?', 'Total risk is the standard deviation. Market risk is beta: correlation × standard deviation of the share ÷ standard deviation of the market.'],
      working: [
        { title: 'Measure that fits', text: single ? 'Nothing is spread, so total risk counts: the standard deviation' : 'Own risk fades in the wide fund, so beta counts' },
        { title: 'Comparison', text: single ? `Highest standard deviation: ${say(bySd)} with ${at(sd, bySd)}%` : names.map((x, i) => `${x}: ${betaText(i)}`).join('; ') },
      ],
      explanation: `${say(right)}. ${single ? `Its standard deviation of ${at(sd, right)}% is the highest, and a holder of one share bears all of it.` : `It has the highest beta, ${plain(at(betas, right), 2)}, and beta is what a small holding adds to a wide spread.`}`,
      correct: say(right),
      errors: [
        err(say(single ? byBeta : bySd), single ? 'Judged by beta.' : 'Judged by the standard deviation.', single ? 'Beta leaves out the own risk, and nothing removes it here.' : 'Much of this risk belongs to the share alone and fades in the fund.', true),
        err(say(byR), 'Judged by the correlation alone.', 'A correlation shows how closely two returns move together, and not how far they swing.'),
        err(say(rest), 'Did not compare all four.', `It has ${at(sd, rest)}% and a beta of ${plain(at(betas, rest), 2)}.`),
      ],
    };
  }),
  check: (q) => {
    const [s, r] = [columnOf(q, 1), columnOf(q, 2)];
    const x = q.prompt.text.includes('**all**') ? s : s.map((v, i) => v * at(r, i));
    return q.prompt.tables?.[0]?.rows[x.indexOf(Math.max(...x))]?.[0] ?? '';
  },
});

export const splitTemplates: Template[] = [ownPart, betaFromSums, wholeRisk, switched, marketShareOfPortfolio, riskForWhom].map((t) => twoMarks(t as Template));

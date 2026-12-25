/** V30 figure templates on the set of portfolios: efficient ones, utility figures, the slope from the risk-free rate, and the best risky mixture. */
import { table } from '@/content/rich';
import { leastRiskWeight, pairRisk } from '@/engine/finance/riskReturn';
import { bestRiskyWeights, bestShare, covarianceMatrix, slope, utility } from '@/engine/investment/portfolio';
import type { Template } from '../api';
import {
  NO_COSTS, PERCENT, PERCENT_1, RATIO, SQUARED, add, at, bare, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, keyedText, patiently, percent, percents, pickFunds, pickPerson, pickShares, plain, rate, twoMarks,
} from './V28.shared';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const listed = (xs: readonly string[]) => (xs.length === 1 ? `Only ${xs[0]}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** No other point has at least as much return with no more risk. */
const efficient = (e: readonly number[], s: readonly number[]): number[] =>
  e.map((_, i) => i).filter((i) => !e.some((x, j) => j !== i && x >= at(e, i) && at(s, j) <= at(s, i) && (x > at(e, i) || at(s, j) < at(s, i))));

const efficientOnes = computedTextTemplate({
  id: 'V30.efficient-ones-of-six',
  conceptId: 'c1',
  difficulty: 'easy',
  build: patiently((rng) => {
    const s = [0, 1, 2, 3, 4, 5].map(() => rng.int(8, 30));
    const e = s.map((x) => Math.round((5 + x * 0.45 + rng.int(-6, 6) * 0.5) * 2) / 2);
    const good = efficient(e, s);
    // Two portfolios with the same return and the same risk would leave it open whether one of them is enough.
    if (new Set(s.map((x, i) => `${x}|${at(e, i)}`)).size < 6 || new Set(s).size < 5 || new Set(e).size < 5 || good.length < 3 || good.length > 4) return null;
    const names = (xs: readonly number[]) => listed([...xs].sort((a, b) => a - b).map((i) => at(LETTERS, i)));
    const out = [0, 1, 2, 3, 4, 5].filter((i) => !good.includes(i));
    const by = (f: (i: number) => number) => [0, 1, 2, 3, 4, 5].sort((a, b) => f(b) - f(a));
    const ratio = by((i) => at(e, i) / at(s, i)).slice(0, good.length);
    const high = by((i) => at(e, i)).slice(0, good.length);
    const calm = by((i) => -at(s, i)).slice(0, good.length);
    const extra = rng.pick(out);
    const beats = (i: number) => good.find((j) => at(e, j) >= at(e, i) && at(s, j) <= at(s, i)) as number;
    const missing = rng.pick(good);
    const all = [
      err(names(high), 'Took the portfolios with the highest returns.', 'A calm portfolio with a low return is efficient too, if no other offers more at its risk.'),
      err(names(calm), 'Took the portfolios with the lowest risks.', 'A risky portfolio is efficient if no other offers as much return with less risk.'),
      err(names(ratio), 'Divided return by risk.', 'Efficient means that no other portfolio is better on one count and at least as good on the other.'),
      err(names([...good, extra]), `Kept Portfolio ${at(LETTERS, extra)}.`, `Portfolio ${at(LETTERS, beats(extra))} is at least as good on both counts and better on one.`),
      err(names(good.filter((i) => i !== missing)), `Left out Portfolio ${at(LETTERS, missing)}.`, 'No other portfolio beats it on one count without losing on the other.'),
    ];
    const seen = new Set([names(good)]);
    const errors = all.filter((x) => !seen.has(x.value) && seen.add(x.value)).slice(0, 5);
    if (errors.length < 3) return null;
    return {
      text: 'An investor dislikes risk and can choose only one of these six portfolios. Which of them are **efficient**?',
      tables: [table(['Portfolio', 'Expected return', 'Standard deviation'], e.map((x, i) => [at(LETTERS, i), `${x}%`, `${at(s, i)}%`]))],
      hints: ['Put the portfolios in the order of their risk.', 'Go down the list. Each efficient one must have more return than all before it.'],
      working: [
        { title: 'In the order of risk', text: by((i) => -at(s, i) * 100 + at(e, i)).map((i) => `${at(LETTERS, i)} (${at(s, i)}%, ${at(e, i)}%)`).join('; ') },
        { title: 'Beaten by another one', text: out.map((i) => `${at(LETTERS, i)} by ${at(LETTERS, beats(i))}`).join('; ') },
      ],
      explanation: `${names(good)}. Each of the others is beaten by one with no more risk and no less return.`,
      correct: names(good),
      errors: keyedText(rng, rng.shuffle(errors).slice(0, 3), 2),
    };
  }, 200),
  check: (q) => {
    const [e, s] = [columnOf(q, 1), columnOf(q, 2)];
    const order = e.map((_, i) => i).sort((a, b) => at(s, a) - at(s, b) || at(e, b) - at(e, a));
    let top = -Infinity;
    const good: number[] = [];
    for (const i of order) if (at(e, i) > top) { good.push(i); top = at(e, i); }
    return listed(good.sort((a, b) => a - b).map((i) => at(LETTERS, i)));
  },
});

const beaten = figureTemplate({
  id: 'V30.mixture-with-the-same-return',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const [s1, s2] = [rng.int(10, 20), rng.int(22, 36)];
    const [e1, e2] = [rng.int(7, 10), rng.int(14, 19)];
    const r = rng.pick([-0.3, -0.2, -0.1, 0, 0.1, 0.2]);
    const w = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const e = w * e1 + (1 - w) * e2;
    const risk = pairRisk(w, s1, s2, r);
    const c = r * s1 * s2;
    const single = Math.ceil(risk) + rng.int(2, 5);
    if (w > leastRiskWeight(s1, s2, r)) return null;
    const [p, q, z] = pickShares(rng, 3) as [string, string, string];
    return {
      text: `All money is in shares of ${z}, with an expected return of ${rate(e)} and a standard deviation of ${single}%. Shares of ${p} and ${q} have a correlation of ${plain(r)}. Which standard deviation has the mixture of these two with the **same** expected return as ${z}?`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      conventions: ['No short sales.'],
      hints: ['The return fixes the weights.', 'Then find the variance with both squares and the joint term.'],
      working: [
        { title: `Weight of ${p}`, text: `(${e2} − ${plain(e)}) ÷ (${e2} − ${e1}) = ${plain(w)}` },
        { title: 'Variance', text: `(${plain(w)} × ${s1})² + (${plain(1 - w)} × ${s2})² + 2 × ${plain(w)} × ${plain(1 - w)} × ${bare(c)} = ${plain(risk * risk, 2)}` },
        { title: 'Standard deviation', text: `√${plain(risk * risk, 2)} = ${rate(risk)}` },
      ],
      explanation: `The mixture has ${rate(risk)} against ${single}% for ${z}, at the same expected return. So ${z} alone is not efficient.`,
      answer: risk,
      errors: keyed(rng, [
        err(w * s1 + (1 - w) * s2, 'Averaged the two risks.', 'This holds only at a correlation of +1.'),
        err(pairRisk(1 - w, s1, s2, r), 'Exchanged the weights.', 'The part that lies further from the goal gets the smaller weight.'),
        err(r === 0 ? Math.abs(w * s1 - (1 - w) * s2) : Math.hypot(w * s1, (1 - w) * s2), r === 0 ? 'Subtracted the weighted risks.' : 'Left the joint term out.', r === 0 ? 'This holds only at a correlation of −1.' : 'The two shares are correlated.'),
        err(pairRisk(0.5, s1, s2, r), 'Took halves.', `Halves return ${plain((e1 + e2) / 2)}%, and not ${plain(e)}%.`),
        err(Math.sqrt(w * s1 * s1 + (1 - w) * s2 * s2), 'Averaged the variances.', 'In a variance the weights are squared, and the joint term is added.'),
      ], 2),
    };
  }),
  check: (q) => {
    const goal = percents(q)[0] as number;
    const r = Number((/correlation of (−?[\d.]+)\. /.exec(q.prompt.text)?.[1] ?? 'x').replace('−', '-'));
    const [e, s] = [columnOf(q, 1), columnOf(q, 2)];
    const w = (goal - at(e, 1)) / (at(e, 0) - at(e, 1));
    return pairRisk(w, at(s, 0), at(s, 1), r);
  },
});

const RULE = 'Utility figure = expected return − variance ÷ risk tolerance. Returns are taken in percent.';
const byUtility = computedTextTemplate({
  id: 'V30.portfolio-with-the-highest-utility',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng) => {
    const t = rng.int(8, 50) * 5;
    const wanted = rng.int(0, 3);
    const s = [rng.int(6, 10), rng.int(11, 16), rng.int(17, 23), rng.int(24, 32)];
    let e = rng.int(6, 8);
    const es = s.map((_, i) => (i === 0 ? e : (e += rng.int(2, 9) * 0.5)));
    const u = es.map((x, i) => utility(x, at(s, i) ** 2, t));
    const order = [0, 1, 2, 3].sort((a, b) => at(u, b) - at(u, a));
    const best = at(order, 0);
    if (best !== wanted || at(u, best) - at(u, at(order, 1)) < 0.2 || Math.min(...u) < 0.5) return null;
    const names = pickFunds(rng, 4);
    const how = (i: number) => (i === 3 ? err(at(names, i), 'Chose the highest expected return.', `After the charge for risk only ${plain(at(u, i), 2)} is left.`)
      : i === 0 ? err(at(names, i), 'Chose the lowest risk.', `Its utility figure is ${plain(at(u, i), 2)}. A little more risk is well paid here.`)
        : err(at(names, i), 'Did not work out all four figures.', `Its utility figure is ${plain(at(u, i), 2)}.`));
    return {
      text: `${pickPerson(rng)} has a risk tolerance of ${t}. Which of these funds suits best?`,
      tables: [table(['Fund', 'Expected return', 'Standard deviation'], names.map((x, i) => [x, `${plain(at(es, i))}%`, `${at(s, i)}%`]))],
      conventions: [RULE],
      hints: ['Square the standard deviation before you divide.', 'The figure is like a sure return that is worth as much to this person.'],
      working: [{ title: 'Utility figures', text: names.map((x, i) => `${x}: ${plain(at(es, i))} − ${at(s, i) ** 2} ÷ ${t} = ${plain(at(u, i), 2)}`).join('; ') }],
      explanation: `${at(names, best)} has the highest figure, ${plain(at(u, best), 2)}. Someone with another tolerance may choose another fund. All four are efficient.`,
      correct: at(names, best),
      errors: keyedText(rng, [3, 0, 1, 2].filter((i) => i !== best).map(how), 2),
    };
  }, 200),
  check: (q) => {
    const t = grab(q, /tolerance of (\d+)/);
    const u = columnOf(q, 1).map((x, i) => t * x - at(columnOf(q, 2), i) ** 2);
    return q.prompt.tables?.[0]?.rows[u.indexOf(Math.max(...u))]?.[0] ?? '';
  },
});

const sameUtility = figureTemplate({
  id: 'V30.tolerance-at-which-two-funds-are-equal',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SQUARED,
  build: patiently((rng) => {
    const [s1, s2] = [rng.int(6, 16), rng.int(14, 30)];
    const [e1, e2] = [rng.int(12, 20) / 2, rng.int(20, 34) / 2];
    if (s2 - s1 < 4 || e2 - e1 < 2) return null;
    const answer = (s2 * s2 - s1 * s1) / (e2 - e1);
    const [p, q] = pickFunds(rng, 2) as [string, string];
    return {
      text: `${p} promises ${plain(e1)}% with a standard deviation of ${s1}%, ${q} ${plain(e2)}% with ${s2}%. At which risk tolerance are the two funds worth the same to an investor?`,
      conventions: [RULE],
      hints: ['Set the two utility figures equal.', 'The gap in variance ÷ tolerance must eat up the gap in return.'],
      working: [
        { title: 'Gap in variance', text: `${s2 * s2} − ${s1 * s1} = ${s2 * s2 - s1 * s1}` },
        { title: 'Gap in return', text: `${plain(e2)} − ${plain(e1)} = ${plain(e2 - e1)}` },
        { title: 'Tolerance', text: `${s2 * s2 - s1 * s1} ÷ ${plain(e2 - e1)} = ${plain(answer, 2)}` },
      ],
      explanation: `At a tolerance of ${plain(answer, 1)} both funds lie on one indifference curve. Those with a higher tolerance prefer ${q}, those with a lower one ${p}.`,
      answer,
      errors: keyed(rng, [
        err((s2 - s1) / (e2 - e1), 'Took standard deviations.', 'The rule divides the variance by the tolerance.'),
        err((s2 - s1) ** 2 / (e2 - e1), 'Squared the gap between the two risks.', 'Square each risk first, and subtract after that.'),
        err((s2 * s2) / e2, 'Looked at the riskier fund alone.', 'Both utility figures have to be equal.'),
        err((s2 * s2 + s1 * s1) / (e2 - e1), 'Added the two variances.', 'What counts is by how much they differ.'),
        err((s2 * s2 - s1 * s1) / (e2 + e1), 'Divided by the sum of the returns.', 'What counts is by how much the returns differ.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [e1, s1, e2, s2] = percents(q) as [number, number, number, number];
    // Find the tolerance by halving the interval.
    let [lo, hi] = [0.01, 5000];
    for (let i = 0; i < 80; i++) { const t = (lo + hi) / 2; if (utility(e1, s1 * s1, t) > utility(e2, s2 * s2, t)) lo = t; else hi = t; }
    return lo;
  },
});

const bestPart = figureTemplate({
  id: 'V30.best-part-in-a-risky-fund',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PERCENT_1,
  build: patiently((rng) => {
    const s = rng.int(14, 28);
    const rf = rng.pick([5, 5.5, 6, 6.5, 7]);
    const e = rng.int(11, 17);
    const t = rng.int(8, 40) * 5;
    const y = bestShare(e, rf, s * s, t);
    const answer = y * 100;
    if (answer < 15 || answer > 97) return null;
    return {
      text: `${pickPerson(rng)} splits all savings between treasury bills at ${rate(rf)} and a fund of shares with an expected return of ${e}% and a standard deviation of ${s}%. The risk tolerance is ${t}. Which part goes into the fund if the utility figure is to be as high as possible?`,
      conventions: [RULE],
      hints: ['With the part y in the fund, the figure is: rate of the bills + y × extra return − y² × variance ÷ tolerance.', 'It is highest where one more rupee in the fund adds nothing: y = tolerance × extra return ÷ (2 × variance).'],
      working: [
        { title: 'Extra return of the fund', text: `${e} − ${plain(rf)} = ${plain(e - rf)}` },
        { title: 'Best part', text: `${t} × ${plain(e - rf)} ÷ (2 × ${s * s}) = ${plain(y)}, or ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} go into the fund. The gain grows evenly with y, but the charge for risk grows with its square.`,
      answer,
      errors: keyed(rng, [
        err(2 * answer, 'Left out the 2.', 'At twice the best part, the charge for risk eats up all of the extra return.'),
        err(((t * e) / (2 * s * s)) * 100, 'Took the whole return of the fund.', 'Only the return above the treasury bills is a reward for risk.'),
        err((t / (2 * s)) * (e - rf) / t * 100, 'Took the standard deviation and lost the tolerance.', 'The charge for risk is variance ÷ tolerance.'),
        err(100 - answer, 'Gave the part in treasury bills.', 'The question asks for the fund.'),
      ].filter((x) => x.value <= 250), 2),
    };
  }),
  check: (q) => {
    const [rf, e, s] = percents(q) as [number, number, number];
    const t = grab(q, /tolerance is (\d+)/);
    // Three points of a parabola give its top.
    const u = (y: number) => utility(rf + y * (e - rf), (y * s) ** 2, t);
    const [a, b, c] = [u(0), u(0.5), u(1)];
    return 100 * (0.25 + (0.5 * (b - a)) / (2 * b - a - c));
  },
});

const bestFund = computedTextTemplate({
  id: 'V30.best-single-fund-beside-a-deposit',
  conceptId: 'c3',
  difficulty: 'easy',
  build: patiently((rng) => {
    const rf = rng.pick([5, 6, 7]);
    const s = [rng.int(8, 13), rng.int(14, 19), rng.int(20, 26), rng.int(27, 36)];
    const e = s.map((x) => rf + Math.round(x * rng.int(20, 60) / 50) / 2 + 1);
    const k = e.map((x, i) => slope(x, rf, at(s, i)));
    const order = [0, 1, 2, 3].sort((a, b) => at(k, b) - at(k, a));
    const best = at(order, 0);
    const raw = e.map((x, i) => x / at(s, i));
    const byRaw = raw.indexOf(Math.max(...raw));
    const top = e.indexOf(Math.max(...e));
    if (at(k, best) - at(k, at(order, 1)) < 0.03 || byRaw === best || top === best || byRaw === top || new Set(e).size < 4) return null;
    const names = pickFunds(rng, 4);
    const rest = [0, 1, 2, 3].find((i) => i !== best && i !== byRaw && i !== top) as number;
    const told = (i: number) => `It gives only ${plain(at(k, i), 3)} for each point of risk above the deposit.`;
    return {
      text: `${pickPerson(rng)} will put a part of the savings into **one** of these funds and the rest into a safe deposit at ${rf}%. Money can also be borrowed at ${rf}%. Which fund is the best partner for the deposit, whatever risk is wanted?`,
      tables: [table(['Fund', 'Expected return', 'Standard deviation'], names.map((x, i) => [x, `${plain(at(e, i))}%`, `${at(s, i)}%`]))],
      conventions: [NO_COSTS],
      hints: ['Draw a line from the deposit to each fund. The steepest one lies above all others.', 'Slope = (return − rate of the deposit) ÷ risk.'],
      working: [{ title: 'Slopes', text: names.map((x, i) => `${x}: (${plain(at(e, i))} − ${rf}) ÷ ${at(s, i)} = ${plain(at(k, i), 3)}`).join('; ') }],
      explanation: `${at(names, best)} has the steepest line. For any risk, a mixture of it with the deposit or a loan promises more than each of the other funds.`,
      correct: at(names, best),
      errors: keyedText(rng, [
        err(at(names, byRaw), 'Divided the whole return by the risk.', `The deposit pays ${rf}% without risk. ${told(byRaw)}`),
        err(at(names, top), 'Chose the highest expected return.', told(top)),
        err(at(names, rest), 'Did not work out all four slopes.', told(rest)),
      ], 2),
    };
  }, 120),
  check: (q) => {
    const rf = grab(q, /deposit at (\d+)%/);
    const [e, s] = [columnOf(q, 1), columnOf(q, 2)];
    // Bring every fund to a risk of 10%.
    const at10 = e.map((x, i) => rf + ((x - rf) * 10) / at(s, i));
    return q.prompt.tables?.[0]?.rows[at10.indexOf(Math.max(...at10))]?.[0] ?? '';
  },
});

const ahead = figureTemplate({
  id: 'V30.more-return-at-the-same-risk',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const rf = rng.pick([5, 5.5, 6, 6.5, 7]);
    const [s1, s2] = [rng.int(10, 30), rng.int(10, 30)];
    const [e1, e2] = [rf + rng.int(5, 12), rf + rng.int(3, 9)];
    const line = rf + ((e1 - rf) * s2) / s1;
    if (Math.abs(s1 - s2) < 4 || line - e2 < 0.8) return null;
    const y = s2 / s1;
    const [p, q] = pickFunds(rng, 2) as [string, string];
    return {
      text: `${p} promises ${plain(e1)}% with a standard deviation of ${s1}%, ${q} ${plain(e2)}% with ${s2}%. Money can be lent and borrowed at ${rate(rf)}. Which expected return can be had with ${p} and lending or borrowing at just the **same risk** as ${q}?`,
      hints: [`Which part of the own money in ${p} gives a risk of ${s2}%?`, 'A part above 1 means a loan.'],
      working: [
        { title: `Part in ${p}`, text: `${s2} ÷ ${s1} = ${plain(y)}` },
        { title: 'Expected return', text: `${plain(rf)} + ${plain(y)} × (${plain(e1)} − ${plain(rf)}) = ${rate(line)}` },
      ],
      explanation: `${rate(line)}, against ${plain(e2)}% for ${q}: ${plain(line - e2, 2)} ${plain(line - e2, 2) === '1' ? 'point' : 'points'} more at the same risk. ${y > 1 ? `The investor borrows ${rate((y - 1) * 100)} of the own money.` : `The investor lends ${rate((1 - y) * 100)} of the money.`}`,
      answer: line,
      errors: keyed(rng, [
        err((e1 * s2) / s1, 'Scaled the whole return with the risk.', 'Only the return above the risk-free rate grows with the risk.'),
        err(rf + ((e1 - rf) * s1) / s2, 'Turned the part round.', `The part is risk of ${q} ÷ risk of ${p}.`),
        err(e1, `Took the return of ${p} as it stands.`, `${p} has a risk of ${s1}%, and not ${s2}%.`),
        err(rf + ((e2 - rf) * s1) / s2, `Brought ${q} to the risk of ${p}.`, `The question goes the other way: ${p} at the risk of ${q}.`),
      ], 2),
    };
  }),
  check: (q) => {
    const [e1, s1, , s2, rf] = percents(q) as [number, number, number, number, number];
    const y = s2 / s1;
    return y * e1 + (1 - y) * rf;
  },
});

const tangency = figureTemplate({
  id: 'V30.weight-in-the-best-risky-mixture',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_1,
  build: patiently((rng) => {
    const rf = rng.pick([5, 6, 7]);
    const [e1, e2] = [rng.int(9, 14), rng.int(13, 20)];
    const [s1, s2] = [rng.int(12, 24), rng.int(18, 36)];
    const r = rng.pick([-0.3, -0.2, 0.1, 0.2, 0.3, 0.4]);
    const c = r * s1 * s2;
    const [x1, x2] = [e1 - rf, e2 - rf];
    const [a, b] = [x1 * s2 * s2 - x2 * c, x2 * s1 * s1 - x1 * c];
    const w = a / (a + b);
    const answer = w * 100;
    if (e1 >= e2 || s1 >= s2 || w < 0.12 || w > 0.88) return null;
    const least = leastRiskWeight(s1, s2, r) * 100;
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `Money can be lent and borrowed at ${rf}%. Two shares are to be combined into the best risky mixture, the one with the highest extra return for each point of risk. Their correlation is ${plain(r)}. Which weight does ${p} have in it?`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      hints: ['Take the risk-free rate off both returns first.', `Figure for ${p}: extra return × variance of the other − extra return of the other × covariance. Do the same for ${q}, and divide by the sum.`],
      working: [
        { title: 'Extra returns and covariance', text: `${x1} and ${x2}; ${bare(r)} × ${s1} × ${s2} = ${plain(c)}` },
        { title: `Figure for ${p}`, text: `${x1} × ${plain(s2 * s2)} − ${x2} × ${bare(c)} = ${plain(a, 2)}` },
        { title: `Figure for ${q}`, text: `${x2} × ${plain(s1 * s1)} − ${x1} × ${bare(c)} = ${plain(b, 2)}` },
        { title: `Weight of ${p}`, text: `${plain(a, 2)} ÷ (${plain(a, 2)} + ${plain(b, 2)}) = ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} in ${p} and ${rate(100 - answer, 1)} in ${q}. This mixture is the same for every investor. How careful a person is decides only how much is lent or borrowed.`,
      answer,
      errors: keyed(rng, [
        err(least, 'Gave the weight with the least risk.', 'The safest mixture ignores the returns. Here the reward for risk counts.'),
        err(100 - answer, `Gave the weight of ${q}.`, `The question asks for ${p}.`),
        err(((e1 * s2 * s2 - e2 * c) / (e1 * s2 * s2 - e2 * c + e2 * s1 * s1 - e1 * c)) * 100, 'Used whole returns.', 'Only the return above the risk-free rate is a reward for risk.'),
        err(((x1 * s2 * s2) / (x1 * s2 * s2 + x2 * s1 * s1)) * 100, 'Left the covariance out.', 'This holds for unrelated shares only.'),
      ].filter((x) => x.value > 0 && x.value < 100), 2),
    };
  }, 40),
  check: (q) => {
    const rf = grab(q, /borrowed at (\d+)%/);
    const r = Number((/correlation is (−?[\d.]+)\. /.exec(q.prompt.text)?.[1] ?? 'x').replace('−', '-'));
    return at(bestRiskyWeights(columnOf(q, 1), rf, covarianceMatrix(columnOf(q, 2), [[1, r], [r, 1]])), 0) * 100;
  },
});

const unrelated = figureTemplate({
  id: 'V30.best-mixture-of-unrelated-shares',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_1,
  build: patiently((rng) => {
    const rf = rng.pick([5, 6, 7]);
    const [e1, e2] = [rf + rng.int(2, 8), rf + rng.int(4, 12)];
    const [s1, s2] = [rng.pick([10, 12, 15, 16, 18, 20]), rng.pick([20, 24, 25, 30, 35, 40])];
    if (s1 >= s2) return null;
    const [a, b] = [(e1 - rf) / (s1 * s1), (e2 - rf) / (s2 * s2)];
    const answer = (100 * a) / (a + b);
    if (answer > 90 || answer < 15) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    const part = (x: number, y: number) => (100 * x) / (x + y);
    return {
      text: `Two shares have a correlation of nil. The risk-free rate is ${rf}%. Which weight does ${p} have in the risky mixture with the highest extra return for each point of risk?`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      hints: ['Without a covariance, each share gets a weight in proportion to extra return ÷ variance.'],
      working: [
        { title: `${p}`, text: `(${e1} − ${rf}) ÷ ${s1 * s1} × 1,000 = ${plain(a * 1000, 3)}` },
        { title: `${q}`, text: `(${e2} − ${rf}) ÷ ${plain(s2 * s2)} × 1,000 = ${plain(b * 1000, 3)}` },
        { title: `Weight of ${p}`, text: `${plain(a * 1000, 3)} ÷ ${plain((a + b) * 1000, 3)} = ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} go into ${p}. In the best mixture, extra return ÷ covariance with the mixture is the same for all shares.`,
      answer,
      errors: keyed(rng, [
        err(part((e1 - rf) / s1, (e2 - rf) / s2), 'Divided by the standard deviations.', 'The weights follow extra return ÷ variance.'),
        err(part(1 / (s1 * s1), 1 / (s2 * s2)), 'Gave the weight with the least risk.', 'It ignores what the two shares promise.'),
        err(part(e1 / (s1 * s1), e2 / (s2 * s2)), 'Used whole returns.', 'The risk-free rate has to come off first.'),
        err(part(e1 - rf, e2 - rf), 'Went by the extra returns alone.', 'The risks differ as well.'),
      ], 2),
    };
  }),
  check: (q) => {
    const s = columnOf(q, 2);
    return at(bestRiskyWeights(columnOf(q, 1), grab(q, /rate is (\d+)%/), [[at(s, 0) ** 2, 0], [0, at(s, 1) ** 2]]), 0) * 100;
  },
});

const slopeOfMix = figureTemplate({
  id: 'V30.reward-for-risk-of-a-mixture',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RATIO,
  build: patiently((rng) => {
    const rf = rng.pick([5, 6, 7]);
    const [e1, e2] = [rng.int(9, 13), rng.int(14, 20)];
    const [s1, s2] = [rng.int(12, 22), rng.int(22, 36)];
    const r = rng.pick([-0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4]);
    const w = rng.pick([0.3, 0.4, 0.5, 0.6, 0.7]);
    const [e, s] = [w * e1 + (1 - w) * e2, pairRisk(w, s1, s2, r)];
    const answer = slope(e, rf, s);
    const single = w * slope(e1, rf, s1) + (1 - w) * slope(e2, rf, s2);
    if (answer < Math.max(slope(e1, rf, s1), slope(e2, rf, s2)) + 0.03) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `A mixture has ${percent(w)} in ${p} and ${percent(1 - w)} in ${q}. The correlation is ${plain(r)}, and the risk-free rate is ${rf}%. How much extra return does the mixture promise for each point of standard deviation?`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      hints: ['Find return and risk of the whole mixture first.', 'Then (return − risk-free rate) ÷ standard deviation.'],
      working: [
        { title: 'Expected return', text: `${plain(w)} × ${e1} + ${plain(1 - w)} × ${e2} = ${rate(e)}` },
        { title: 'Standard deviation', text: `√((${plain(w)} × ${s1})² + (${plain(1 - w)} × ${s2})² + 2 × ${plain(w)} × ${plain(1 - w)} × ${bare(r * s1 * s2)}) = ${rate(s)}` },
        { title: 'Slope', text: `(${plain(e)} − ${rf}) ÷ ${plain(s, 2)} = ${plain(answer, 2)}` },
      ],
      explanation: `${plain(answer, 2)} ${plain(answer, 2) === '1' ? 'point' : 'points'} for each point of risk. ${p} alone gives ${plain(slope(e1, rf, s1), 2)} and ${q} ${plain(slope(e2, rf, s2), 2)}. Spreading has raised the reward.`,
      answer,
      errors: keyed(rng, [
        err(single, 'Averaged the slopes of the two shares.', 'The risk of the mixture is lower than the average, so its slope is higher.'),
        err(e / s, 'Divided the whole return.', 'The risk-free rate is earned without any risk.'),
        err((e - rf) / (w * s1 + (1 - w) * s2), 'Averaged the two risks.', 'This holds only at a correlation of +1.'),
        err((e - rf) / Math.hypot(w * s1, (1 - w) * s2), 'Left the joint term out.', 'The two shares are correlated.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [w, , rf] = percents(q) as [number, number, number];
    const r = Number((/correlation is (−?[\d.]+), /.exec(q.prompt.text)?.[1] ?? 'x').replace('−', '-'));
    const [x, s] = [columnOf(q, 1).map((v) => v - rf), columnOf(q, 2)];
    const [a, b] = [w * at(s, 0), (100 - w) * at(s, 1)];
    return add([w * at(x, 0), (100 - w) * at(x, 1)]) / Math.sqrt(a * a + b * b + 2 * r * a * b);
  },
});

export const frontierTemplates: Template[] = [efficientOnes, beaten, byUtility, sameUtility, bestPart, bestFund, ahead, tangency, unrelated, slopeOfMix].map((t) => twoMarks(t as Template));

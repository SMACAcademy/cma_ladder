/** V07 figure templates on risk-adjusted rates: classes of risk (c3), a project beta (c4), the link with coefficients (c5), where the methods part (c6). */
import { table } from '@/content/rich';
import { hiddenRate, matchingCoefficient, otherBeta } from '@/engine/investment/riskMethods';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, readNumber } from '../shared/objective';
import { INDEX, LAKH, a3, at, dec, f3, keyed, patiently, pickGroup, pickVenture, rowsOf, signed, signedTemplate, sumText, tidy, twoMarks, whole } from './V07.shared';
import { ENDS, falling } from './V07.sure';

const f = (x: number) => dec(x, 3);
const c2 = (x: number) => dec(x, 2);
const LEVEL = 'The flows are equal and come at the end of each year. The outlay is paid now.';
/** A table of annuity factors, one line for each rate. */
const annuities = (rates: readonly number[], n: number) => table(['Rate a year', `Annuity factor, ${n} years`], [...new Set(rates)].sort((a, b) => a - b).map((r) => [`${r}%`, f(a3(r, n))]));
const readAnnuity = (q: Parameters<typeof rowsOf>[0], rate: number, t = 0, col = 1): number => readNumber(rowsOf(q, t).find((r) => readNumber(r[0]) === rate)?.[col]);

// ---------------------------------------------------------------- c3

const CLASSES = [
  { name: 'replacing worn-out machines', add: -2 },
  { name: 'more of the same goods', add: 0 },
  { name: 'new goods for known buyers', add: 3 },
  { name: 'new goods for new markets', add: 6 },
] as const;

const byClass = signedTemplate({
  id: 'V07.npv-at-the-rate-of-its-class',
  conceptId: 'c3',
  difficulty: 'easy',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [rf, u, n] = [rng.int(6, 8), rng.int(4, 6), rng.int(4, 8)];
    const c = rng.pick([CLASSES[0], CLASSES[2], CLASSES[3]]);
    const rate = rf + u + c.add;
    const flow = rng.int(3, 20) * LAKH;
    const pv = flow * a3(rate, n);
    const outlay = Math.round((pv * rng.int(86, 116)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - outlay);
    if (!whole(answer) || Math.abs(answer) < 20000) return null;
    return {
      text: `${v.firm} builds its discount rates in three layers: the risk-free rate of ${rf}%, a premium of ${u}% for the normal risk of the firm, and an extra for the class of the plan. The extra is −2% for replacing worn-out machines, nil for more of the same goods, 3% for new goods for known buyers, and 6% for new goods for new markets. A plan that belongs to the class “${c.name}” costs ${rupees(outlay)} and is expected to bring ${rupees(flow)} a year for ${n} years. What is its NPV?`,
      tables: [annuities([rf, rf + u, rate, rf + c.add], n)],
      conventions: [LEVEL],
      hints: ['Add the three layers. An extra can be negative.'],
      working: [
        { title: 'Rate', text: `${rf}% + ${u}% ${c.add < 0 ? '−' : '+'} ${Math.abs(c.add)}% = ${rate}%` },
        { title: 'NPV', text: `${rupees(flow)} × ${f(a3(rate, n))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `At ${rate}% the NPV is ${signed(answer)}. The first two layers are the average cost of capital of the firm. It fits only plans as risky as the firm itself.`,
      answer,
      errors: keyed(rng, [
        err(tidy(flow * a3(rf + u, n) - outlay), 'Stopped at the average cost of capital.', `Plans of this class carry an extra of ${c.add < 0 ? '−' : ''}${Math.abs(c.add)}%.`),
        err(tidy(flow * a3(rf + c.add, n) - outlay), 'Added the extra to the risk-free rate only.', `The normal risk of the firm takes ${u}% as well.`),
        err(tidy(flow * a3(rf, n) - outlay), 'Discounted at the risk-free rate.', 'Expected flows are not sure flows. The rate must hold the premium.'),
        err(tidy(flow * a3(rate, n)), 'Forgot to take off the outlay.', 'This is the present value of the inflows.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const [rf = NaN, u = NaN] = percents(q);
    const c = CLASSES.find((x) => q.prompt.text.includes(`“${x.name}”`));
    const [outlay = NaN, flow = NaN] = amounts(q);
    return flow * readAnnuity(q, rf + u + (c?.add ?? NaN)) - outlay;
  },
});

const bySpread = signedTemplate({
  id: 'V07.npv-at-a-rate-set-by-the-spread',
  conceptId: 'c3',
  difficulty: 'medium',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const n = rng.int(4, 7);
    const base = rng.int(8, 10);
    const rates = [base, base + 2, base + 5, base + 9];
    const band = rng.int(1, 2);
    const cv = band === 1 ? rng.pick([0.25, 0.3, 0.35]) : rng.pick([0.45, 0.5, 0.55]);
    const flow = rng.int(4, 30) * LAKH;
    const sd = tidy(flow * cv);
    const pv = (r: number) => flow * a3(r, n);
    const outlay = Math.round((pv(at(rates, band)) * rng.int(86, 114)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv(at(rates, band)) - outlay);
    if (!whole(answer, sd) || Math.abs(answer) < 20000) return null;
    const share = sd / outlay;
    const wrongBand = share <= 0.2 ? 0 : share <= 0.4 ? 1 : 2;
    return {
      text: `${v.firm} sets the discount rate of a plan by its coefficient of variation, which it takes from the yearly flow. For ${v.plan} the outlay is ${rupees(outlay)}. The flow of each of the ${n} years is expected to be ${rupees(flow)}, with a standard deviation of ${rupees(sd)}. What is the NPV at the rate that belongs to this risk?`,
      tables: [table(['Rate a year', 'Coefficient of variation', `Annuity factor, ${n} years`], rates.map((r, i) => [`${r}%`, at(['up to 0.20', 'above 0.20, up to 0.40', 'above 0.40, up to 0.60', 'above 0.60'], i), f(a3(r, n))]))],
      conventions: [LEVEL],
      hints: ['Standard deviation ÷ expected flow gives the line of the table.'],
      working: [
        { title: 'Coefficient of variation', text: `${rupees(sd)} ÷ ${rupees(flow)} = ${c2(cv)}, so ${at(rates, band)}%` },
        { title: 'NPV', text: `${rupees(flow)} × ${f(a3(at(rates, band), n))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The rate is ${at(rates, band)}% and the NPV ${signed(answer)}. The coefficient of variation compares spread with size, so a large plan is not punished just for being large.`,
      answer,
      errors: keyed(rng, [
        err(tidy(pv(at(rates, 3)) - outlay), 'Turned the ratio round.', `Expected flow ÷ standard deviation is ${c2(1 / cv)} and leads to the last line.`),
        err(tidy(pv(at(rates, 0)) - outlay), 'Took the lowest rate of the table.', 'It is kept for plans with very little spread.'),
        ...(wrongBand !== band && wrongBand !== 0 ? [err(tidy(pv(at(rates, wrongBand)) - outlay), 'Divided the standard deviation by the outlay.', 'The spread of the flow is measured against the flow itself.')] : []),
        err(tidy(pv(at(rates, 3 - band)) - outlay), 'Read the wrong line of the table.', `${c2(cv)} lies in the band that belongs to ${at(rates, band)}%.`),
      ], 2),
    };
  }, 60),
  check(q) {
    const [outlay = NaN, flow = NaN, sd = NaN] = amounts(q);
    const cv = sd / flow;
    return flow * readNumber(at(rowsOf(q), cv <= 0.2 ? 0 : cv <= 0.4 ? 1 : cv <= 0.6 ? 2 : 3)[2]) - outlay;
  },
});

// ---------------------------------------------------------------- c4

const TRADES = [
  ['makes biscuits', 'a chain of cinemas', 'cinemas'],
  ['runs city buses', 'a workshop for racing cycles', 'makers of cycles'],
  ['sells gas for cooking', 'a holiday village', 'holiday villages'],
  ['prints school books', 'a studio for computer games', 'game studios'],
  ['makes table salt', 'a yard for fishing boats', 'boat yards'],
  ['runs diagnostic centres', 'a brand of sports shoes', 'makers of shoes'],
  ['builds luxury flats', 'a water supply for two towns', 'water suppliers'],
  ['makes steel ropes', 'a chain of chemist shops', 'chemist chains'],
] as const;

const ownTrade = signedTemplate({
  id: 'V07.npv-at-the-rate-of-its-own-trade',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const firm = pickGroup(rng);
    const [does, plan, peers] = rng.pick(TRADES);
    const [rf, premium, n] = [rng.int(5, 7), rng.pick([5, 10]), rng.int(5, 8)];
    const [b0, b1] = [rng.pick([0.6, 0.8, 1, 1.2, 1.4]), rng.pick([0.6, 0.8, 1.2, 1.4, 1.6])];
    const market = rf + premium;
    const [own, right, bare] = [rf + b0 * premium, rf + b1 * premium, b1 * market].map(tidy) as [number, number, number];
    if (Math.abs(b0 - b1) < 0.35 || !whole(own, right) || right > 22) return null;
    const flow = rng.int(4, 30) * LAKH;
    const pv = (r: number) => flow * a3(r, n);
    const outlay = Math.round((pv(right) * rng.int(86, 116)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv(right) - outlay);
    if (!whole(answer) || Math.abs(answer) < 20000) return null;
    const bareRate = whole(bare) && bare <= 24 ? bare : null;
    const turns = pv(own) - outlay > 0 !== answer > 0;
    return {
      text: `${firm} ${does} and has a beta of ${c2(b0)}. It plans ${plan}. The listed ${peers} have an average beta of ${c2(b1)}. The risk-free rate is ${rf}% and the market is expected to return ${market}%. The plan costs ${rupees(outlay)} and should bring ${rupees(flow)} a year for ${n} years. What is its NPV at the rate that fits its risk?`,
      tables: [annuities([own, right, market, rf, ...(bareRate === null ? [] : [bareRate])], n)],
      conventions: [LEVEL, 'All the firms named here have no debt. The required return follows from beta by the capital asset pricing model.'],
      hints: ['Whose beta shows the risk of this plan?', 'Risk-free rate + beta × (market return − risk-free rate).'],
      working: [
        { title: 'Rate', text: `${rf}% + ${c2(b1)} × (${market}% − ${rf}%) = ${right}%` },
        { title: 'NPV', text: `${rupees(flow)} × ${f(a3(right, n))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The rate is ${right}% and the NPV ${signed(answer)}. ${turns ? `At the firm’s own ${own}% the verdict would be the opposite one, and wrong.` : 'The risk of a plan comes from its trade, not from the firm that pays for it.'}`,
      answer,
      errors: keyed(rng, [
        err(tidy(pv(own) - outlay), 'Used the beta of the firm.', `It shows the risk of a firm that ${does}. The plan belongs to another trade.`),
        err(tidy(pv(market) - outlay), 'Used the return of the market.', `This fits a beta of 1. Here beta is ${c2(b1)}.`),
        ...(bareRate === null ? [] : [err(tidy(pv(bareRate) - outlay), 'Multiplied the whole market return by beta.', 'Beta applies to the premium over the risk-free rate only.')]),
        err(tidy(pv(rf) - outlay), 'Used the risk-free rate.', 'The yearly flows are expected and not sure.'),
      ], 2),
    };
  }, 200),
  check(q) {
    const [, b1 = NaN] = [...q.prompt.text.matchAll(/beta of (\d\.\d\d)/g)].map((m) => Number(m[1]));
    const [rf = NaN, market = NaN] = percents(q);
    const [outlay = NaN, flow = NaN] = amounts(q);
    return flow * readAnnuity(q, Math.round(rf + b1 * (market - rf))) - outlay;
  },
});

const hiddenBeta = figureTemplate({
  id: 'V07.rate-for-the-other-half-of-a-group',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const firm = pickGroup(rng);
    const [one, two] = rng.pick([['hotels', 'power lines'], ['films', 'warehouses'], ['airport shops', 'cold stores'], ['toy shops', 'water works'], ['car dealers', 'dairies'], ['gold loans', 'schools for nurses']] as const);
    const share = rng.pick([30, 40, 60, 70, 75]);
    const [a, b] = [rng.int(28, 40) / 20, rng.int(8, 18) / 20];
    const knowsFirst = rng.bool();
    const [known, sought] = knowsFirst ? [a, b] : [b, a];
    const group = tidy((share * known + (100 - share) * sought) / 100);
    if (!whole(group * 100)) return null;
    const [rf, premium] = [rng.int(5, 8), rng.int(5, 9)];
    const rate = (x: number) => tidy(rf + x * premium);
    const answer = rate(otherBeta(group, known, share / 100));
    const [k, s] = knowsFirst ? [one, two] : [two, one];
    return {
      text: `${firm} has no debt and runs ${one} and ${two}. The market gives the whole group a beta of ${c2(group)}. The ${k} make up ${share}% of its value, and listed firms of that trade, also without debt, have a beta of ${c2(known)}. The risk-free rate is ${rf}% and the market premium is ${premium}%. Which rate should the group use for a new plan of average risk in its ${s}?`,
      conventions: ['The market premium is the market return less the risk-free rate.', 'The beta of the group is the average of the betas of its trades, weighted by value.', 'Give the rate to two decimal places.'],
      hints: [`Group beta = ${share / 100} × beta of the ${k} + ${(100 - share) / 100} × beta of the ${s}.`],
      working: [
        { title: `Beta of the ${s}`, text: `(${c2(group)} − ${share / 100} × ${c2(known)}) ÷ ${(100 - share) / 100} = ${c2(sought)}` },
        { title: 'Rate', text: `${rf}% + ${c2(sought)} × ${premium}% = ${c2(answer)}%` },
      ],
      explanation: `The ${s} need ${c2(answer)}%. One rate for the whole group, ${c2(rate(group))}%, would ${sought > group ? 'let in plans in this trade that earn too little' : 'shut out good plans in this trade'}.`,
      answer,
      errors: keyed(rng, [
        err(rate(group), 'Used the beta of the whole group.', 'It is an average of two trades with different risks.'),
        err(rate(known), `Used the beta of the ${k}.`, `The plan is in the ${s}.`),
        err(rate(2 * group - known), 'Gave both trades the same weight.', `The ${k} have ${share}% of the value.`),
        err(rate((group - ((100 - share) / 100) * known) / (share / 100)), 'Exchanged the two weights.', `${share}% belongs to the ${k}.`),
        err(tidy(otherBeta(group, known, share / 100) * (rf + premium)), 'Multiplied the whole market return by beta.', 'Beta applies to the premium only.'),
      ].filter((e) => e.value > rf), 3),
    };
  }, 60),
  check(q) {
    const [group = NaN, known = NaN] = [...q.prompt.text.matchAll(/beta of (\d\.\d\d)/g)].map((m) => Number(m[1]));
    const [share = NaN, rf = NaN, premium = NaN] = percents(q);
    const w = share / 100;
    return rf + (premium * (group - w * known)) / (1 - w);
  },
});

// ---------------------------------------------------------------- c5

const match = figureTemplate({
  id: 'V07.coefficient-that-matches-a-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: INDEX,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [rf, gap, n] = [rng.int(5, 8), rng.int(4, 9), rng.int(2, 6)];
    const k = rf + gap;
    const answer = matchingCoefficient(rf, k, n);
    const byTable = f3(k, n) / f3(rf, n);
    if (Math.round(answer * 100) !== Math.round(byTable * 100) || [answer, byTable].some((x) => Math.abs(((x * 100) % 1) - 0.5) < 0.04)) return null;
    return {
      text: `${v.firm} discounts the expected flows of ${v.plan} at ${k}%. A new director prefers certainty equivalents with the risk-free rate of ${rf}%. Which coefficient for year ${n} gives the flow of that year the same present value as before? The factors for year ${n} are ${f(f3(rf, n))} at ${rf}% and ${f(f3(k, n))} at ${k}%.`,
      conventions: ['Give the coefficient to two decimal places.'],
      hints: ['Flow × coefficient × one factor = flow × the other factor.'],
      working: [
        { title: 'Same present value', text: `Coefficient × ${f(f3(rf, n))} = ${f(f3(k, n))}` },
        { title: 'Coefficient', text: `${f(f3(k, n))} ÷ ${f(f3(rf, n))} = ${c2(answer)}` },
        { title: 'Same by the rates', text: `(${c2(1 + rf / 100)} ÷ ${c2(1 + k / 100)}) to the power ${n} = ${c2(answer)}` },
      ],
      explanation: `The coefficient is ${c2(answer)}. A fixed rate of ${k}% cuts each further year by the same share again, so the matching coefficients fall as time goes on.`,
      answer,
      errors: keyed(rng, [
        err((1 + rf / 100) / (1 + k / 100), 'Gave the coefficient of year 1.', `The gap between the rates works for ${n} years.`),
        err(f3(k, n), 'Took the factor itself for the coefficient.', 'Part of it only pays for waiting. That part belongs to the risk-free rate.'),
        err(1 - (n * gap) / 100, 'Took the premium off once for each year.', 'The premium is compounded, as the discount factor is.'),
        err(rf / k, 'Divided the two rates.', 'Factors are compared, not rates.'),
        err(1 - gap / 100, 'Took off the premium of one year.', `The flow of year ${n} is exposed to risk for ${n} years.`),
      ], 3),
    };
  }, 60),
  check(q) {
    return grab(q, /and ([\d.]+\d) at \d+%\./) / grab(q, /are ([\d.]+\d) at/);
  },
});

const hiddenOne = figureTemplate({
  id: 'V07.rate-hidden-in-a-coefficient',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const [rf, a] = [rng.int(5, 8), rng.int(86, 97) / 100];
    const b = tidy(a - rng.int(3, 7) / 100);
    const answer = hiddenRate(rf, a, 1);
    if (Math.abs(((answer * 100) % 1) - 0.5) < 0.05) return null;
    return {
      text: `For ${v.plan}, the board of ${v.firm} sets a certainty equivalent coefficient of ${c2(a)} for the flow at the end of year 1, and of ${c2(b)} for that of year 2. The risk-free rate is ${rf}%. Which risk-adjusted rate would give the flow of **year 1** the same present value?`,
      conventions: ['Give the rate to two decimal places.'],
      hints: ['₹ 1 expected after a year is worth coefficient ÷ (1 + risk-free rate) today.'],
      working: [
        { title: 'Same present value', text: `1 ÷ (1 + rate) = ${c2(a)} ÷ ${c2(1 + rf / 100)}` },
        { title: 'Rate', text: `${c2(1 + rf / 100)} ÷ ${c2(a)} − 1 = ${c2(answer)}%` },
      ],
      explanation: `The coefficient stands for a rate of ${c2(answer)}%, a premium of ${c2(answer - rf)} points over the risk-free rate.`,
      answer,
      errors: keyed(rng, [
        err(hiddenRate(rf, b, 1), 'Used the coefficient of year 2.', `The question asks about year 1, whose coefficient is ${c2(a)}.`),
        err(rf + 100 - 100 * a, 'Added the cut to the risk-free rate.', 'The cut is taken from the end sum, so the two have to be combined by division.'),
        err((1 / a - 1) * 100, 'Left out the risk-free rate.', 'The rate must pay for waiting as well as for risk.'),
        err(rf / a, 'Divided the rate itself by the coefficient.', 'It is 1 + rate that is divided.'),
        err(100 - 100 * a, 'Gave the cut as the rate.', 'It says nothing yet about waiting.'),
        err(rf + 100 - 100 * b, 'Added the cut of year 2 to the risk-free rate.', 'The flow of year 1 has a coefficient of its own, and the two are combined by division.'),
      ], 2),
    };
  },
  check(q) {
    const [rf = NaN] = percents(q);
    return (100 + rf) / grab(q, /coefficient of ([\d.]+\d) for/) - 100;
  },
});

const hiddenTwo = figureTemplate({
  id: 'V07.yearly-rate-hidden-in-year-two',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(4, 8);
    const root = rng.pick([0.96, 0.95, 0.94, 0.92, 0.9, 0.88, 0.85]);
    const a2 = tidy(root * root);
    const first = rng.pick([0.98, 0.97, 0.96, 0.95, 0.93]);
    if (first < a2 + 0.02 || Math.abs(first - root) < 0.015) return null;
    const answer = hiddenRate(rf, a2, 2);
    const one = hiddenRate(rf, first, 1);
    if ([answer, one].some((x) => Math.abs(((x * 100) % 1) - 0.5) < 0.05)) return null;
    return {
      text: `The board of ${v.firm} accepts these certainty equivalent coefficients for ${v.plan}: ${c2(first)} for year 1 and ${dec(a2, 4)} for year 2. The risk-free rate is ${rf}%. Which single yearly risk-adjusted rate, used for both years of waiting, gives the flow of **year 2** the same present value?`,
      conventions: [`The square root of ${dec(a2, 4)} is ${c2(root)}. Give the rate to two decimal places.`],
      hints: ['The rate is applied twice to the flow of year 2, and so is the risk-free rate.'],
      working: [
        { title: 'Same present value', text: `(1 + rate)² = ${c2(1 + rf / 100)}² ÷ ${dec(a2, 4)}` },
        { title: 'Root of both sides', text: `1 + rate = ${c2(1 + rf / 100)} ÷ ${c2(root)}` },
        { title: 'Rate', text: `${c2(answer)}% a year` },
      ],
      explanation: `The flow of year 2 is judged at ${c2(answer)}% a year, that of year 1 at ${c2(one)}%. So the board sees the risk ${answer > one ? 'growing faster' : 'growing more slowly'} than one fixed rate would. A single rate cannot copy both coefficients.`,
      answer,
      errors: keyed(rng, [
        err(hiddenRate(rf, a2, 1), 'Treated the coefficient as if it were for one year.', 'The flow of year 2 waits through two years, so a root is needed.'),
        err(one, 'Worked from the coefficient of year 1.', `The question asks about year 2, whose coefficient is ${dec(a2, 4)}.`),
        err(((1 + rf / 100) ** 2 / a2 - 1) * 100, 'Gave the rate for the two years together.', 'A yearly rate is asked for.'),
        err(rf + (100 - 100 * a2) / 2, 'Added half of the cut to the risk-free rate.', 'Rates over several years are compounded.'),
        err((1 / root - 1) * 100, 'Left out the risk-free rate.', 'The rate must pay for waiting too.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const [rf = NaN] = percents(q);
    return (100 + rf) / Math.sqrt(grab(q, /year 1 and ([\d.]+\d) for year 2/)) - 100;
  },
});

// ---------------------------------------------------------------- c6

const VERDICTS = ['Both methods accept it', 'Both methods reject it', 'Only the certainty equivalents accept it', 'Only the risk-adjusted rate accepts it'] as const;
const verdict = (sure: number, rate: number): string => at(VERDICTS, sure > 0 ? (rate > 0 ? 0 : 2) : rate > 0 ? 3 : 1);

const agree = computedTextTemplate({
  id: 'V07.do-both-methods-agree',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const wanted = rng.pick(VERDICTS);
    for (let i = 0; i < 400; i++) {
      const v = pickVenture(rng);
      const rf = rng.int(5, 8);
      const k = rf + rng.int(5, 9);
      const flows = [0, 0, 0].map(() => rng.int(8, 40) * LAKH);
      const cs = falling(rng, 3);
      const pv = (weights: readonly number[], r: number) => sum(flows.map((x, t) => x * at(weights, t) * f3(r, t + 1)));
      const [a, b] = [pv(cs, rf), pv([1, 1, 1], k)];
      const outlay = Math.round(((a + b) / 2) * (rng.int(90, 110) / 100) / LAKH) * LAKH;
      const [sure, rate] = [tidy(a - outlay), tidy(b - outlay)];
      if (verdict(sure, rate) !== wanted || !whole(sure, rate) || Math.min(Math.abs(sure), Math.abs(rate)) < 0.008 * outlay) continue;
      const both = `Certainty equivalents give ${signed(sure)}, the rate of ${k}% gives ${signed(rate)}.`;
      const match = cs.map((_, t) => matchingCoefficient(rf, k, t + 1));
      const harsh = at(cs, 2) < at(match, 2);
      return {
        text: `Two directors of ${v.firm} judge ${v.plan}, which costs ${rupees(outlay)}. One uses the coefficients in the table with the risk-free rate of ${rf}%. The other discounts the expected flows at a risk-adjusted rate of ${k}%. What do they find?`,
        tables: [table(['Year', 'Expected flow', 'Coefficient', `Factor at ${rf}%`, `Factor at ${k}%`], flows.map((x, t) => [String(t + 1), rupees(x), c2(at(cs, t)), f(f3(rf, t + 1)), f(f3(k, t + 1))]))],
        conventions: [ENDS, 'A plan is accepted if its NPV is above nil.'],
        hints: ['Two NPVs are needed, each with its own column of factors.'],
        working: [
          { title: 'Certainty equivalents', text: `${sumText(flows.map((x, t) => x * at(cs, t)), [1, 2, 3].map((t) => f3(rf, t)), f)} − ${rupees(outlay)} = ${signed(sure)}` },
          { title: 'Risk-adjusted rate', text: `${sumText(flows, [1, 2, 3].map((t) => f3(k, t)), f)} − ${rupees(outlay)} = ${signed(rate)}` },
        ],
        explanation: `${both} Coefficients of ${match.map((m) => c2(m)).join(', ')} would match the rate of ${k}%. The first director trusts year 3 ${harsh ? 'less' : 'more'} than that.`,
        correct: wanted,
        errors: keyed(rng, VERDICTS.filter((x) => x !== wanted).map((x) => {
          const [s, r] = [x === VERDICTS[0] || x === VERDICTS[2], x === VERDICTS[0] || x === VERDICTS[3]];
          const [badSure, badRate] = [s !== sure > 0, r !== rate > 0];
          return err(0, badSure && badRate ? 'Got both signs wrong.' : badSure ? 'Went wrong with the sure flows.' : 'Went wrong with the risk-adjusted rate.', both);
        }), 3).map((e, i) => ({ ...e, value: at(VERDICTS.filter((x) => x !== wanted), i) as string })),
      };
    }
    return null;
  },
  check(q) {
    const rows = rowsOf(q).map((r) => r.map(readNumber));
    const outlay = at(amounts(q), 0);
    return verdict(sum(rows.map((r) => at(r, 1) * at(r, 2) * at(r, 3))) - outlay, sum(rows.map((r) => at(r, 1) * at(r, 4))) - outlay);
  },
});

const CLOSINGS = [
  { firm: 'Kalinga Quarry', plan: 'a stone quarry', end: 'fill the pit' },
  { firm: 'Doab Sands', plan: 'a sand pit by the river', end: 'plant the bank again' },
  { firm: 'Tawang Hydro', plan: 'a small dam on leased land', end: 'take the dam away' },
  { firm: 'Pulicat Shrimps', plan: 'shrimp ponds on leased land', end: 'level the ponds' },
  { firm: 'Zanskar Cement', plan: 'a limestone mine', end: 'close the mine' },
  { firm: 'Ponni Tanneries', plan: 'a tannery on city land', end: 'clean the soil' },
] as const;

const closing = signedTemplate({
  id: 'V07.sure-cost-at-the-end',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const c = rng.pick(CLOSINGS);
    const [rf, n] = [rng.int(5, 7), rng.int(5, 8)];
    const k = rf + rng.int(6, 10);
    const [flow, cost] = [rng.int(8, 30) * LAKH, rng.int(16, 60) * LAKH];
    const pv = flow * a3(k, n);
    const outlay = Math.round((pv * rng.int(58, 90)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - cost * f3(rf, n) - outlay);
    if (!whole(answer) || Math.abs(answer) < 50000 || cost > 3 * flow || cost * f3(rf, n) < 0.06 * outlay) return null;
    const soft = tidy(pv - cost * f3(k, n) - outlay);
    return {
      text: `${c.firm} plans ${c.plan} for ${rupees(outlay)}. It should bring ${rupees(flow)} a year for ${n} years, a risky flow for which the firm asks ${k}%. At the end of year ${n} the firm must ${c.end}. A contractor has agreed to do this for a fixed ${rupees(cost)}, so this sum is certain. The risk-free rate is ${rf}%. Each flow is to be discounted at the rate that fits its own risk. What is the NPV?`,
      tables: [table(['Rate a year', `Annuity factor, ${n} years`, `Factor for year ${n}`], [rf, k].map((r) => [`${r}%`, f(a3(r, n)), f(f3(r, n))]))],
      conventions: [ENDS.replace(' The outlay is paid now and is certain.', ''), 'The outlay is paid now.'],
      hints: ['How risky is the last payment?', 'What would a high rate do to a cost: make it look larger or smaller?'],
      working: [
        { title: 'Yearly flows', text: `${rupees(flow)} × ${f(a3(k, n))} = ${rupees(tidy(pv))}` },
        { title: 'Last payment', text: `${rupees(cost)} × ${f(f3(rf, n))} = ${rupees(tidy(cost * f3(rf, n)))}` },
        { title: 'NPV', text: `${rupees(tidy(pv))} − ${rupees(tidy(cost * f3(rf, n)))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The NPV is ${signed(answer)}. At ${k}% the last payment would look ${rupees(tidy(cost * (f3(rf, n) - f3(k, n))))} cheaper${soft > 0 && answer < 0 ? ', and a poor plan would pass' : ''}. A premium for risk protects the firm only on receipts. On a cost it does the opposite.`,
      answer,
      errors: keyed(rng, [
        err(soft, 'Discounted the last payment at the high rate too.', 'A sure cost then looks smaller than it is.'),
        err(tidy(flow * a3(rf, n) - cost * f3(rf, n) - outlay), 'Discounted everything at the risk-free rate.', 'The yearly flows are risky.'),
        err(tidy(pv - outlay), 'Left out the last payment.', 'The firm has to make it.'),
        err(tidy(pv - cost - outlay), 'Did not discount the last payment.', `It is due after ${n} years.`),
      ], 2),
    };
  }, 80),
  check(q) {
    const [outlay = NaN, flow = NaN, cost = NaN] = amounts(q);
    const [low, high] = rowsOf(q).map((r) => r.map(readNumber)) as [number[], number[]];
    return flow * at(high, 1) - cost * at(low, 2) - outlay;
  },
});

const calmer = signedTemplate({
  id: 'V07.npv-when-the-risk-falls-later',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [wait, late] = [rng.int(2, 3), rng.int(3, 6)];
    if (wait === late) return null;
    const low = rng.int(9, 11);
    const high = low + rng.int(4, 8);
    const flow = rng.int(4, 30) * LAKH;
    const part = tidy(flow * a3(low, late));
    const pv = tidy(flow * a3(high, wait) + part * f3(high, wait));
    const outlay = Math.round((pv * rng.int(86, 112)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - outlay);
    if (!whole(answer) || Math.abs(answer) < 30000) return null;
    const all = wait + late;
    return {
      text: `${v.plan.charAt(0).toUpperCase()}${v.plan.slice(1)} costs ${v.firm} ${rupees(outlay)} and should bring ${rupees(flow)} a year for ${all} years. For the first ${wait} years nobody knows whether buyers will stay, so the firm asks ${high}% a year. After that the doubt is over, and ${low}% a year is enough for each of the last ${late} years. What is the NPV?`,
      tables: [table(['Rate a year', `Annuity, ${wait} years`, `Annuity, ${late} years`, `Annuity, ${all} years`, `Factor for year ${wait}`], [low, high].map((r) => [`${r}%`, f(a3(r, wait)), f(a3(r, late)), f(a3(r, all)), f(f3(r, wait))]))],
      conventions: [LEVEL, `Bring the last ${late} years to the end of year ${wait} at ${low}%, and from there to today at ${high}%.`],
      hints: [`What are the last ${late} years worth at the end of year ${wait}?`, 'Money of that date still has to pass through the uncertain years.'],
      working: [
        { title: `First ${wait} years`, text: `${rupees(flow)} × ${f(a3(high, wait))} = ${rupees(tidy(flow * a3(high, wait)))}` },
        { title: `Last ${late} years, at the end of year ${wait}`, text: `${rupees(flow)} × ${f(a3(low, late))} = ${rupees(part)}` },
        { title: 'The same today', text: `${rupees(part)} × ${f(f3(high, wait))} = ${rupees(tidy(part * f3(high, wait)))}` },
        { title: 'NPV', text: `${rupees(pv)} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The NPV is ${signed(answer)}. ${high}% for all ${all} years would give ${signed(tidy(flow * a3(high, all) - outlay))}: it would go on charging for a doubt that is over.`,
      answer,
      errors: keyed(rng, [
        err(tidy(flow * a3(high, all) - outlay), 'Used the high rate for all years.', `From year ${wait + 1} on the risk is lower.`),
        err(tidy(flow * a3(high, wait) + part - outlay), `Left the last ${late} years at their worth of year ${wait}.`, 'This sum has to be brought to today.'),
        err(tidy(flow * a3(high, wait) + part * f3(low, wait) - outlay), 'Brought the later sum to today at the low rate.', `It passes through the first ${wait} years, for which the firm asks ${high}%.`),
        err(tidy(flow * a3(low, all) - outlay), 'Used the low rate for all years.', `The first ${wait} years are more risky.`),
      ], 3),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, flow = NaN] = amounts(q);
    const [low, high] = rowsOf(q).map((r) => r.map(readNumber)) as [number[], number[]];
    return flow * (at(high, 1) + at(low, 2) * at(high, 4)) - outlay;
  },
});

export const rateTemplates: Template[] = [byClass, bySpread, ownTrade, hiddenBeta, match, hiddenOne, hiddenTwo, agree, closing, calmer].map((t) => twoMarks(t));

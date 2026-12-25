/** V34 figure templates on divisions, idle cash and rates: hidden betas, a sale of a division, and the discount rate of a project. */
import type { Template } from '../api';
import { assetBeta, betaOfTheRest, blendedBeta, equityBeta } from '@/engine/investment/gearedBeta';
import {
  LASTING, MARKET, MIXES, PERCENT, POINTS, RATIO, SAFE, bare, cr, err, figureTemplate, grab, hundredths, keyed, percents, pickListed, points, rate, taxOf,
  tidy, twoMarks,
} from './V34.shared';

// ---------------------------------------------------------------- c4, c7: rates

const allEquity = figureTemplate({
  id: 'V34.rate-for-a-project-without-debt',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [d, e] = rng.pick([[20, 80], [25, 75], [30, 70], [40, 60], [50, 50]] as const);
    const t = rng.pick([20, 25, 30]);
    const k = 1 - t / 100;
    const [f, p] = [rng.pick([5, 6, 7]), rng.pick([6, 7, 8])];
    const be = rng.pick([1.2, 1.3, 1.4, 1.5, 1.6, 1.8]);
    const bu = assetBeta(be, { debt: d, equity: e, tax: t / 100 });
    const answer = tidy(f + bu * p);
    return {
      text: `${pickListed(rng)} plans a plant in a new trade, paid for with equity alone. A listed firm of that trade has an equity beta of ${be}, and debt makes up ${d}% of its value. The tax rate is ${t}%. The risk-free rate is ${f}%, and the market premium is ${p} points. Which rate fits the plant?`,
      conventions: [LASTING, 'Keep at least four decimals on the way.'],
      hints: [`Debt is ${d} for each ${e} of equity.`, 'The plant has no debt, so no debt may be left in its beta.'],
      working: [
        { title: 'Beta without debt', text: `${be} ÷ (1 + ${bare(k)} × ${d} ÷ ${e}) = ${bare(bu)}` },
        { title: 'Rate', text: `${f}% + ${bare(bu)} × ${p}% = ${rate(answer)}` },
      ],
      explanation: 'The rate follows the trade of the plant and the way it is paid for. The beta of the firm that builds it plays no part.',
      answer,
      errors: keyed(rng, [
        err(f + be * p, 'Used the equity beta of the listed firm.', 'It holds the risk of that firm’s debt.'),
        err(f + ((be * e) / 100) * p, 'Left out the tax.', 'Debt counts with 1 − tax rate, so less has to be taken out.'),
        err(f + (be / (1 + (k * d) / 100)) * p, `Read ${d}% as debt ÷ equity.`, `It is debt ÷ whole value. Debt ÷ equity is ${d} ÷ ${e}.`),
        err(bu * (f + p), 'Multiplied the whole market return by beta.', 'Beta goes with the premium only.'),
        err(bu * p, 'Left out the risk-free rate.', 'The premium comes on top of it.'),
      ]),
    };
  },
  check: (q) => {
    const [be, w] = [grab(q, /equity beta of ([\d.]+), and/), grab(q, /makes up (\d+)%/) / 100];
    return grab(q, /risk-free rate is (\d+)%/) + ((be * (1 - w)) / (1 - w * taxOf(q))) * grab(q, /premium is (\d+) points/);
  },
});

const wrongBeta = figureTemplate({
  id: 'V34.points-lost-by-the-wrong-beta',
  conceptId: 'c7',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const t = rng.pick([20, 25, 30]);
    const k = 1 - t / 100;
    const p = rng.pick([6, 7, 8]);
    const bf = rng.pick([0.5, 0.6, 0.7, 0.8, 1.3, 1.4, 1.5]);
    const be = rng.pick([1.2, 1.3, 1.4, 1.5, 1.6]);
    const bu = assetBeta(be, { debt: d, equity: e, tax: t / 100 });
    const answer = tidy(Math.abs(bu - bf) * p);
    if (answer < 1 || Math.abs(be - bf) < 0.12) return null;
    const low = bf < bu;
    return {
      text: `${pickListed(rng)} has no debt and a beta of ${bf}. It judges every plan at the rate of its own shares. Now it looks at a plan in another trade, to be paid for without debt. A listed firm of that trade has an equity beta of ${be}, debt of ${cr(d)} and equity of ${cr(e)}. The tax rate is ${t}%, and the market premium is ${p} points. By how much is the rate of the firm too ${low ? 'low' : 'high'} for this plan?`,
      conventions: [LASTING, 'Keep at least four decimals on the way.'],
      hints: ['Which beta does the other trade have without debt?', 'The risk-free rate is in both rates and drops out.'],
      working: [
        { title: 'Beta of the other trade without debt', text: `${be} ÷ (1 + ${bare(k)} × ${d} ÷ ${e}) = ${bare(bu)}` },
        { title: 'Gap', text: `(${low ? `${bare(bu)} − ${bf}` : `${bf} − ${bare(bu)}`}) × ${p} = ${points(answer)}` },
      ],
      explanation: low ? 'With the low rate, the firm would accept plans that do not pay for their risk.' : 'With the high rate, the firm would turn down plans that pay for their risk.',
      answer,
      errors: keyed(rng, [
        err(Math.abs(be - bf) * p, 'Left the debt in the beta of the listed firm.', 'The plan has no debt, so the debt has to be taken out.'),
        err(Math.abs((be * e) / (d + e) - bf) * p, 'Left out the tax.', 'Debt counts with 1 − tax rate.'),
        err(bu * p, 'Gave the full pay for risk of the plan.', 'The question asks for the gap to the rate of the firm.'),
        err(bf * p, 'Gave the pay for risk of the firm.', 'The question asks for the gap between the two rates.'),
      ]),
    };
  },
  check: (q) => {
    const [bf, be, d, e] = [grab(q, /no debt and a beta of ([\d.]+\d)\. /), grab(q, /equity beta of ([\d.]+), debt/), grab(q, /debt of ₹ (\d+)/), grab(q, /equity of ₹ (\d+)/)];
    return Math.abs((be * e) / (e + d * (1 - taxOf(q))) - bf) * grab(q, /premium is (\d+) points/);
  },
});

const averageRate = figureTemplate({
  id: 'V34.average-rate-of-a-project-from-a-peer',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const w = rng.pick([20, 25, 40, 50]);
    const t = rng.pick([20, 25, 30]);
    const k = 1 - t / 100;
    const [f, p] = [rng.pick([5, 6]), rng.pick([6, 7, 8])];
    const kd = f + rng.pick([2, 3]);
    const be = rng.pick([1.2, 1.3, 1.4, 1.5, 1.6, 1.8]);
    const bu = assetBeta(be, { debt: d, equity: e, tax: t / 100 });
    const own = equityBeta(bu, { debt: w, equity: 100 - w, tax: t / 100 });
    const mix = (ke: number, i: number) => (ke * (100 - w) + i * w) / 100;
    const ke = f + own * p;
    const answer = tidy(mix(ke, kd * k));
    if (ke < kd + 1) return null;
    return {
      text: `${pickListed(rng)} plans a project in a trade that is new to it and will pay ${w}% of its value with debt at ${kd}% a year before tax. A listed firm of that trade has an equity beta of ${be}, debt of ${cr(d)} and equity of ${cr(e)}. The tax rate is ${t}%. The risk-free rate is ${f}%, and the market premium is ${p} points. Which average rate after tax fits the project?`,
      conventions: ['Debt is lasting and interest saves tax. Take the beta of all debt as 0, although lenders ask for a little more than the risk-free rate.', 'Keep at least four decimals on the way.'],
      hints: ['Peer’s equity beta → asset beta → equity beta of the project.', 'Then weigh both rates by the mix of the project.'],
      working: [
        { title: 'Asset beta', text: `${be} ÷ (1 + ${bare(k)} × ${d} ÷ ${e}) = ${bare(bu)}` },
        { title: 'Equity beta of the project', text: `${bare(bu)} × (1 + ${bare(k)} × ${w} ÷ ${100 - w}) = ${bare(own)}` },
        { title: 'Rate for equity', text: `${f}% + ${bare(own)} × ${p}% = ${rate(ke, 4)}` },
        { title: 'Average', text: `${bare((100 - w) / 100)} × ${rate(ke, 4)} + ${w / 100} × ${kd}% × ${bare(k)} = ${rate(answer)}` },
      ],
      explanation: 'Trade and mix of the project set the rate. The average rate of the firm itself would be right only for more of the same.',
      answer,
      errors: keyed(rng, [
        err(mix(ke, kd), 'Took the rate for debt before tax.', 'Interest saves tax, so the rate counts after tax.'),
        err(mix(f + bu * p, kd * k), 'Did not put the debt of the project into beta.', 'Its shareholders bear more risk than the business alone.'),
        err(mix(f + be * p, kd * k), 'Used the equity beta of the listed firm as it stands.', 'It belongs to the mix of that firm.'),
        err(ke, 'Gave the rate for equity.', 'Part of the money comes from lenders, at a lower rate.'),
        err((ke * w + kd * k * (100 - w)) / 100, 'Exchanged the weights.', `Debt pays for ${w}% of the project.`),
      ].filter((x) => w !== 50 || x.mistake !== 'Exchanged the weights.')),
    };
  },
  check: (q) => {
    const [w, kd] = percents(q) as [number, number];
    const [be, d, e] = [grab(q, /equity beta of ([\d.]+), debt/), grab(q, /debt of ₹ (\d+)/), grab(q, /equity of ₹ (\d+)/)];
    const [k, x] = [1 - taxOf(q), w / 100];
    const u = (be * e) / (e + k * d);
    // Weighted straight away: equity × its beta = asset beta × (equity + debt after tax).
    return (1 - x) * grab(q, /risk-free rate is (\d+)%/) + u * (1 - x + k * x) * grab(q, /premium is (\d+) points/) + x * kd * k;
  },
});

// ---------------------------------------------------------------- c6: cash and divisions

const idle = figureTemplate({
  id: 'V34.beta-of-the-business-behind-idle-cash',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const v = rng.pick([100, 200, 240, 300, 400, 500]);
    const c = tidy(v * rng.pick([0.1, 0.2, 0.25, 0.3, 0.4]));
    const bf = rng.pick([0.6, 0.66, 0.7, 0.72, 0.75, 0.8, 0.84, 0.9]);
    const answer = betaOfTheRest({ value: v, beta: bf }, [{ value: c, beta: 0 }]);
    return {
      text: `${pickListed(rng)} has no debt. Its shares are worth ${cr(v)} and have a beta of ${bf}. Of this value, ${cr(c)} is idle cash, held in treasury bills. What is the beta of its business?`,
      conventions: ['The beta of the cash is 0.'],
      hints: ['The share is a mix of the business and of cash.', 'Cash makes the mix calmer than the business.'],
      working: [
        { title: 'Value of the business', text: `${v} − ${c} = ${v - c}` },
        { title: 'Beta of the business', text: `${bf} × ${v} ÷ ${v - c} = ${bare(answer)}` },
      ],
      explanation: 'A plan in the same trade bears the risk of the business. The beta of the share would make its rate too low.',
      answer,
      errors: keyed(rng, [
        err(bf + c / (v - c), 'Added cash ÷ business to the beta.', 'The beta of the share is divided by the part of the business.'),
        err((bf * (v - c)) / v, 'Multiplied by the part of the business.', 'This makes beta lower. But the business is riskier than the mix with cash.'),
        err((bf * v) / c, 'Divided by the part of the cash.', 'All the market risk comes from the business.'),
        err(bf * (1 + c / v), 'Raised beta by the part of the cash.', 'Divide by the part of the business instead.'),
        err((bf * v * v) / (v - c) ** 2, 'Took the cash out twice.', 'One division is enough.'),
      ]),
    };
  },
  check: (q) => {
    const [v, bf, c] = [grab(q, /worth ₹ (\d+)/), grab(q, /have a beta of ([\d.]+\d)\. /), grab(q, /this value, ₹ (\d+)/)];
    return bf / (1 - c / v);
  },
});

const PAIRS = [['tea estates', 'hotels'], ['cement', 'software'], ['textiles', 'chemicals'], ['shipping', 'fertilisers'], ['paper', 'film studios']] as const;

const other = figureTemplate({
  id: 'V34.beta-of-the-other-division',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const [a, b] = rng.pick(PAIRS);
    const [d, e] = rng.pick(MIXES);
    const t = rng.pick([20, 25, 30]);
    const k = 1 - t / 100;
    const be = rng.pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6]);
    const w = rng.pick([0.3, 0.4, 0.5, 0.6]);
    const ba = rng.pick([0.4, 0.5, 0.6, 0.7, 1.1, 1.2]);
    const bu = assetBeta(be, { debt: d, equity: e, tax: t / 100 });
    const answer = betaOfTheRest({ value: 1, beta: bu }, [{ value: w, beta: ba }]);
    if (answer < 0.35 || answer > 2.2 || Math.abs(answer - bu) < 0.08) return null;
    const rest = (x: number) => (x - w * ba) / (1 - w);
    return {
      text: `A group works in ${a} and in ${b}. Its equity of ${cr(e)} has a beta of ${be}, and it owes ${cr(d)}. The tax rate is ${t}%. The division for ${a} makes up ${rate(w * 100)} of the value of the business, and debt-free firms of that trade have a beta of ${ba}. What asset beta does the division for ${b} have?`,
      conventions: [LASTING, 'Keep at least four decimals on the way.'],
      hints: ['First find the asset beta of the whole group.', 'It is the average of the two divisions, weighted by value.'],
      working: [
        { title: 'Asset beta of the group', text: `${be} ÷ (1 + ${bare(k)} × ${d} ÷ ${e}) = ${bare(bu)}` },
        { title: 'Average of the divisions', text: `${bare(bu)} = ${w} × ${ba} + ${bare(1 - w)} × beta of ${b}` },
        { title: `Beta of ${b}`, text: `(${bare(bu)} − ${bare(w * ba)}) ÷ ${bare(1 - w)} = ${bare(answer)}` },
      ],
      explanation: `The equity beta of ${be} fits neither division. Each one needs a rate from its own asset beta.`,
      answer,
      errors: keyed(rng, [
        err(rest(be), 'Used the equity beta of the group.', 'The debt has to be taken out before the group is split.'),
        err(rest((be * e) / (d + e)), 'Left out the tax.', 'Debt counts with 1 − tax rate.'),
        err(bu, 'Gave the asset beta of the whole group.', 'It is an average. The two divisions differ.'),
        err(bu - w * ba, 'Forgot to divide by the part of the division.', `The division is ${rate((1 - w) * 100)} of the business and not all of it.`),
        err(2 * bu - ba, 'Took the two divisions to be of equal value.', 'The average is weighted by value.'),
      ].filter((x) => (w !== 0.5 || x.mistake !== 'Took the two divisions to be of equal value.') && (x.value === undefined || Number(x.value) > 0.05))),
    };
  },
  check: (q) => {
    const [e, be, d] = [grab(q, /equity of ₹ (\d+)/), grab(q, /has a beta of ([\d.]+), and it/), grab(q, /owes ₹ (\d+)/)];
    const [w, ba] = [grab(q, /makes up (\d+)%/) / 100, grab(q, /trade have a beta of ([\d.]+\d)\. /)];
    return ((be * e) / (e + d * (1 - taxOf(q))) - w * ba) / (1 - w);
  },
});

const sold = figureTemplate({
  id: 'V34.equity-beta-after-a-sale-of-a-division',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const [a, b] = rng.pick(PAIRS);
    const e = rng.pick([100, 120, 150, 200]);
    const [va, vb] = [rng.pick([40, 50, 60, 80]), rng.pick([80, 100, 120, 150, 200])];
    const d = va + vb - e;
    const [ba, bb] = [rng.pick([0.4, 0.5, 0.6, 0.7, 1.2, 1.4, 1.5]), rng.pick([0.8, 0.9, 1, 1.1, 1.3])];
    if (d < va + 10 || !hundredths(vb / e)) return null;
    const bu = blendedBeta([{ value: va, beta: ba }, { value: vb, beta: bb }]);
    const left = d - va;
    const answer = equityBeta(bb, { debt: left, equity: e });
    return {
      text: `A group owns two divisions without tax: ${a}, worth ${cr(va)} with an asset beta of ${ba}, and ${b}, worth ${cr(vb)} with an asset beta of ${bb}. It owes ${cr(d)}. Now it sells the division for ${a} at its value and repays debt with all of the money. What is the beta of its shares afterwards?`,
      conventions: [SAFE, MARKET],
      hints: ['Which business is left, and how much debt?', 'The value of the shares does not change by a sale at a fair price.'],
      working: [
        { title: 'Equity, before and after', text: `${va} + ${vb} − ${d} = ${e}` },
        { title: 'Debt afterwards', text: `${d} − ${va} = ${left}` },
        { title: 'New equity beta', text: `${bb} × (1 + ${left} ÷ ${e}) = ${bare(answer)}` },
      ],
      explanation: `Before the sale it was ${bare(bu)} × (1 + ${d} ÷ ${e}) = ${bare(equityBeta(bu, { debt: d, equity: e }), 2)}. Two things change at once: the business that is left, and the debt.`,
      answer,
      errors: keyed(rng, [
        err(bb * (1 + d / e), 'Left the debt as it was.', `The money from the sale repays ${cr(va)}.`),
        err(bb, 'Gave the asset beta of the division that is left.', `The group still owes ${cr(left)}.`),
        err(bu * (1 + left / e), 'Kept the asset beta of the old group.', `The division for ${a} is gone.`),
        err(bb * (1 + left / (e + va)), 'Added the money from the sale to the equity.', 'It replaces a division of the same value, so equity stays.'),
        err((bb * vb) / (vb + left), 'Took the whole business for the equity.', 'Equity is the business less the debt.'),
      ]),
    };
  },
  check: (q) => {
    const [va, vb] = [...q.prompt.text.matchAll(/worth ₹ (\d+) crore/g)].map((m) => Number(m[1])) as [number, number];
    // The debt has no risk, so the shares carry all the risk of the division that is left.
    return (grab(q, /and [a-z ]+, worth ₹ \d+ crore with an asset beta of ([\d.]+\d|\d)\. /) * vb) / (va + vb - grab(q, /owes ₹ (\d+)/));
  },
});

export const rateTemplates: Template[] = [allEquity, wrongBeta, averageRate, idle, other, sold].map((t) => twoMarks(t));

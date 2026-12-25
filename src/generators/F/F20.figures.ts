/**
 * F20 figure templates: NPV, profitability index, IRR by annuity factor and by interpolation, discounted payback,
 * and the modified measures. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, interpolatedRate, modifiedInternalRate, payback, pvFactor, pvFactors, terminalValue } from '@/engine/finance/investment';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  FACTORS_GIVEN, INDEX, PERCENT, RUPEES, YEARS_2, YEAR_END, amounts, computedTextTemplate, discounted, dot, err, factorText, figureTemplate,
  grab, npvVerdict, percents, pickCompany, rupees, signedErrors, signedRupees, sum, twoMarks, yearColumn, yearsTable,
} from './finance.shared';

const RATES = [8, 10, 12, 14, 15, 16, 18, 20] as const;
const at = (xs: readonly number[], i: number) => xs[i] as number;
/** The nearest ₹ 1,000. */
const thousand = (x: number) => Math.round(x / 1000) * 1000;
const list = (xs: readonly number[]) => xs.map(rupees).join(' + ');
const unevenFlows = (rng: Rng, years: number, low: number, high: number) => Array.from({ length: years }, () => rng.step(low, high, 1000));

// ---------------------------------------------------------------- c2: net present value

const npvUneven = figureTemplate({
  id: 'F20.npv-of-uneven-flows',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([3, 4]);
    const rate = rng.pick(RATES);
    const flows = unevenFlows(rng, years, 30_000, 95_000);
    if (new Set(flows).size < years) return null;
    const f = pvFactors(rate, years, 3);
    const pv = dot(flows, f);
    const outlay = thousand(pv * rng.pick([0.78, 0.82, 0.86, 0.9]));
    const answer = pv - outlay;
    if (sum(flows) - outlay > 9 * answer) return null;
    return {
      text: `${pickCompany(rng)} can buy a machine for ${rupees(outlay)}. The table gives the cash it would bring in, after tax. The company wants ${rate}% a year on its money. What is the net present value?`,
      tables: [yearsTable([['Cash inflow', flows], [`Factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: [YEAR_END, FACTORS_GIVEN],
      hints: ['Multiply each inflow by the factor of its own year.', 'Then take off the outlay.'],
      working: [
        ...flows.map((x, i) => ({ title: `Year ${i + 1}`, text: discounted(x, at(f, i)) })),
        { title: 'Net present value', text: `${rupees(pv)} − ${rupees(outlay)} = ${rupees(answer)}` },
      ],
      explanation: `The inflows are worth ${rupees(pv)} today, ${rupees(answer)} more than they cost.`,
      answer,
      errors: [
        err(sum(flows) - outlay, 'Did not discount the inflows.', `Money that comes later is worth less today at ${rate}% a year.`, true),
        err(flows.reduce((s, x, i) => s + x * (i === 0 ? 1 : at(f, i - 1)), 0) - outlay, 'Used each factor one year early.', 'The first inflow comes at the end of year 1, so it takes the factor of year 1.'),
        err((sum(flows) / years) * sum(f) - outlay, 'Averaged the inflows before discounting.', 'The inflows differ, so each one needs the factor of its own year.'),
        err(sum(flows) * at(f, 0) - outlay, 'Used the factor of year 1 for every year.', 'The factor falls with each year of waiting.'),
        err(flows.reduce((s, x, i) => s + x * pvFactor(rate, i + 2, 3), 0) - outlay, 'Counted the outlay as year 1 and the first inflow as year 2.', 'The outlay is paid now, which is year 0. The first inflow is one year away.'),
        err(sum(flows) * at(f, years - 1) - outlay, 'Used the factor of the last year for every year.', 'The earlier inflows have waited for a shorter time.'),
        err(pv, 'Stopped at the present value of the inflows.', 'Net present value is what is left after the outlay.'),
      ],
    };
  },
  check: (q) => dot(yearColumn(q, 'Cash inflow'), yearColumn(q, 'Factor')) - (amounts(q)[0] as number),
});

const npvLevel = computedTextTemplate({
  id: 'F20.npv-of-level-flows-and-end-value',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const years = rng.int(4, 7);
    const rate = rng.pick(RATES);
    const yearly = rng.step(40_000, 120_000, 5000);
    const end = rng.step(40_000, 100_000, 10_000);
    const [a, f] = [annuityFactor(rate, years, 3), pvFactor(rate, years, 3)];
    const pv = yearly * a + end * f;
    const outlay = thousand(pv + rng.pick([-1, 1]) * rng.step(6000, 24_000, 1000));
    const answer = Math.round(pv - outlay);
    const errors = signedErrors(rng, answer, [
      err(Math.round(yearly * a + end - outlay), 'Did not discount the end value.', `The ${rupees(end)} comes only at the end of year ${years}.`, true),
      err(Math.round(yearly * a - outlay), 'Left out the end value.', 'It is cash that the project brings in, so it counts.'),
      err(Math.round((yearly + end) * a - outlay), 'Used the annuity factor for the end value.', 'That factor is for a sum that comes every year. The end value comes once.'),
      err(Math.round((yearly * years + end) * f - outlay), 'Used the factor of the last year for all the cash.', 'Most of the cash comes earlier than that and is worth more.'),
      err(Math.round((yearly * years + end - outlay) * f), 'Discounted the whole surplus as if it came in the last year.', 'The outlay is paid now, and the inflows come year by year.'),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(outlay)} now. It brings in ${rupees(yearly)} a year for ${years} years, and ${rupees(end)} more from the sale of its equipment at the end of year ${years}. The required return is ${rate}%. At ${rate}%, the annuity factor for ${years} years is ${factorText(a)}, and the factor for year ${years} alone is ${factorText(f)}. What should the company do?`,
      conventions: [YEAR_END, 'All flows are after tax. Work to the nearest rupee.'],
      hints: ['The yearly sum takes the annuity factor. The end value takes the single factor.'],
      working: [
        { title: 'Yearly cash', text: `${rupees(yearly)} × ${factorText(a)} = ${rupees(yearly * a)}` },
        { title: 'End value', text: discounted(end, f) },
        { title: 'Net present value', text: `${rupees(pv)} − ${rupees(outlay)} = ${signedRupees(answer)}` },
      ],
      explanation: `All the inflows are worth ${rupees(pv)} today. That is ${answer > 0 ? 'more' : 'less'} than the outlay, so NPV is ${signedRupees(answer)}.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check: (q) => {
    const [outlay, yearly, end] = amounts(q) as [number, number, number];
    return npvVerdict(Math.round(yearly * grab(q, /years is (\d\.\d+)/) + end * grab(q, /alone is (\d\.\d+)/) - outlay));
  },
});

const yearlyNeeded = figureTemplate({
  id: 'F20.yearly-cash-that-just-pays',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.int(4, 7);
    const rate = rng.pick(RATES);
    const [a, f] = [annuityFactor(rate, years, 3), pvFactor(rate, years, 3)];
    const outlay = rng.step(250_000, 900_000, 10_000);
    const end = 10_000 * Math.round((outlay * rng.pick([0.1, 0.15, 0.2])) / 10_000);
    const answer = Math.round((outlay - end * f) / a);
    return {
      text: `${pickCompany(rng)} wants at least ${rate}% a year on a machine that costs ${rupees(outlay)}. The machine lasts ${years} years and can then be sold for ${rupees(end)}. At ${rate}%, the annuity factor for ${years} years is ${factorText(a)}, and the factor for year ${years} alone is ${factorText(f)}. What is the least cash, the same each year, that the machine must bring in?`,
      conventions: [YEAR_END, 'Ignore tax. Work to the nearest rupee.'],
      hints: ['At the least figure, NPV is nil.', 'How much of the outlay does the sale at the end pay for, in today’s money?'],
      working: [
        { title: 'Present value of the sale', text: discounted(end, f) },
        { title: 'Left for the yearly cash to cover', text: `${rupees(outlay)} − ${rupees(end * f)} = ${rupees(outlay - end * f)}` },
        { title: 'Each year', text: `${rupees(outlay - end * f)} ÷ ${factorText(a)} = ${rupees(answer)}` },
      ],
      explanation: `With ${rupees(answer)} a year, the inflows are worth just what the machine costs. Anything more gives a positive NPV.`,
      answer,
      errors: [
        err((outlay - end) / a, 'Took off the sale price without discounting it.', `It comes ${years} years from now, so it covers only ${rupees(end * f)} of the outlay.`, true),
        err(outlay / a, 'Left out the sale at the end.', 'It pays back a part of the outlay.'),
        err((outlay + end * f) / a, 'Added the sale to the outlay.', 'The sale brings cash in, so less is needed each year.'),
        err((outlay - end) / years, 'Spread the net cost over the years without interest.', `That would give the company no return at all, and it wants ${rate}%.`),
        err((outlay - end * a) / a, 'Used the annuity factor for the sale.', 'The sale brings cash once, and not every year.'),
      ],
    };
  },
  check: (q) => {
    const [outlay, end] = amounts(q) as [number, number];
    return (outlay - end * grab(q, /alone is (\d\.\d+)/)) / grab(q, /years is (\d\.\d+)/);
  },
});

// ---------------------------------------------------------------- c1: the rate

const changingRates = figureTemplate({
  id: 'F20.npv-when-the-rate-changes',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rates = rng.shuffle([8, 10, 12, 15, 20]).slice(0, 3) as [number, number, number];
    const flows = unevenFlows(rng, 3, 60_000, 160_000);
    const g = rates.map((r) => 1 + r / 100) as [number, number, number];
    const grown = [g[0], g[0] * g[1], g[0] * g[1] * g[2]];
    const pvs = flows.map((x, i) => x / at(grown, i));
    const outlay = thousand(sum(pvs) * rng.pick([0.8, 0.85, 0.9]));
    const answer = Math.round(sum(pvs) - outlay);
    const flat = (r: number) => flows.reduce((s, x, i) => s + x / (1 + r / 100) ** (i + 1), 0) - outlay;
    if (new Set(flows).size < 3) return null;
    return {
      text: `${pickCompany(rng)} expects its cost of capital to change. It will be ${rates[0]}% in the first year, ${rates[1]}% in the second and ${rates[2]}% in the third. A project costs ${rupees(outlay)} now and brings in the cash shown. What is its net present value?`,
      tables: [yearsTable([['Cash inflow', flows]])],
      conventions: [YEAR_END, 'Do not round until the end. Give the answer to the nearest rupee.'],
      hints: ['Money that comes in year 2 waits through year 1 and year 2, each at its own rate.'],
      working: [
        { title: 'Year 1', text: `${rupees(at(flows, 0))} ÷ ${g[0]} = ${rupees(at(pvs, 0))}` },
        { title: 'Year 2', text: `${rupees(at(flows, 1))} ÷ (${g[0]} × ${g[1]}) = ${rupees(at(pvs, 1))}` },
        { title: 'Year 3', text: `${rupees(at(flows, 2))} ÷ (${g[0]} × ${g[1]} × ${g[2]}) = ${rupees(at(pvs, 2))}` },
        { title: 'Net present value', text: `${rupees(sum(pvs))} − ${rupees(outlay)} = ${rupees(answer)}` },
      ],
      explanation: `Each inflow is brought back year by year, at the rate of each year it passes through. NPV is ${rupees(answer)}.`,
      answer,
      errors: [
        err(flows.reduce((s, x, i) => s + x / (at(g, i) as number) ** (i + 1), 0) - outlay, 'Used the rate of the year in which the cash comes for all the years of waiting.', 'The money passes through the earlier years too, and each has its own rate.', true),
        err(flat(rates[0]), 'Used the rate of the first year throughout.', 'The rate changes in years 2 and 3.'),
        err(flat(rates[2]), 'Used the rate of the last year throughout.', 'That rate applies only in year 3.'),
        err(flows.reduce((s, x, i) => s + x / at(g, i), 0) - outlay, 'Discounted each inflow for one year only.', 'The inflow of year 3 waits for three years.'),
        err(sum(flows) - outlay, 'Did not discount at all.', 'Money that comes later is worth less today.'),
      ],
    };
  },
  check: (q) => {
    const [r1, r2, r3] = percents(q).map((r) => 1 + r / 100) as [number, number, number];
    const [a, b, c] = yearColumn(q, 'Cash inflow') as [number, number, number];
    return (a + (b + c / r3) / r2) / r1 - (amounts(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c3: profitability index

const indexFromNpv = figureTemplate({
  id: 'F20.index-from-npv',
  conceptId: 'c3',
  difficulty: 'easy',
  format: INDEX,
  build(rng) {
    const outlay = rng.step(200_000, 900_000, 50_000);
    const pct = rng.int(13, 45);
    const npv = (outlay * pct) / 100;
    const answer = 1 + pct / 100;
    return {
      text: `A project of ${pickCompany(rng)} needs ${rupees(outlay)} now. Its net present value, at the company’s cost of capital, is ${rupees(npv)}. What is its profitability index?`,
      conventions: ['The index is the present value of the inflows divided by the outlay.'],
      hints: ['First find the present value of the inflows.'],
      working: [
        { title: 'Present value of the inflows', text: `${rupees(outlay)} + ${rupees(npv)} = ${rupees(outlay + npv)}` },
        { title: 'Index', text: `${rupees(outlay + npv)} ÷ ${rupees(outlay)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `Each rupee put in brings back ₹ ${toDecimals(answer, 2)} in today’s money. The index is above 1, as it must be when NPV is positive.`,
      answer,
      errors: [
        err(pct / 100, 'Divided NPV by the outlay.', 'NPV is what is left after the outlay. The index uses the whole present value of the inflows.', true),
        err(outlay / (outlay + npv), 'Turned the ratio upside down.', 'The outlay goes below the line.'),
        err(1 - pct / 100, 'Took the NPV off the outlay.', 'A positive NPV means that the inflows are worth more than the outlay.'),
        err((outlay + npv) / npv, 'Divided the present value of the inflows by NPV.', 'The index is worked out on each rupee of outlay.'),
        err(outlay / npv, 'Divided the outlay by NPV.', 'The index is the present value of the inflows on each rupee of outlay.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] as number) + (amounts(q)[1] as number)) / (amounts(q)[0] as number),
});

const outlayFromIndex = figureTemplate({
  id: 'F20.outlay-from-index-and-npv',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([12, 14, 15, 16, 18, 20, 24, 25, 30, 32, 35, 40]);
    const answer = rng.step(200_000, 950_000, 25_000);
    const npv = (answer * pct) / 100;
    const index = 1 + pct / 100;
    return {
      text: `The board of ${pickCompany(rng)} is told that a project has a profitability index of ${toDecimals(index, 2)} and a net present value of ${rupees(npv)}. The paper leaves out the cost of the project. What is the outlay, all of it paid now?`,
      conventions: ['The index is the present value of the inflows divided by the outlay.'],
      hints: ['An index of 1.20 means an NPV of 20 paise on each rupee of outlay.'],
      working: [
        { title: 'NPV on each rupee of outlay', text: `${toDecimals(index, 2)} − 1 = ${toDecimals(pct / 100, 2)}` },
        { title: 'Outlay', text: `${rupees(npv)} ÷ ${toDecimals(pct / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `The inflows are worth ${rupees(answer + npv)} and the outlay is ${rupees(answer)}. The gap is the NPV, and the ratio is ${toDecimals(index, 2)}.`,
      answer,
      errors: [
        err(answer + npv, 'Gave the present value of the inflows.', 'The outlay is that figure less the NPV.', true),
        err(npv / index, 'Divided the NPV by the index.', 'The index covers all the inflows. The NPV is only the part of it above 1.'),
        err(npv * index, 'Multiplied the NPV by the index.', 'The NPV is a small part of the inflows, so the outlay must be larger.'),
        err(answer + 2 * npv, 'Found the present value of the inflows and added the NPV to it.', 'The NPV is a part of the inflows, and it has to come off to leave the outlay.'),
        err(answer - npv, 'Took the NPV off once more.', 'The NPV has been taken off already in finding the outlay.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) / (grab(q, /index of (\d\.\d+)/) - 1),
});

const indexLater = figureTemplate({
  id: 'F20.index-with-a-later-outlay',
  conceptId: 'c3',
  difficulty: 'complex',
  format: INDEX,
  build(rng) {
    const rate = rng.pick([10, 12, 14, 15, 16, 18, 20]);
    const f = pvFactors(rate, 4, 3);
    const flows = unevenFlows(rng, 3, 120_000, 260_000);
    const pvIn = flows.reduce((s, x, i) => s + x * at(f, i + 1), 0);
    const outs = pvIn / (1 + rng.int(6, 40) / 100);
    const later = rng.step(80_000, 160_000, 10_000);
    const now = 10_000 * Math.round((outs - later * at(f, 0)) / 10_000);
    if (now < 80_000 || now === later || new Set(flows).size < 3) return null;
    const pvOut = now + later * at(f, 0);
    const answer = pvIn / pvOut;
    if (answer < 1.05) return null;
    return {
      text: `${pickCompany(rng)} will build a plant in two stages. It pays ${rupees(now)} now and ${rupees(later)} at the end of year 1. No cash comes in during year 1. The inflows of the later years are in the table. What is the profitability index of the plant?`,
      tables: [yearsTable([['Cash inflow', ['Nil', ...flows.map(rupees)]], [`Factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: ['The index is the present value of all inflows divided by the present value of all outlays.', 'The inflows come at the end of each year.'],
      hints: ['The second payment also has to be brought back to today.'],
      working: [
        { title: 'Present value of the inflows', text: `${flows.map((x, i) => discounted(x, at(f, i + 1))).join('; ')}. Total ${rupees(pvIn)}` },
        { title: 'Present value of the outlays', text: `${rupees(now)} + ${rupees(later)} × ${factorText(at(f, 0))} = ${rupees(pvOut)}` },
        { title: 'Index', text: `${rupees(pvIn)} ÷ ${rupees(pvOut)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `Both sides are in today’s money: ${rupees(pvIn)} against ${rupees(pvOut)}. The index is ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(pvIn / (now + later), 'Did not discount the second payment.', `It is made a year from now, so it costs only ${rupees(later * at(f, 0))} in today’s money.`, true),
        err((pvIn - later * at(f, 0)) / now, 'Took the second payment off the inflows.', 'It is a part of the outlay, so it belongs below the line.'),
        err(pvIn / now, 'Left out the second payment.', 'The plant cannot earn anything without it.'),
        err(sum(flows) / (now + later), 'Did not discount anything.', 'Both sides must be in today’s money.'),
        err(pvIn / pvOut - 1, 'Gave the NPV on each rupee.', 'The index has the whole present value of the inflows above the line.'),
      ],
    };
  },
  check: (q) => {
    const f = yearColumn(q, 'Factor');
    const [now, later] = amounts(q) as [number, number];
    return dot(yearColumn(q, 'Cash inflow').slice(1), f.slice(1)) / (now + later * at(f, 0));
  },
});

// ---------------------------------------------------------------- c4: finding the IRR

const irrFromFactor = computedTextTemplate({
  id: 'F20.irr-from-the-annuity-factor',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const years = rng.int(4, 9);
    const rates = rng.pick([[8, 10, 12, 14, 16], [10, 12, 14, 16, 18], [12, 14, 16, 18, 20], [10, 12, 15, 18, 20]] as const);
    const f = rates.map((r) => annuityFactor(r, years, 3));
    const i = rng.int(0, 4);
    const yearly = rng.step(20_000, 90_000, 5000);
    const outlay = yearly * at(f, i);
    const near = i === 0 ? 1 : i === 4 ? 3 : i + rng.pick([-1, 1]);
    const others = [0, 1, 2, 3, 4].filter((x) => x !== i && x !== near);
    const slip = (j: number, key?: true) => {
      const pv = yearly * at(f, j);
      return err(`${rates[j as 0]}%`, `Took the factor ${factorText(at(f, j))} for the right one.`, `At ${rates[j as 0]}%, the inflows are worth ${rupees(pv)}, which is ${pv > outlay ? 'more' : 'less'} than the outlay. So NPV is not nil there.`, key);
    };
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(outlay)} now and brings in ${rupees(yearly)} at the end of each year for ${years} years. The table gives annuity factors for ${years} years. What is the internal rate of return?`,
      tables: [{ head: ['Rate', 'Annuity factor'], rows: rates.map((r, j) => [`${r}%`, factorText(at(f, j))]) }],
      hints: ['At the internal rate of return, yearly cash × annuity factor = outlay.'],
      working: [
        { title: 'Factor needed', text: `${rupees(outlay)} ÷ ${rupees(yearly)} = ${factorText(at(f, i))}` },
        { title: 'Rate', text: `The table gives ${factorText(at(f, i))} at ${rates[i as 0]}%` },
      ],
      explanation: `At ${rates[i as 0]}%, the inflows are worth exactly the outlay, so NPV is nil.`,
      correct: `${rates[i as 0]}%`,
      errors: [slip(near, true), ...others.map((j) => slip(j))],
    };
  },
  check: (q) => {
    const [outlay, yearly] = amounts(q) as [number, number];
    return q.prompt.tables?.[0]?.rows.find((r) => Math.abs(Number(r[1]) * yearly - outlay) < 0.5)?.[0] ?? '';
  },
});

const irrBetween = figureTemplate({
  id: 'F20.irr-between-two-trial-rates',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [low, high] = rng.pick([[10, 14], [10, 15], [12, 16], [12, 15], [14, 18], [15, 20], [16, 20], [8, 12]] as const);
    const up = rng.step(1200, 24_000, 100);
    const down = rng.step(1200, 24_000, 100);
    const answer = interpolatedRate(low, up, high, -down);
    if (Math.abs(up - down) < 0.15 * (up + down)) return null;
    return {
      text: `${pickCompany(rng)} has tried two rates on a project. At ${low}%, its NPV is ${rupees(up)}. At ${high}%, its NPV is −${rupees(down)}. What is the internal rate of return, by interpolation?`,
      conventions: ['Take NPV to fall in a straight line between the two rates.'],
      hints: ['How far does NPV fall between the two rates?', 'What part of that fall brings it to nil?'],
      working: [
        { title: 'Fall in NPV', text: `${rupees(up)} + ${rupees(down)} = ${rupees(up + down)}, over ${high - low} points` },
        { title: 'Part of the way to nil', text: `${rupees(up)} ÷ ${rupees(up + down)} × ${high - low} = ${toDecimals(answer - low, 2)} points` },
        { title: 'IRR', text: `${low}% + ${toDecimals(answer - low, 2)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `NPV must lose ${rupees(up)} of the total fall of ${rupees(up + down)} to reach nil. That happens at about ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(low + (down / (up + down)) * (high - low), 'Put the NPV of the higher rate above the line.', 'Starting from the lower rate, the NPV there is what has to be used up.', true),
        err((low + high) / 2, 'Took the middle of the two rates.', 'NPV reaches nil nearer to the rate whose NPV is the smaller in size.'),
        err(high + (up / (up + down)) * (high - low), 'Added the part to the higher rate.', 'Nil lies between the two rates.'),
        err(low + (up / Math.abs(up - down)) * (high - low), 'Took one NPV from the other without its minus sign.', 'From above nil to below nil, the two sizes add up.'),
      ],
    };
  },
  check: (q) => {
    const [low, high] = percents(q) as [number, number];
    const [up, down] = amounts(q) as [number, number];
    return (low * down + high * up) / (up + down);
  },
});

const irrTwoTrials = figureTemplate({
  id: 'F20.irr-from-cash-flows',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const years = rng.int(4, 6);
    const [low, high] = rng.pick([[10, 14], [10, 15], [12, 16], [14, 18], [15, 20], [16, 20]] as const);
    const yearly = rng.step(40_000, 110_000, 5000);
    const end = rng.step(40_000, 120_000, 10_000);
    const npvAt = (r: number, e = end) => yearly * annuityFactor(r, years, 3) + e * pvFactor(r, years, 3) - outlay;
    const outlay = thousand(yearly * annuityFactor((low + high) / 2, years) + end * pvFactor((low + high) / 2, years) + rng.pick([-1, 1]) * rng.step(2000, 9000, 1000));
    const [up, down] = [npvAt(low), npvAt(high)];
    if (up < 1500 || down > -1500 || Math.abs(up + down) < 0.15 * (up - down)) return null;
    const answer = interpolatedRate(low, up, high, down);
    const [a1, f1, a2, f2] = [annuityFactor(low, years, 3), pvFactor(low, years, 3), annuityFactor(high, years, 3), pvFactor(high, years, 3)];
    return {
      text: `${pickCompany(rng)} can lay out ${rupees(outlay)} now on a project. It brings in ${rupees(yearly)} a year for ${years} years, and a further ${rupees(end)} at the end of year ${years}. Find the internal rate of return by interpolating between ${low}% and ${high}%.`,
      tables: [{ head: ['Factors', `${low}%`, `${high}%`], rows: [[`Annuity, ${years} years`, factorText(a1), factorText(a2)], [`Year ${years} alone`, factorText(f1), factorText(f2)]] }],
      conventions: ['The yearly cash comes at the end of each year.', 'Use the factors given. Take NPV to fall in a straight line between the two rates.'],
      hints: ['Find the NPV at each rate first. One will be above nil and one below.'],
      working: [
        { title: `NPV at ${low}%`, text: `${rupees(yearly)} × ${factorText(a1)} + ${rupees(end)} × ${factorText(f1)} − ${rupees(outlay)} = ${signedRupees(up)}` },
        { title: `NPV at ${high}%`, text: `${rupees(yearly)} × ${factorText(a2)} + ${rupees(end)} × ${factorText(f2)} − ${rupees(outlay)} = ${signedRupees(down)}` },
        { title: 'IRR', text: `${low}% + ${rupees(up)} ÷ (${rupees(up)} + ${rupees(-down)}) × ${high - low} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `NPV is above nil at ${low}% and below nil at ${high}%, so the IRR lies between them, at about ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(low + (-down / (up - down)) * (high - low), 'Put the NPV of the higher rate above the line.', `Starting from ${low}%, the NPV at ${low}% is what has to be used up.`, true),
        err((low + high) / 2, 'Took the middle of the two rates.', 'NPV reaches nil nearer to the rate whose NPV is the smaller in size.'),
        err(high + (up / (up - down)) * (high - low), 'Added the part to the higher rate.', 'The rate lies between the two trials.'),
        err(((yearly * years + end - outlay) / years / outlay) * 100, 'Divided the average yearly surplus by the outlay.', 'That is a rate of return without discounting.'),
        err((yearly / outlay) * 100, 'Divided the yearly cash by the outlay.', 'That leaves out the life of the project and the cash at its end.'),
      ],
    };
  },
  check: (q) => {
    const [outlay, yearly, end] = amounts(q) as [number, number, number];
    const [low, high] = percents(q) as [number, number];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (c: number) => yearly * Number(rows[0]?.[c]) + end * Number(rows[1]?.[c]) - outlay;
    return (low * -v(2) + high * v(1)) / (v(1) - v(2));
  },
});

// ---------------------------------------------------------------- c6: discounted payback

const outlayRecovered = figureTemplate({
  id: 'F20.outlay-recovered-in-present-values',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const life = 5;
    const k = rng.pick([2, 3, 4]);
    const flows = unevenFlows(rng, life, 30_000, 90_000);
    const f = pvFactors(rate, life, 3);
    const pvs = flows.map((x, i) => x * at(f, i));
    const answer = sum(pvs.slice(0, k));
    if (new Set(flows).size < life) return null;
    return {
      text: `${pickCompany(rng)} says that a project of ${life} years has a discounted payback of exactly ${k} years at ${rate}%. The table gives its inflows. How much is the outlay?`,
      tables: [yearsTable([['Cash inflow', flows], [`Factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: [YEAR_END, FACTORS_GIVEN],
      hints: [`After ${k} years, the present values received add up to the outlay.`],
      working: [
        ...flows.slice(0, k).map((x, i) => ({ title: `Year ${i + 1}`, text: discounted(x, at(f, i)) })),
        { title: 'Outlay', text: `${list(pvs.slice(0, k))} = ${rupees(answer)}` },
      ],
      explanation: `The inflows of the first ${k} years are worth ${rupees(answer)} today, and that is the sum they pay back. What comes later is the NPV.`,
      answer,
      errors: [
        err(sum(flows.slice(0, k)), 'Added the inflows without discounting.', 'That would be the outlay behind a plain payback of the same length.', true),
        err(sum(pvs), 'Added the present values of the whole life.', `Only the first ${k} years pay back the outlay.`),
        err(sum(pvs.slice(0, k + 1)), `Counted ${k + 1} years.`, `The payback is ${k} years.`),
        err(sum(pvs.slice(0, k - 1)), `Counted ${k - 1} year${k === 2 ? '' : 's'}.`, `The inflow of year ${k} is needed to finish the payback.`),
        err(sum(flows.slice(0, k)) * at(f, k - 1), `Used the factor of year ${k} for every year.`, 'The earlier inflows have waited for a shorter time.'),
      ],
    };
  },
  check: (q) => {
    const k = grab(q, /exactly (\d) years/);
    return dot(yearColumn(q, 'Cash inflow').slice(0, k), yearColumn(q, 'Factor').slice(0, k));
  },
});

const discountedYears = figureTemplate({
  id: 'F20.discounted-payback-in-years',
  conceptId: 'c6',
  difficulty: 'medium',
  format: YEARS_2,
  build(rng) {
    const rate = rng.pick(RATES);
    const flows = unevenFlows(rng, 5, 40_000, 90_000);
    const f = pvFactors(rate, 5, 3);
    const pvs = flows.map((x, i) => x * at(f, i));
    const outlay = 5000 * Math.round((sum(pvs) * rng.pick([0.55, 0.62, 0.7, 0.78, 0.86])) / 5000);
    const answer = payback(outlay, pvs);
    const plain = payback(outlay, flows);
    if (answer === null || plain === null || new Set(flows).size < 4) return null;
    const i = Math.floor(answer);
    const before = sum(pvs.slice(0, i));
    const left = outlay - before;
    if (left < 1500 || at(pvs, i) - left < 1500 || Math.abs(plain - Math.round(plain)) < 0.03) return null;
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(outlay)} now. Its inflows are in the table. The cost of capital is ${rate}%. What is the discounted payback period?`,
      tables: [yearsTable([['Cash inflow', flows], [`Factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: ['The outlay is paid now. Discount each year’s inflow with the factor of that year.', 'Take the present value of a year as spread evenly over it.'],
      hints: ['Discount the inflows, then add them up year by year until they reach the outlay.'],
      working: [
        { title: 'Present values', text: pvs.slice(0, i + 1).map((x, j) => `Year ${j + 1} ${rupees(x)}`).join(', ') },
        { title: `After ${i} ${i === 1 ? 'year' : 'years'}`, text: `${rupees(before)} recovered, ${rupees(left)} still to come` },
        { title: 'Part of the next year', text: `${rupees(left)} ÷ ${rupees(at(pvs, i))} = ${toDecimals(left / at(pvs, i), 2)}` },
      ],
      explanation: `The outlay is recovered in present values after ${toDecimals(answer, 2)} years. Without discounting it would look like ${toDecimals(plain, 2)} years.`,
      answer,
      errors: [
        err(plain, 'Used the inflows without discounting.', 'That is the plain payback period.', true),
        err(i + left / at(flows, i), 'Divided what was left by the inflow before discounting.', `The present value of year ${i + 1} is ${rupees(at(pvs, i))}.`),
        err(i + (at(pvs, i) - left) / at(pvs, i), `Used the part of year ${i + 1} that comes after the payback.`, 'The part needed is what was still missing when the year began.'),
        err(i + left / before, 'Divided what was left by the total recovered so far.', `It is recovered out of the cash of year ${i + 1}.`),
      ],
    };
  },
  check: (q) => {
    const pvs = yearColumn(q, 'Cash inflow').map((x, i) => x * at(yearColumn(q, 'Factor'), i));
    let [left, i] = [amounts(q)[0] as number, 0];
    while (left > at(pvs, i)) left -= at(pvs, i++);
    return i + left / at(pvs, i);
  },
});

// ---------------------------------------------------------------- c7: modified measures

const GROW = 'Until the end of the project, each inflow is reinvested at the rate stated.';

const modifiedValue = figureTemplate({
  id: 'F20.modified-npv',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [invest, cost] = rng.pick([[10, 14], [10, 15], [8, 12], [12, 15], [10, 12], [15, 20], [12, 10], [15, 12]] as const);
    const flows = unevenFlows(rng, 3, 50_000, 150_000);
    const g = 1 + invest / 100;
    const f = pvFactor(cost, 3, 3);
    const end = terminalValue(flows, invest);
    const outlay = thousand(end * f * rng.pick([0.72, 0.78, 0.84]));
    const answer = Math.round(end * f - outlay);
    // Half a rupee would be rounded one way in the value of today and the other way in the result.
    const half = Math.abs(((end * f) % 1) - 0.5) < 1e-6;
    if (half || new Set(flows).size < 3 || sum(flows) * f <= outlay) return null;
    const g2 = String(Number(toDecimals(g * g, 4)));
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(outlay)} now and lasts 3 years. The company can reinvest the inflows at ${invest}% a year. Its cost of capital is ${cost}%, and the factor for year 3 at that rate is ${factorText(f)}. What is the modified net present value?`,
      tables: [yearsTable([['Cash inflow', flows]])],
      conventions: ['The inflows come at the end of each year.', GROW, 'Discount the sum at the end with the factor given. Work to the nearest rupee.'],
      hints: ['Carry each inflow forward to the end of year 3, then bring the total back to today.'],
      working: [
        { title: 'Value at the end of year 3', text: `${rupees(at(flows, 0))} × ${g2} + ${rupees(at(flows, 1))} × ${g} + ${rupees(at(flows, 2))} = ${rupees(end)}` },
        { title: 'Today', text: `${rupees(end)} × ${factorText(f)} = ${rupees(end * f)}` },
        { title: 'Modified NPV', text: `${rupees(end * f)} − ${rupees(outlay)} = ${rupees(answer)}` },
      ],
      explanation: `The two rates do two jobs. The inflows grow at ${invest}%, and the final sum is discounted at ${cost}%.`,
      answer,
      errors: [
        err(sum(flows) * f - outlay, 'Did not reinvest the inflows.', `The first two inflows earn ${invest}% a year until the end of year 3.`, true),
        err(terminalValue(flows, cost) * f - outlay, 'Reinvested the inflows at the cost of capital.', `The question gives a separate rate of ${invest}% for reinvestment.`),
        err(end * g * f - outlay, 'Let each inflow grow for a year too long.', 'The inflow of year 1 comes at its end, and so grows for two years.'),
        err(((at(flows, 0) + at(flows, 1)) * g + at(flows, 2)) * f - outlay, 'Let both early inflows grow for one year only.', 'The inflow of year 1 has two years to grow before the project ends.'),
        err(end - outlay, 'Did not bring the final sum back to today.', 'It is received three years from now.'),
      ],
    };
  },
  check: (q) => {
    const g = 1 + (percents(q)[0] as number) / 100;
    const [a, b, c] = yearColumn(q, 'Cash inflow') as [number, number, number];
    return ((a * g + b) * g + c) * grab(q, /that rate is (\d\.\d+)/) - (amounts(q)[0] as number);
  },
});

const modifiedRate = figureTemplate({
  id: 'F20.modified-irr',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const invest = rng.pick([10, 10, 20, 12]);
    const years = rng.pick([2, 4]);
    const flows = years === 2 ? [rng.step(90_000, 180_000, 5000), rng.step(90_000, 180_000, 5000)] : unevenFlows(rng, 4, 50_000, 140_000);
    const end = terminalValue(flows, invest);
    const outlay = 5000 * Math.round(end / (1 + rng.int(12, 26) / 100) ** years / 5000);
    const answer = modifiedInternalRate(outlay, flows, invest);
    const root = (x: number) => (x ** (1 / years) - 1) * 100;
    if (sum(flows) <= outlay * 1.05 || new Set(flows).size < years || Math.abs(answer - invest) < 1) return null;
    const g = 1 + invest / 100;
    const grown = flows.map((x, i) => (i === years - 1 ? rupees(x) : `${rupees(x)} × ${Number(toDecimals(g ** (years - 1 - i), 6))}`)).join(' + ');
    const ratio = end / outlay;
    return {
      text: `${pickCompany(rng)} puts ${rupees(outlay)} into a project now. The table gives the inflows. They can be reinvested at ${invest}% a year until the project ends. What is the modified internal rate of return?`,
      tables: [yearsTable([['Cash inflow', flows]])],
      conventions: ['The inflows come at the end of each year.', GROW, 'Do not round until the end.'],
      hints: ['First find what all the inflows add up to at the end of the project.', years === 2 ? 'Over two years, take the square root.' : 'The fourth root is the square root taken twice.'],
      working: [
        { title: `Value at the end of year ${years}`, text: `${grown} = ${rupees(end)}` },
        { title: 'Growth of each rupee', text: `${rupees(end)} ÷ ${rupees(outlay)} = ${toDecimals(ratio, 4)}` },
        { title: 'For one year', text: `The ${years === 2 ? 'square' : 'fourth'} root of ${toDecimals(ratio, 4)} is ${toDecimals(1 + answer / 100, 4)}, a rate of ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${rupees(outlay)} would grow to ${rupees(end)} in ${years} years at ${toDecimals(answer, 2)}% a year.`,
      answer,
      errors: [
        err(root(sum(flows) / outlay), 'Did not reinvest the inflows.', `Until the project ends, each inflow earns ${invest}% a year.`, true),
        err(((ratio - 1) / years) * 100, 'Divided the total growth by the years.', 'The growth is compounded, so a root is needed.'),
        err(root(ratio * g), 'Let each inflow grow for a year too long.', 'The inflow of year 1 comes at its end, so it misses that year’s growth.'),
        err((ratio ** (1 / (years + 1)) - 1) * 100, `Took the growth over ${years + 1} years.`, `The outlay is made now and the project ends in ${years} years.`),
      ],
    };
  },
  check: (q) => {
    const g = 1 + (percents(q)[0] as number) / 100;
    const flows = yearColumn(q, 'Cash inflow');
    const ratio = flows.reduce((s, x) => s * g + x, 0) / (amounts(q)[0] as number);
    return ((flows.length === 2 ? Math.sqrt(ratio) : Math.sqrt(Math.sqrt(ratio))) - 1) * 100;
  },
});

const modifiedLater = figureTemplate({
  id: 'F20.modified-irr-with-a-later-outlay',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    // The later outlay is a round sum today at the rate at which it is financed.
    const [fund, unit] = rng.pick([[8, 27_000], [10, 11_000], [12, 28_000]] as const);
    const invest = rng.pick([10, 12, 15].filter((x) => x !== fund));
    const later = unit * rng.int(Math.ceil(50_000 / unit), Math.floor(140_000 / unit));
    const today = Math.round(later / (1 + fund / 100));
    const flows = unevenFlows(rng, 3, 90_000, 220_000);
    const g = 1 + invest / 100;
    const end = Math.round(terminalValue(flows, invest) * 100) / 100;
    const now = 5000 * Math.round((end / (1 + rng.int(9, 24) / 100) ** 4 - today) / 5000);
    const root = (x: number, y = 4) => (x ** (1 / y) - 1) * 100;
    const ratio = end / (now + today);
    const answer = root(ratio);
    if (now < 120_000 || Math.abs(end - Math.round(end)) > 1e-6 || new Set(flows).size < 3 || Math.abs(answer - invest) < 1 || Math.abs(answer - fund) < 1) return null;
    const [a, b, c] = flows as [number, number, number];
    return {
      text: `${pickCompany(rng)} pays ${rupees(now)} for a project now, and ${rupees(later)} more at the end of year 1. The table gives the inflows of the later years. The company finances its outlays at ${fund}% a year. It can reinvest the inflows at ${invest}% a year until the project ends. What is the modified internal rate of return?`,
      tables: [yearsTable([['Cash inflow', flows]], 2)],
      conventions: ['The inflows come at the end of each year.', 'The later outlay is discounted at the rate at which the company finances it.', 'Do not round until the end.'],
      hints: ['Bring both outlays to today, and carry all inflows to the end of year 4.', 'The fourth root is the square root taken twice.'],
      working: [
        { title: 'Outlays today', text: `${rupees(now)} + ${rupees(later)} ÷ ${toDecimals(1 + fund / 100, 2)} = ${rupees(now + today)}` },
        { title: 'Inflows at the end of year 4', text: `${rupees(a)} × ${Number(toDecimals(g * g, 6))} + ${rupees(b)} × ${Number(toDecimals(g, 2))} + ${rupees(c)} = ${rupees(end)}` },
        { title: 'Growth of each rupee', text: `${rupees(end)} ÷ ${rupees(now + today)} = ${toDecimals(ratio, 4)}` },
        { title: 'For one year', text: `The fourth root of ${toDecimals(ratio, 4)} is ${toDecimals(1 + answer / 100, 4)}, a rate of ${toDecimals(answer, 2)}%` },
      ],
      explanation: `Outlays worth ${rupees(now + today)} today would grow to ${rupees(end)} in 4 years at ${toDecimals(answer, 2)}% a year.`,
      answer,
      errors: [
        err(root(end / (now + later)), 'Did not discount the later outlay.', 'It is paid a year from now, so it is worth less today.', true),
        err(root(end / now), 'Left out the later outlay.', 'It is a part of what the project costs.'),
        err(root(ratio, 3), 'Took the growth over 3 years.', 'The first outlay is made now, and the project ends in 4 years.'),
        err(root(sum(flows) / (now + today)), 'Did not reinvest the inflows.', `Until the project ends, each inflow earns ${invest}% a year.`),
        err(((ratio - 1) / 4) * 100, 'Divided the total growth by the years.', 'The growth is compounded, so a root is needed.'),
      ],
    };
  },
  check: (q) => {
    const [fund, invest] = percents(q) as [number, number];
    const [now, later] = amounts(q) as [number, number];
    const end = yearColumn(q, 'Cash inflow').reduce((s, x) => s * (1 + invest / 100) + x, 0);
    return (Math.sqrt(Math.sqrt(end / (now + later / (1 + fund / 100)))) - 1) * 100;
  },
});

export const figureTemplates: Template[] = [
  npvUneven, npvLevel, yearlyNeeded, changingRates, indexFromNpv, outlayFromIndex, indexLater, irrFromFactor, irrBetween, irrTwoTrials,
  outlayRecovered, discountedYears, modifiedValue, modifiedRate, modifiedLater,
].map((t) => twoMarks(t));

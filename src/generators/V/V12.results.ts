/** V12 figure templates: what many runs say together. Mean, spread and losses (c4), the discount rate (c6), reading a result (c7). */
import { annuityFactor } from '@/engine/finance/investment';
import { chanceBelow, lossWhenItLoses, picture, reachedBy } from '@/engine/investment/projectRuns';
import { roundTo } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { computedTextTemplate, count, err, figureTemplate, grab } from '../C/costing.shared';
import { PERCENT } from '../shared/objective';
import {
  LAKHS, RULE, at, cellText, dec, draw, evenly, keyed, lakh, lakhs, likeliest, longRun, number, patiently, pickPlant, readCell, readUnsure, rowsOf, tidy, twoMarks, two, unsure, unsureTable,
} from './V12.shared';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => add(xs) / xs.length;
const list = (xs: readonly number[]) => xs.map((x, i) => (i === 0 ? cellText(x) : `${x < 0 ? '−' : '+'} ${Math.abs(x)}`)).join(' ');
const runsTable = (xs: readonly number[], head = 'NPV (₹ lakh)'): Table => table(['Run', head], xs.map((x, i) => [String(i + 1), cellText(x)]));
const readRuns = (q: Parameters<typeof rowsOf>[0], col = 1): number[] => rowsOf(q).map((r) => readCell(r[col]));
const p2 = (x: number) => `${dec(x)}%`;

/** `n` whole NPVs around a middle, with `bad` of them below nil. */
function someRuns(rng: Rng, n: number, bad: number): number[] | null {
  const xs = [...Array.from({ length: bad }, () => -rng.int(2, 24)), ...Array.from({ length: n - bad }, () => rng.int(3, 60))];
  return new Set(xs.map(Math.abs)).size < n ? null : rng.shuffle(xs);
}

// ---------------------------------------------------------------- c4

const average = figureTemplate({
  id: 'V12.average-npv-of-six-runs',
  conceptId: 'c4',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const xs = someRuns(rng, 6, rng.pick([1, 2]));
    if (xs === null) return null;
    const answer = mean(xs);
    const good = xs.filter((x) => x > 0);
    const sorted = [...xs].sort((a, b) => a - b);
    if (answer < 3) return null;
    return {
      text: `${s.firm} simulates ${s.plan}. Six runs gave the NPVs in the table. What is the average NPV?`,
      tables: [runsTable(xs)],
      hints: ['Every run counts, also those with a loss.'],
      working: [{ title: 'Sum', text: `${list(xs)} = ${cellText(add(xs))}` }, { title: 'Average', text: `${add(xs)} ÷ 6 = ${lakh(answer)}` }],
      explanation: `The average is ${lakh(answer)}. Six runs are far too few for a decision. With thousands of runs, the average comes near to the expected NPV.`,
      answer,
      errors: keyed(rng, [
        err(mean(good), 'Left out the runs with a loss.', 'A loss is a result like any other.'),
        err(add(xs.map(Math.abs)) / 6, 'Dropped the minus signs.', 'A loss lowers the average.'),
        err(add(xs) / 5, 'Divided by one run less.', 'There are six results. One less is used, if at all, for the spread.'),
        err((at(sorted, 2) + at(sorted, 3)) / 2, 'Gave the middle of the ordered results.', 'This is the median, not the average.'),
        err((at(sorted, 0) + at(sorted, 5)) / 2, 'Took the middle between worst and best run.', 'All six runs count.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check: (q) => picture(readRuns(q)).mean,
});

const spread = figureTemplate({
  id: 'V12.spread-of-five-runs',
  conceptId: 'c4',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const sample = rng.pick([true, false]);
    const mid = rng.int(4, 30);
    const d = [rng.int(-20, -4), rng.int(-12, -1), rng.int(1, 14), rng.int(-9, 9)];
    const xs = rng.shuffle([...d, -add(d)].map((x) => x + mid));
    if (new Set(xs).size < 5 || xs.some((x) => x === mid)) return null;
    const p = picture(xs, sample);
    const squares = add(xs.map((x) => (x - mid) ** 2));
    return {
      text: `${s.firm} simulates ${s.plan}. Five runs gave the NPVs in the table. What is their standard deviation, with a divisor of **${sample ? '4 (one less than the number of runs)' : '5 (the number of runs)'}**?`,
      tables: [runsTable(xs)],
      hints: ['Find the average first.', 'Square the distances, add them up, divide, take the root.'],
      working: [
        { title: 'Average', text: `${cellText(add(xs))} ÷ 5 = ${mid}` },
        { title: 'Squared distances', text: `${xs.map((x) => String((x - mid) ** 2)).join(' + ')} = ${squares}` },
        { title: 'Standard deviation', text: `√(${squares} ÷ ${sample ? 4 : 5}) = ${lakh(p.spread)}` },
      ],
      explanation: `The standard deviation is ${lakh(p.spread)}. It says how far the runs typically lie from their average. A divisor of n − 1 is often used when the runs are only a sample.`,
      answer: p.spread,
      errors: keyed(rng, [
        err(picture(xs, !sample).spread, sample ? 'Divided by 5.' : 'Divided by 4.', `The question asks for a divisor of ${sample ? 4 : 5}.`),
        err(add(xs.map((x) => Math.abs(x - mid))) / 5, 'Averaged the distances without squaring them.', 'Square first, and take the root at the end.'),
        err(Math.sqrt(mean(xs.map((x) => x * x))), 'Squared the NPVs themselves.', 'The distances from the average are squared.'),
        err((Math.max(...xs) - Math.min(...xs)) / 2, 'Took half of the range.', 'All five runs count.'),
        err(Math.max(...xs) - Math.min(...xs), 'Gave the range.', 'This is the distance between worst and best run only.'),
      ], 3),
    };
  }, 60),
  check: (q) => picture(readRuns(q), q.prompt.text.includes('**4')).spread,
});

const badRuns = figureTemplate({
  id: 'V12.average-loss-when-the-project-loses',
  conceptId: 'c4',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const xs = someRuns(rng, 8, rng.pick([2, 3]));
    if (xs === null) return null;
    const bad = xs.filter((x) => x < 0);
    const answer = lossWhenItLoses(xs);
    const all = mean(xs);
    if (all < 2) return null;
    return {
      text: `${s.firm} simulates ${s.plan}. Eight runs gave the NPVs in the table. How much does the project lose on average **in those runs in which it loses**?`,
      tables: [runsTable(xs)],
      hints: ['Which runs have an NPV below nil?', 'Average only these.'],
      working: [{ title: 'Runs with a loss', text: `${bad.map((x) => cellText(x)).join(', ')}` }, { title: 'Average loss', text: `${bad.map((x) => String(-x)).join(' + ')} = ${-add(bad)}; ÷ ${bad.length} = ${lakh(answer)}` }],
      explanation: `When the project loses, it loses ${lakh(answer)} on average. This happened in ${bad.length} of 8 runs. A board wants to know both: how often it goes wrong, and how badly.`,
      answer,
      errors: keyed(rng, [
        err(-add(bad) / 8, 'Shared out the losses over all runs.', `Only ${bad.length} runs lose money.`),
        err(all, 'Gave the average of all runs.', 'The question is about the runs with a loss.'),
        err(-Math.min(...xs), 'Gave the worst run.', 'The average of all runs with a loss is asked for.'),
        err(-add(bad), 'Added up the losses.', `Divide by the ${bad.length} runs that lose.`),
        err(-Math.max(...bad), 'Gave the smallest loss.', 'The average of all runs with a loss is asked for.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check: (q) => lossWhenItLoses(readRuns(q)),
});

const Z = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5] as const;
const tail = (z: number) => roundTo(chanceBelow(0, z, 1) / 100, 4);
const PLANS = ['Plan P', 'Plan Q'] as const;
const lessLoss = computedTextTemplate({
  id: 'V12.plan-that-loses-less-often',
  conceptId: 'c4',
  difficulty: 'complex',
  build: evenly((rng, first) => {
    const s = pickPlant(rng);
    const [zp, zq] = [rng.pick(Z), rng.pick(Z)];
    if (zp > zq !== first || zp === zq) return null;
    const sd = [rng.step(8, 60, 4), rng.step(8, 60, 4)] as const;
    const m = [zp * at(sd, 0), zq * at(sd, 1)].map(tidy);
    const best = first ? 0 : 1;
    // The better plan is not the better one in every way, or the figures would not be needed.
    const wide = rng.bool();
    if (at(m, 0) === at(m, 1) || at(sd, 0) === at(sd, 1) || (wide ? at(sd, best) < at(sd, 1 - best) : at(m, best) > at(m, 1 - best))) return null;
    const z = [zp, zq];
    const say = (i: number, c: number) => `${at(PLANS, i)}: a loss in ${p2(100 * c)} of all cases`;
    const other = 1 - best;
    const higher = at(m, other) > at(m, best);
    return {
      text: `${s.firm} has two plans for ${s.plan}. In a simulation with 10,000 runs, the NPVs of each plan spread like a normal curve. Which plan loses money less often, and how often is this?`,
      tables: [table(['', ...PLANS].map((x) => x || 'Item'), [['Average NPV (₹ lakh)', ...m.map(String)], ['Standard deviation (₹ lakh)', ...sd.map(String)]]), table(['z', 'Area to the left of −z'], Z.map((x) => [dec(x), dec(tail(x), 4)]))],
      hints: ['How many standard deviations lie between an NPV of nil and the average?'],
      working: [0, 1].map((i) => ({ title: at(PLANS, i), text: `${at(m, i)} ÷ ${at(sd, i)} = ${dec(at(z, i))} standard deviations; area ${dec(tail(at(z, i)), 4)}, or ${p2(100 * tail(at(z, i)))}` })),
      explanation: `${say(best, tail(at(z, best)))}. ${higher ? 'The other plan has the higher average, but it spreads much more.' : 'The other plan spreads less, but its average lies nearer to nil.'} Neither the average nor the spread alone shows this.`,
      correct: say(best, tail(at(z, best))),
      errors: [
        err(say(other, tail(at(z, other))), higher ? 'Went by the higher average.' : 'Went by the smaller spread.', `${at(PLANS, best)} loses only in ${p2(100 * tail(at(z, best)))} of all cases.`, true),
        err(say(other, roundTo(0.5 - tail(at(z, other)), 4)), 'Took the area between nil and the average, and the wrong plan.', 'The chance of a loss lies to the left of nil.'),
        err(say(best, roundTo(0.5 - tail(at(z, best)), 4)), 'Gave the area between nil and the average.', 'The chance of a loss lies to the left of nil.'),
      ],
    };
  }, 200),
  check(q) {
    const [m, sd] = rowsOf(q).map((r) => r.slice(1).map(Number));
    const c = [0, 1].map((i) => Number(rowsOf(q, 1).find((r) => Math.abs(Number(r[0]) - at(m ?? [], i) / at(sd ?? [], i)) < 1e-9)?.[1]));
    const best = at(c, 0) < at(c, 1) ? 0 : 1;
    return `${at(PLANS, best)}: a loss in ${p2(100 * at(c, best))} of all cases`;
  },
});

const steadier = computedTextTemplate({
  id: 'V12.steadier-plan-on-the-same-numbers',
  conceptId: 'c4',
  difficulty: 'complex',
  build: evenly((rng, first) => {
    const s = pickPlant(rng);
    const make = () => {
      const mid = rng.int(10, 60);
      const [a, b] = [rng.int(3, 28), rng.int(3, 28)];
      return rng.shuffle([mid - a, mid + a, mid - b, mid + b]);
    };
    const runs = [make(), make()] as const;
    const p = runs.map((r) => picture(r));
    const cv = p.map((x) => roundTo(x.relative, 2));
    const best = first ? 0 : 1;
    const other = 1 - best;
    if (!(at(cv, best) < at(cv, other) - 0.05) || runs.some((r) => new Set(r).size < 4 || r.some((x) => x === 0)) || at(p, 0).mean === at(p, 1).mean) return null;
    // One figure alone misleads: the better plan spreads more in rupees, or it has the lower average.
    const wide = rng.bool();
    if (wide ? at(p, best).spread <= at(p, other).spread : at(p, best).spread >= at(p, other).spread || at(p, best).mean >= at(p, other).mean) return null;
    const say = (i: number, x: number) => `${at(PLANS, i)}, with ${dec(x)}`;
    if (p.some((x) => Math.abs(x.relative * 100 - Math.floor(x.relative * 100) - 0.5) < 0.03)) return null;
    const upside = roundTo(1 / at(p, best).relative, 2);
    if (Math.abs(upside - at(cv, best)) < 0.05) return null;
    return {
      text: `${s.firm} tests two plans for ${s.plan} with the **same** random numbers. The table shows the NPVs of four runs. Which plan has the smaller risk for each rupee of its average NPV, and how large is this risk?`,
      tables: [table(['Run', ...PLANS.map((x) => `${x} (₹ lakh)`)], [0, 1, 2, 3].map((i) => [String(i + 1), cellText(at(runs[0], i)), cellText(at(runs[1], i))]))],
      conventions: ['Risk is the standard deviation, with the number of runs as divisor. Divide it by the average, and round to two decimals.'],
      hints: ['Find average and standard deviation of each plan.', 'The coefficient of variation is standard deviation ÷ average.'],
      working: [0, 1].map((i) => ({ title: at(PLANS, i), text: `Average ${at(p, i).mean}; standard deviation √(${add(at(runs, i).map((x) => (x - at(p, i).mean) ** 2))} ÷ 4) = ${dec(at(p, i).spread)}; ${dec(at(p, i).spread)} ÷ ${at(p, i).mean} = ${dec(at(cv, i))}` })),
      explanation: `${say(best, at(cv, best))}. ${wide ? 'In rupees this plan spreads more, but its average is so much higher that each rupee carries less risk.' : 'The other plan has the higher average, but it spreads so much more that each rupee carries more risk.'} The same numbers for both plans make the comparison fair: neither one had better luck.`,
      correct: say(best, at(cv, best)),
      errors: [
        err(say(other, at(cv, other)), wide ? 'Went by the smaller spread in rupees.' : 'Went by the higher average.', `For each rupee of its average, ${at(PLANS, other)} carries more risk.`, true),
        err(say(best, upside), 'Turned the fraction round.', 'The standard deviation stands on top.'),
        err(say(other, roundTo(1 / at(p, other).relative, 2)), 'Divided the average by the spread and took the lower figure.', 'Standard deviation ÷ average is the risk for each rupee.'),
      ],
    };
  }, 400),
  check(q) {
    const cv = [1, 2].map((c) => roundTo(picture(readRuns(q, c)).relative, 2));
    const best = at(cv, 0) < at(cv, 1) ? 0 : 1;
    return `${at(PLANS, best)}, with ${dec(at(cv, best))}`;
  },
});

const luck = figureTemplate({
  id: 'V12.five-runs-against-the-long-run',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const [years, ratePct] = [rng.int(4, 8), rng.pick([8, 10, 12, 15])];
    const A = annuityFactor(ratePct, years, 3);
    const u = unsure(rng, 'Yearly cash flow (₹ lakh)', rng.int(14, 60), rng.int(4, 14), 4);
    const ns = Array.from({ length: 5 }, () => number(rng));
    const xs = ns.map((n) => draw(u, n));
    const gap = tidy(mean(xs) - longRun(u));
    const outlay = rng.step(40, 200, 5);
    if (Math.abs(gap) < 0.8 || longRun(u) * A - outlay < 5) return null;
    const answer = Math.abs(gap) * A;
    return {
      text: `${s.plan.charAt(0).toUpperCase()}${s.plan.slice(1)} of ${s.firm} costs ${lakh(outlay)} and runs for ${years} years. Only the yearly cash flow is uncertain. It is drawn once for the whole life of a run. Five runs use the random numbers **${ns.map(two).join(', ')}**. How far does the average NPV of these runs lie from the expected NPV?`,
      tables: [unsureTable(u)],
      conventions: [RULE, `₹ 1 a year for ${years} years at ${ratePct}% is worth ₹ ${dec(A, 3)} today. Give the distance without a sign.`],
      hints: ['The outlay is the same in both averages.', 'Compare the average cash flow of the runs with the expected one.'],
      working: [
        { title: 'Runs', text: `${xs.map(String).join(' + ')} = ${add(xs)}; ÷ 5 = ${lakh(mean(xs))}` },
        { title: 'Expected', text: `${u.values.map((v, i) => `${v} × ${at(u.chances, i) / 100}`).join(' + ')} = ${lakh(longRun(u))}` },
        { title: 'Distance', text: `${lakh(Math.abs(gap))} a year × ${dec(A, 3)} = ${lakh(answer)}` },
      ],
      explanation: `The runs lie ${lakh(answer)} ${gap > 0 ? 'above' : 'below'} the expected NPV, by luck alone. With few runs the average can mislead. More runs bring it nearer to the expected value.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(gap), 'Gave the distance of one year.', 'The cash flow comes every year. Multiply by the annuity factor.'),
        err(Math.abs(gap) * years, 'Did not discount.', 'Multiply by the annuity factor, not by the number of years.'),
        err(Math.abs(mean(xs) - likeliest(u)) * A, 'Compared with the likeliest value.', 'The expected value weighs all values with their chances.'),
        err(Math.abs(mean(xs) - mean(u.values)) * A, 'Weighed all values alike.', 'Each value counts with its own chance.'),
        err(Math.abs(mean(xs) * A - outlay), 'Gave the average NPV of the runs.', 'The question asks how far it lies from the expected NPV.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 100),
  check(q) {
    const u = readUnsure(q, 0);
    const ns = (/\*\*([\d, ]+)\*\*/.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number);
    const A = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[1] ?? '')?.[1]);
    const outlay = lakhs(q)[0] ?? NaN;
    return Math.abs(mean(ns.map((n) => draw(u, n) * A - outlay)) - (longRun(u) * A - outlay));
  },
});

// ---------------------------------------------------------------- c6

const rightRate = figureTemplate({
  id: 'V12.average-npv-at-the-rate-that-fits',
  conceptId: 'c6',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const [free, full, years] = [rng.pick([5, 6, 7]), rng.pick([12, 14, 15, 16]), rng.int(4, 8)];
    const [a, b] = [annuityFactor(free, years, 3), annuityFactor(full, years, 3)];
    const mid = rng.int(20, 60);
    const d = [rng.int(-12, -3), rng.int(1, 9), rng.int(-6, 6)];
    const xs = rng.shuffle([...d, -add(d)].map((x) => x + mid));
    const outlay = rng.step(40, 260, 5);
    const [low, high] = [mid * b - outlay, mid * a - outlay];
    // The rate depends on what the board looks at: the spread, or one figure that must hold the risk itself.
    const spreadShows = rng.bool();
    const [answer, f] = spreadShows ? [high, a] : [low, b];
    if (new Set(xs).size < 4 || high < 6 || low < 2 || high > outlay) return null;
    return {
      text: `${s.firm} simulates ${s.plan} that costs ${lakh(outlay)} and runs for ${years} years. The table shows the yearly cash flow of four runs. ${spreadShows ? 'The board will judge the risk **from the spread of the NPVs**.' : 'The board will see **one average NPV and no spread**. It accepts any plan for which this figure is above nil.'} Which average NPV should the report show?`,
      tables: [runsTable(xs, 'Yearly cash flow (₹ lakh)'), table(['Rate', `Annuity factor for ${years} years`], [[`Risk-free rate ${free}%`, dec(a, 3)], [`Cost of capital with a reward for risk ${full}%`, dec(b, 3)]])],
      hints: ['Where does the report show the risk?', 'The risk should count once: neither twice nor not at all.'],
      working: [{ title: 'Average cash flow', text: `${xs.map(String).join(' + ')} = ${add(xs)}; ÷ 4 = ${lakh(mid)}` }, { title: 'Rate', text: spreadShows ? `The spread shows the risk, so the risk-free rate is used: factor ${dec(a, 3)}` : `Nothing else shows the risk, so the rate must charge for it: factor ${dec(b, 3)}` }, { title: 'Average NPV', text: `${lakh(mid)} × ${dec(f, 3)} − ${lakh(outlay)} = ${lakh(answer)}` }],
      explanation: `The average NPV is ${lakh(answer)}. ${spreadShows ? 'A rate with a reward for risk lowers each NPV for the risk. If the board then looks at the spread as well, the same risk is counted twice.' : 'The board does not see the spread. At the risk-free rate, nothing in the figure would warn it of the risk.'}`,
      answer,
      errors: keyed(rng, [
        spreadShows ? err(low, 'Counted the risk twice.', 'The board already sees the risk in the spread.') : err(high, 'Left the risk out.', 'The board sees no spread, so the rate has to charge for the risk.'),
        err(mid * ((a + b) / 2) - outlay, 'Took the middle of both factors.', 'One of the two rates fits this way of judging, not a mixture.'),
        err(mid * years - outlay, 'Did not discount.', 'Money that comes later is worth less, even without any risk.'),
        err(((add(xs) - Math.max(...xs)) / 3) * f - outlay, 'Left out the best run.', 'All runs count.'),
        err(mid * f, 'Left out the outlay.', 'It is paid in every run.'),
      ].filter((e) => e.value > 0), 1),
    };
  }, 200),
  check(q) {
    return mean(readRuns(q)) * Number(rowsOf(q, 1)[q.prompt.text.includes('and no spread') ? 1 : 0]?.[1]) - (lakhs(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c7

const classes = figureTemplate({
  id: 'V12.chance-read-from-1000-runs',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const w = rng.pick([10, 20, 25]);
    const raw = [rng.int(20, 90), rng.int(80, 240), rng.int(200, 360), rng.int(120, 280)];
    const ns = [...raw, 1000 - add(raw)];
    if (at(ns, 4) < 30 || new Set(ns).size < 5) return null;
    const names = [`below −${w}`, `−${w} to below 0`, `0 to below ${w}`, `${w} to below ${2 * w}`, `${2 * w} and more`];
    const loss = rng.pick([true, false]);
    const answer = loss ? (at(ns, 0) + at(ns, 1)) / 10 : (at(ns, 3) + at(ns, 4)) / 10;
    return {
      text: `${s.firm} simulates ${s.plan}. The table sums up 1,000 runs. What is the chance that ${loss ? 'the project **destroys value**' : `the NPV is **at least ₹ ${w} lakh**`}?`,
      tables: [table(['NPV (₹ lakh)', 'Number of runs'], names.map((n, i) => [n, String(at(ns, i))]))],
      hints: ['Which lines of the table belong to this event?', 'Share of all 1,000 runs.'],
      working: [{ title: 'Runs', text: loss ? `${at(ns, 0)} + ${at(ns, 1)} = ${at(ns, 0) + at(ns, 1)}` : `${at(ns, 3)} + ${at(ns, 4)} = ${at(ns, 3) + at(ns, 4)}` }, { title: 'Chance', text: `${count(answer * 10)} ÷ 1,000 = ${p2(answer)}` }],
      explanation: `The chance is about ${p2(answer)}. It rests on the chances that were put into the model, so it is an estimate and no law of nature.`,
      answer,
      errors: keyed(rng, [
        err(100 - answer, 'Gave the chance of the opposite.', loss ? 'Value is destroyed when the NPV is below nil.' : `Count the runs at ₹ ${w} lakh or above.`),
        err((loss ? at(ns, 0) : at(ns, 4)) / 10, 'Counted the outermost line only.', loss ? `Runs from −${w} to below 0 lose money too.` : `Runs from ${w} to below ${2 * w} belong to it too.`),
        err((loss ? at(ns, 0) + at(ns, 1) + at(ns, 2) : at(ns, 2) + at(ns, 3) + at(ns, 4)) / 10, 'Counted one line too many.', `Runs from 0 to below ${w} do not belong to it.`),
        err((loss ? at(ns, 1) : at(ns, 3)) / 10, 'Counted one line only.', 'Two lines belong to this event.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const loss = q.prompt.text.includes('destroys value');
    const from = loss ? 0 : grab(q, /at least ₹ (\d+) lakh/);
    return rowsOf(q).reduce((s, r) => {
      const name = r[0] ?? '';
      const low = name.startsWith('below') ? -Infinity : readCell(/^−?\d+/.exec(name)?.[0]);
      return s + ((loss ? low < from : low >= from) ? Number(r[1]) / 10 : 0);
    }, 0);
  },
});

const shares = [90, 85, 80, 75] as const;
const floor = computedTextTemplate({
  id: 'V12.npv-that-most-runs-reach',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const share = rng.pick(shares);
    const xs: number[] = [-rng.int(16, 34)];
    while (xs.length < 20) xs.push((xs.at(-1) as number) + rng.int(1, 6));
    const k = 20 - share / 5;
    const mid = mean(xs);
    if (xs.includes(0) || xs.filter((x) => x < 0).length > 7) return null;
    const say = (x: number) => lakh(x);
    const answer = reachedBy(xs, share);
    const low = [
      err(say(at(xs, k - 1)), 'Counted one run too few.', `${k} runs may lie below it, but below this one there ${k === 2 ? 'is only 1' : `are only ${k - 1}`}.`),
      err(say(at(xs, 0)), 'Gave the poorest run.', `All 20 runs reach this. The question asks for ${share}% of them.`),
    ];
    const high = rng.shuffle([
      err(say(at(xs, k + 1)), 'Counted one run too many.', `Only ${share / 5 - 1} runs reach this.`),
      err(say(at(xs, share / 5 - 1)), 'Counted from the wrong end.', `This NPV was reached or beaten by ${20 - share / 5 + 1} runs only.`),
      err(say(roundTo(mid, 0)), 'Gave the average.', 'About half of the runs lie below the average.'),
    ]);
    const below = rng.pick([0, 1, 2]);
    const wrong = [...low.slice(0, below), ...high.slice(0, 3 - below)];
    if (new Set([answer, mid].map((x) => say(roundTo(x, 0)))).size < 2 || new Set([say(answer), ...wrong.map((e) => e.value)]).size < 4) return null;
    return {
      text: `${s.firm} simulates ${s.plan}. Twenty runs gave these NPVs in ₹ lakh, from the lowest to the highest:\n${xs.map(cellText).join(', ')}\n\nWhich NPV did **${share}% of the runs** reach or beat?`,
      hints: [`${share}% of 20 runs are how many runs?`, 'How many runs then lie below?'],
      working: [{ title: 'Runs that reach it', text: `${share}% of 20 = ${share / 5}` }, { title: 'Runs below', text: `20 − ${share / 5} = ${k}, so the NPV in place ${k + 1} counts: ${lakh(answer)}` }],
      explanation: `${share / 5} of the 20 runs reached ${lakh(answer)} or more. A figure like this tells a board what it can count on with some safety, better than “worst” or “average” does.`,
      correct: say(answer),
      errors: wrong.map((e, i) => err(e.value, e.mistake, e.why, i === 0 ? true : undefined)),
    };
  }, 60),
  check(q) {
    const line = q.prompt.text.split('\n')[1] ?? '';
    return lakh(reachedBy(line.split(', ').map(readCell), grab(q, /\*\*(\d+)% of the runs/)));
  },
});

export const resultTemplates: Template[] = [average, spread, badRuns, lessLoss, steadier, luck, rightRate, classes, floor].map((t) => twoMarks(t as Template));

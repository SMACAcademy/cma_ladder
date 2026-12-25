/** K19 figure templates on the size of a risk: spread (c5), the normal curve (c6). */
import { table } from '@/content/rich';
import { roundTo } from '@/engine/math/round';
import { deviationOfSum, meanOf, varianceOfChances } from '@/engine/strategic/doubt';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { COUNT, PERCENT, RUPEES, readNumber } from '../shared/objective';
import { at, dec, keyed, tidy, twoMarks, whole } from './K16.shared';
import { SPLITS, Z, below, curveTable, patiently, pickVenture, prob, rowsOf, tenths } from './K19.shared';

const FIRMS = ['Aravalli Traders', 'Betwa Projects', 'Chitrakoot Works', 'Doodhsagar Foods', 'Ellora Crafts', 'Gokarna Marine'] as const;

/** Distances that stand for a real safety. */
const HIGH = [1, 1.25, 1.5, 1.75, 2] as const;

// ---------------------------------------------------------------- c5

const together = figureTemplate({
  id: 'K19.risk-of-contracts-taken-together',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const firm = rng.pick(FIRMS);
    const [a, b, c, all] = rng.pick([[3, 4, 12, 13], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 5, 14, 15], [2, 10, 11, 15], [4, 8, 19, 21], [6, 10, 15, 19]] as const);
    const k = rng.pick([5, 10, 20, 25]) * 1000;
    const sd = rng.shuffle([a, b, c]).map((x) => x * k);
    const mean = [1, 2, 3].map(() => rng.int(8, 30) * 2 * k);
    const answer = all * k;
    const m = sum(mean);
    return {
      text: `${firm} takes on three contracts that have nothing to do with each other. The table shows the expected profit of each and its standard deviation. What is the standard deviation of the profit of all three together?`,
      tables: [table(['Contract', 'Expected profit', 'Standard deviation'], sd.map((x, i) => [`Contract ${i + 1}`, rupees(at(mean, i)), rupees(x)]))],
      hints: ['Standard deviations do not add up. What does?'],
      working: [
        { title: 'Squares', text: `${sd.map((x) => `${count(x)}²`).join(' + ')} = ${count(answer * answer)}` },
        { title: 'Root', text: `√${count(answer * answer)} = ${rupees(answer)}` },
      ],
      explanation: `The three together have an expected profit of ${rupees(m)} and a standard deviation of ${rupees(answer)}, less than the plain sum of ${rupees(sum(sd))}. A bad end of one contract is often balanced by a good end of another.`,
      answer,
      errors: keyed(rng, [
        err(sum(sd), 'Added up the standard deviations.', 'This holds only if all contracts go well or badly together.'),
        err(sum(sd) - Math.min(...sd), 'Added up the two larger ones.', 'Neither is the smallest contract free of risk, nor do standard deviations add up.'),
        err(Math.max(...sd), 'Took the largest one.', 'The other two add some risk.'),
        err(Math.round(sum(sd) / 3), 'Averaged the standard deviations.', 'The risk of the whole is not that of an average contract.'),
        err(Math.round(answer / Math.sqrt(3)), 'Divided the sum of the squares by three.', 'The variances are added, not averaged.'),
      ], 2),
    };
  },
  check(q) {
    return Math.round(deviationOfSum(rowsOf(q).map((r) => readNumber(r[2]))));
  },
});

const perRupee = figureTemplate({
  id: 'K19.risk-for-each-rupee-of-two-doubts',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const m = Math.round(rng.pick(v.price) * 0.4);
    const k = rng.pick([100, 200, 500]);
    const p = tenths(rng.pick(SPLITS));
    const mid = rng.int(10, 16);
    const gap = rng.pick([2, 3, 4, 5]);
    const d = [mid - gap, mid, mid + gap].map((x) => x * k);
    const cs = d.map((x, i) => ({ x, p: at(p, i) }));
    const [mean, sd] = [meanOf(cs), Math.sqrt(varianceOfChances(cs))];
    const f = rng.int(2, 6) * k * m;
    const profit = tidy(mean * m - f);
    const answer = roundTo((100 * sd * m) / profit, 2);
    if (!whole(profit) || profit <= 0 || answer < 10 || answer > 95) return null;
    return {
      text: `Each ${v.one} of ${v.firm} brings a contribution of ${rupees(m)}. Fixed cost is certain, at ${rupees(f)}. The table shows the demand. What is the coefficient of variation of the **profit**?`,
      tables: [table(['Demand (units)', 'Probability'], cs.map((c) => [count(c.x), prob(c.p)]))],
      conventions: ['The percentage is rounded to two decimal places.'],
      hints: ['Fixed cost lowers the profit, but does it change the spread?', 'Coefficient of variation: standard deviation ÷ expected profit.'],
      working: [
        { title: 'Expected demand', text: `${cs.map((c) => `${prob(c.p)} × ${count(c.x)}`).join(' + ')} = ${count(tidy(mean))}` },
        { title: 'Standard deviation of demand', text: `√(${cs.map((c) => `${prob(c.p)} × ${count(Math.abs(tidy(c.x - mean)))}²`).join(' + ')}) = ${dec(sd)}` },
        { title: 'Of the profit', text: `${dec(sd)} × ${rupees(m)} = ${rupees(Math.round(sd * m))}` },
        { title: 'Expected profit', text: `${count(tidy(mean))} × ${rupees(m)} − ${rupees(f)} = ${rupees(profit)}` },
        { title: 'Coefficient of variation', text: `${rupees(Math.round(sd * m))} ÷ ${rupees(profit)} = ${dec(answer)}%` },
      ],
      explanation: `The profit has a coefficient of variation of ${dec(answer)}%, while demand has only ${dec((100 * sd) / mean)}%. Fixed cost leaves the spread in rupees as it is and makes the profit smaller. So the risk for each rupee of profit grows.`,
      answer,
      errors: keyed(rng, [
        err((100 * sd) / mean, 'Gave the coefficient for the demand.', 'Fixed cost makes the profit smaller, but not its spread.'),
        err((100 * (sd * m - f)) / profit, 'Took fixed cost off the standard deviation.', 'A sum that is certain does not change the spread.'),
        err((100 * varianceOfChances(cs)) / (mean * k), 'Forgot the root.', 'The standard deviation is the root of the variance.'),
        err((100 * gap * k * m) / profit, 'Took the distance between two levels as standard deviation.', 'Each distance has to be weighed with its probability.'),
        err((100 * profit) / (sd * m), 'Turned the fraction round.', 'Risk is set against the profit, not the other way round.'),
        err((100 * sd * m) / (mean * m + f), 'Added the fixed cost.', 'It lowers the profit.'),
      ].filter((e) => e.value > 0 && e.value < 200), 4),
    };
  },
  check(q) {
    const [m = NaN, f = NaN] = amounts(q);
    const cs = rowsOf(q).map((r) => ({ x: readNumber(r[0]) * m - f, p: Number(r[1]) }));
    return roundTo((100 * Math.sqrt(varianceOfChances(cs))) / meanOf(cs), 2);
  },
});

const limitCv = computedTextTemplate({
  id: 'K19.best-plan-within-a-limit-of-risk',
  conceptId: 'c5',
  difficulty: 'complex',
  build: patiently((rng) => {
    const firm = rng.pick(FIRMS);
    const limit = rng.pick([30, 40, 50]);
    const plans = ['Plan P', 'Plan Q', 'Plan R', 'Plan S'].map((name) => {
      const mean = rng.int(20, 60);
      const cv = rng.pick([0.4, 0.6, 0.8, 0.95, 1.1, 1.3, 1.6]) * limit;
      return { name, mean, sd: Math.round((mean * cv) / 100) };
    });
    const cvOf = (x: { mean: number; sd: number }) => (100 * x.sd) / x.mean;
    const ok = plans.filter((x) => cvOf(x) <= limit);
    const by = [...plans].sort((a, b) => b.mean - a.mean);
    const best = [...ok].sort((a, b) => b.mean - a.mean)[0];
    if (!best || ok.length < 2 || ok.length > 3 || best === by[0] || new Set(plans.map((x) => x.mean)).size < 4 || new Set(plans.map((x) => x.sd)).size < 4 || plans.some((x) => Math.abs(cvOf(x) - limit) < 0.6 || x.sd < 3)) return null;
    const lowCv = [...plans].sort((a, b) => cvOf(a) - cvOf(b))[0]!;
    const lowSd = [...plans].sort((a, b) => a.sd - b.sd)[0]!;
    if (lowCv === best) return null;
    const say = (x: (typeof plans)[number]) => (cvOf(x) > limit
      ? err(x.name, x === by[0] ? 'Took the highest expected profit and left the limit out.' : x === lowSd ? 'Took the smallest standard deviation.' : 'Left the limit out.', `Its coefficient of variation is ${dec(cvOf(x))}%, above the limit of ${limit}%.`)
      : err(x.name, x === lowCv ? 'Took the plan with the least risk.' : x === lowSd ? 'Took the smallest standard deviation.' : 'Took a plan within the limit, but not the best one.', `It keeps within the limit, but its expected profit of ₹ ${x.mean} lakh is lower than ₹ ${best.mean} lakh.`));
    return {
      text: `${firm} can carry out one of four plans. The board accepts a plan only if its coefficient of variation is not above ${limit}%. Among these plans it wants the highest expected profit. Which plan should it choose?`,
      tables: [table(['Plan', 'Expected profit (₹ lakh)', 'Standard deviation (₹ lakh)'], plans.map((x) => [x.name, String(x.mean), String(x.sd)]))],
      hints: ['Coefficient of variation: standard deviation ÷ expected profit.', 'Strike out first, then compare profits.'],
      working: plans.map((x) => ({ title: x.name, text: `${x.sd} ÷ ${x.mean} = ${dec(cvOf(x))}%${cvOf(x) > limit ? ', above the limit' : ', within the limit'}` })),
      explanation: `${best.name} keeps within the limit with ${dec(cvOf(best))}% and earns most among those that do. A limit of this kind separates two questions: how much risk can the firm bear, and which plan earns most within it?`,
      correct: best.name,
      errors: by.filter((x) => x !== best).map(say).map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }),
  check(q) {
    const limit = at(percents(q), 0) / 100;
    let [name, top] = ['', 0];
    for (const [n = '', m = '', s = ''] of rowsOf(q)) if (Number(s) <= limit * Number(m) && Number(m) > top) [name, top] = [n, Number(m)];
    return name;
  },
});

// ---------------------------------------------------------------- c6

const curve = figureTemplate({
  id: 'K19.chance-of-a-loss-on-the-normal-curve',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const m = Math.round(rng.pick(v.price) * rng.pick([0.4, 0.5]));
    const z = rng.pick(Z);
    const sd = rng.pick([200, 400, 800, 1200]);
    const mean = rng.int(5, 12) * sd;
    const need = mean - z * sd;
    const f = tidy(need * m);
    const loss = rng.bool();
    const answer = roundTo(100 * (loss ? 1 - below(z) : below(z)), 2);
    if (!whole(f)) return null;
    return {
      text: `Demand for ${v.thing} of ${v.firm} follows a normal curve with a mean of ${count(mean)} units a year and a standard deviation of ${count(sd)} units. Each unit brings a contribution of ${rupees(m)}. Fixed cost is ${rupees(f)} a year. What is the chance of ${loss ? 'a loss' : 'at least breaking even'} in a year?`,
      tables: [curveTable()],
      conventions: ['Demand is measured as if it could take any value.'],
      hints: ['How many units cover the fixed cost?', 'How many standard deviations is this away from the mean? The curve is symmetrical.'],
      working: [
        { title: 'Units needed', text: `${rupees(f)} ÷ ${rupees(m)} = ${count(need)}` },
        { title: 'Distance', text: `(${count(mean)} − ${count(need)}) ÷ ${count(sd)} = ${z} standard ${z === 1 ? 'deviation' : 'deviations'} below the mean` },
        { title: loss ? 'Chance of less' : 'Chance of this or more', text: loss ? `1 − ${dec(below(z), 4)} = ${dec(1 - below(z), 4)}, or ${dec(answer)}%` : `As on the other side of the mean: ${dec(below(z), 4)}, or ${dec(answer)}%` },
      ],
      explanation: `The chance of ${loss ? 'a loss' : 'at least breaking even'} is ${dec(answer)}%. The break-even point lies ${z} standard ${z === 1 ? 'deviation' : 'deviations'} below the mean, so the firm ${loss ? 'misses it only in the left tail of the curve' : 'reaches it in all but the left tail of the curve'}.`,
      answer,
      errors: keyed(rng, [
        err(100 - answer, loss ? 'Gave the chance of breaking even.' : 'Gave the chance of a loss.', 'Mind which side of the break-even point is asked for.'),
        err(tidy(100 * (below(z) - 0.5)), 'Took the part between the mean and the break-even point.', loss ? 'A loss lies beyond this point.' : 'The whole right half of the curve belongs to it as well.'),
        err((100 * need) / mean, 'Divided the units needed by the mean.', 'This is a share of units and no probability.'),
        err(roundTo(100 * (1 - need / mean), 2), 'Gave the margin of safety.', 'It is no probability. The spread of demand has to come in.'),
        err(50, 'Took both sides as equally likely.', 'This would hold if the break-even point were at the mean.'),
      ].filter((e) => e.value > 0 && e.value < 100), 3),
    };
  },
  check(q) {
    const [m = NaN, f = NaN] = amounts(q);
    const [mean, sd] = [grab(q, /mean of ([\d,]+)/), grab(q, /deviation of ([\d,]+)/)];
    const z = tidy((mean - f / m) / sd);
    const t = Number(rowsOf(q).find((r) => Number(r[0]) === z)?.[1]);
    return roundTo(100 * (q.prompt.text.includes('chance of a loss') ? 1 - t : t), 2);
  },
});

const quote = figureTemplate({
  id: 'K19.price-that-is-safe-enough',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const firm = rng.pick(['Setubandh Builders', 'Jalpravah Pipes', 'Nirman Sheds', 'Akashdeep Towers', 'Marudhar Roads'] as const);
    const job = rng.pick(['a footbridge', 'a drain for a village', 'a store for grain', 'a mast for a radio station', 'a boundary wall'] as const);
    const z = rng.pick(HIGH);
    const parts = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const);
    const k = rng.pick([4, 8, 12, 20]) * 1000;
    const [s1, s2, s] = parts.map((x) => x * k) as [number, number, number];
    const [m1, m2] = [rng.int(5, 9) * s1, rng.int(4, 8) * s2];
    const sure = rng.int(2, 9) * 50_000;
    const mean = m1 + m2 + sure;
    const answer = tidy(mean + z * s);
    if (!whole(answer)) return null;
    const p = dec(100 * below(z));
    return {
      text: `${firm} must name a fixed price for ${job}. It wants to be ${p}% sure that the price covers the cost. The table shows what it expects. The two uncertain costs follow normal curves and do not influence each other. Which price should it name?`,
      tables: [table(['Cost', 'Mean', 'Standard deviation'], [['Labour', rupees(m1), rupees(s1)], ['Material', rupees(m2), rupees(s2)], ['Hire of machines, by contract', rupees(sure), '—']]), curveTable()],
      hints: ['Means add up. What about standard deviations?', `Which z belongs to ${p}%?`],
      working: [
        { title: 'Mean of the whole cost', text: `${rupees(m1)} + ${rupees(m2)} + ${rupees(sure)} = ${rupees(mean)}` },
        { title: 'Standard deviation', text: `√(${count(s1)}² + ${count(s2)}²) = ${rupees(s)}` },
        { title: 'Price', text: `${rupees(mean)} + ${z} × ${rupees(s)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the price covers the cost with a chance of ${p}%. The ${rupees(tidy(z * s))} above the mean is what the firm charges for bearing the risk. If rivals ask less, it must decide how much safety it can afford.`,
      answer,
      errors: keyed(rng, [
        err(tidy(mean + z * (s1 + s2)), 'Added up the standard deviations.', 'The two costs do not rise together. Add the squares and take the root.'),
        err(mean, 'Named the mean cost.', 'It would be too low in half of all cases.'),
        err(tidy(mean - z * s), 'Went to the wrong side of the mean.', 'The price must lie above most of the possible costs.'),
        err(tidy(mean + s), 'Added one standard deviation.', `The wanted safety of ${p}% needs ${z} of them.`),
        err(tidy(m1 + m2 + z * s), 'Left out the hire of machines.', 'It is certain, but it is still a cost.'),
        err(Math.round((mean * below(z)) / 0.5), 'Multiplied the mean by the chance.', 'The chance leads to z, and z is counted in standard deviations.'),
      ], 4),
    };
  },
  check(q) {
    const p = at(percents(q), 0) / 100;
    const c = rowsOf(q).map((r) => [readNumber(r[1]), r[2] === '—' ? 0 : readNumber(r[2])] as const);
    const z = Number(rowsOf(q, 1).find((r) => Math.abs(Number(r[1]) - p) < 1e-6)?.[0]);
    return Math.round(sum(c.map((x) => x[0])) + z * deviationOfSum(c.map((x) => x[1])));
  },
});

const units = figureTemplate({
  id: 'K19.stock-for-a-wanted-safety',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const v = pickVenture(rng);
    const z = rng.pick(HIGH);
    const week = rng.pick([20, 40, 60, 80]);
    const weeks = rng.pick([4, 9, 16]);
    const mean = rng.int(6, 12) * week;
    const root = Math.sqrt(weeks);
    const answer = tidy(mean * weeks + z * week * root);
    if (!whole(answer)) return null;
    const p = dec(100 * below(z));
    return {
      text: `${v.firm} sells ${v.many} at a fair that lasts ${weeks} weeks. The weekly demand follows a normal curve with a mean of ${count(mean)} and a standard deviation of ${week}. The weeks do not influence each other. How many ${v.many} should it bring so that the stock lasts for the whole fair with a chance of ${p}%?`,
      tables: [curveTable()],
      hints: ['What are the mean and the standard deviation for the whole fair?', `Which z belongs to ${p}%?`],
      working: [
        { title: 'Mean for the fair', text: `${weeks} × ${count(mean)} = ${count(mean * weeks)}` },
        { title: 'Standard deviation for the fair', text: `${week} × √${weeks} = ${count(week * root)}` },
        { title: 'Stock', text: `${count(mean * weeks)} + ${z} × ${count(week * root)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)} ${v.many} are enough with a chance of ${p}%. Strong and weak weeks balance each other in part, so the reserve grows with the root of the number of weeks only.`,
      answer,
      errors: keyed(rng, [
        err(tidy(mean * weeks + z * week * weeks), 'Multiplied the standard deviation by the number of weeks.', `Variances add up over the weeks, so the standard deviation grows with √${weeks} = ${root}.`),
        err(tidy(mean * weeks + z * week), 'Used the standard deviation of one week.', `The fair has ${weeks} weeks.`),
        err(mean * weeks, 'Brought the mean demand only.', 'It would run out in half of all cases.'),
        err(tidy(mean * weeks - z * week * root), 'Went below the mean.', 'A high safety needs a stock above the mean.'),
      ], 3),
    };
  },
  check(q) {
    const [n, m, s] = [grab(q, /lasts (\d+) weeks/), grab(q, /mean of ([\d,]+)/), grab(q, /deviation of ([\d,]+)/)];
    const p = at(percents(q), 0) / 100;
    const z = Number(rowsOf(q).find((r) => Math.abs(Number(r[1]) - p) < 1e-6)?.[0]);
    return tidy(n * m + z * Math.sqrt(n * s * s));
  },
});

export const riskTemplates: Template[] = [together, perRupee, limitCv, curve, quote, units].map((t) => twoMarks(t as Template));

/** K19 figure templates on several doubts at once (c1), the chance of a target (c2), and scenarios (c7). */
import { table } from '@/content/rich';
import { roundTo } from '@/engine/math/round';
import { chanceAtLeast, combine, meanOf } from '@/engine/strategic/doubt';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { at, cash, dec, keyed, pct, tidy, twoMarks, whole } from './K16.shared';
import { PAIRS, SPLITS, doubtTable, patiently, pickVenture, prob, readDoubt, rowsOf, signed, tenths } from './K19.shared';

const hundred = (p: number): number => tidy(100 * p);

// ---------------------------------------------------------------- c1

const hang = figureTemplate({
  id: 'K19.average-when-the-price-moves-the-demand',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const price = rng.pick(v.price);
    const c = Math.round(price * rng.pick([0.4, 0.5, 0.6]));
    const unit = rng.pick([100, 200, 500]);
    const rival = rng.pick([30, 40, 60, 70]);
    const with3 = tenths(rng.pick(SPLITS));
    const none3 = tenths(rng.pick(SPLITS));
    const base = rng.int(8, 14);
    const d = [base - rng.pick([3, 4]), base, base + rng.pick([3, 4, 5])].map((x) => x * unit);
    const e = d.map((x) => x + unit * rng.pick([4, 5, 6]));
    const mW = tidy(sum(d.map((x, i) => x * at(with3, i))));
    const mN = tidy(sum(d.map((_, i) => at(e, i) * at(none3, i))));
    const m = price - c;
    const mean = tidy((rival * mW + (100 - rival) * mN) / 100);
    const answer = tidy(mean * m);
    if (!whole(mW, mN, mean, answer)) return null;
    return {
      text: `${v.firm} sells ${v.thing} at ${rupees(price)}, with a variable cost of ${rupees(c)}. With a chance of ${rival}%, a rival will enter the market. The table shows the demand, which depends on the rival. What is the expected contribution?`,
      tables: [table(['Demand with a rival', 'Its probability', 'Demand without a rival', 'Its probability'], d.map((x, i) => [count(x), prob(at(with3, i)), count(at(e, i)), prob(at(none3, i))]))],
      hints: ['Find the expected demand for each case first.', 'Then weigh the two cases.'],
      working: [
        { title: 'With a rival', text: `${d.map((x, i) => `${prob(at(with3, i))} × ${count(x)}`).join(' + ')} = ${count(mW)}` },
        { title: 'Without a rival', text: `${e.map((x, i) => `${prob(at(none3, i))} × ${count(x)}`).join(' + ')} = ${count(mN)}` },
        { title: 'Expected demand', text: `${rival / 100} × ${count(mW)} + ${(100 - rival) / 100} × ${count(mN)} = ${count(mean)}` },
        { title: 'Expected contribution', text: `${count(mean)} × ${rupees(m)} = ${rupees(answer)}` },
      ],
      explanation: `The expected contribution is ${rupees(answer)}. The demand hangs on the rival, so each case has its own probabilities.`,
      answer,
      errors: keyed(rng, [
        err(tidy(((mW + mN) / 2) * m), 'Gave both cases the same weight.', `The rival comes with a chance of ${rival}%, not 50%.`),
        err(tidy(((100 - rival) * mW + rival * mN) * m / 100), 'Exchanged the two cases.', `${rival}% belongs to the case with a rival.`),
        err(tidy(mW * m), 'Took the rival for certain.', `With a chance of ${100 - rival}% there is none.`),
        err(tidy(mN * m), 'Left out the rival.', `The chance of ${rival}% counts.`),
        err(tidy(mean * price), 'Worked with the price.', 'Contribution is price less variable cost.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, c = NaN] = amounts(q);
    const r = at(percents(q), 0) / 100;
    return tidy((price - c) * sum(rowsOf(q).map((x) => r * readNumber(x[0]) * Number(x[1]) + (1 - r) * readNumber(x[2]) * Number(x[3]))));
  },
});

const twoYears = figureTemplate({
  id: 'K19.two-years-that-hang-together',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const L = 1000;
    const good = rng.pick([40, 50, 60, 70]);
    const [y1g, y1b] = [rng.step(300, 500, 50) * L, rng.step(50, 150, 25) * L];
    const [a, b] = rng.pick([[80, 30], [70, 20], [90, 40], [80, 20], [75, 25]] as const);
    const [hi, lo] = [rng.step(400, 700, 50) * L, rng.step(-100, 100, 50) * L];
    const outlay = rng.step(200, 400, 50) * L;
    const y2 = (p: number) => (p * hi + (100 - p) * lo) / 100;
    const answer = tidy((good * (y1g + y2(a)) + (100 - good) * (y1b + y2(b))) / 100 - outlay);
    if (lo === 0 || !whole(answer, y2(a), y2(b)) || answer < 40 * L) return null;
    return {
      text: `${v.firm} would spend ${rupees(outlay)} now on ${v.thing}. Year 1 goes well with a chance of ${good}% and then brings ${rupees(y1g)}. Otherwise it brings ${rupees(y1b)}. In year 2 the market is high or low. A high market brings ${rupees(hi)}, a low one ${lo < 0 ? `a loss of ${rupees(-lo)}` : rupees(lo)}. The chance of a high market is ${a}% after a good year 1 and ${b}% after a poor one. What is the expected profit over both years?`,
      conventions: ['Ignore the time value of money.'],
      hints: ['What is year 2 worth after a good year 1, and what after a poor one?'],
      working: [
        { title: 'Year 2 after a good year', text: `${a / 100} × ${rupees(hi)} + ${(100 - a) / 100} × ${cash(lo)} = ${cash(tidy(y2(a)))}` },
        { title: 'Year 2 after a poor year', text: `${b / 100} × ${rupees(hi)} + ${(100 - b) / 100} × ${cash(lo)} = ${cash(tidy(y2(b)))}` },
        { title: 'Both years', text: `${good / 100} × ${cash(tidy(y1g + y2(a)))} + ${(100 - good) / 100} × ${cash(tidy(y1b + y2(b)))} = ${rupees(tidy(answer + outlay))}` },
        { title: 'Less outlay', text: `${rupees(tidy(answer + outlay))} − ${rupees(outlay)} = ${rupees(answer)}` },
      ],
      explanation: `The expected profit is ${rupees(answer)}. A good first year brings money and also makes a good second year likelier. The spread of the results is therefore wider than with two separate years.`,
      answer,
      errors: keyed(rng, [
        err(tidy((good * y1g + (100 - good) * y1b) / 100 + y2(a) - outlay), `Used ${a}% for year 2 in every case.`, `After a poor year 1 the chance is only ${b}%.`),
        err(tidy((good * y1g + (100 - good) * y1b) / 100 + y2((a + b) / 2) - outlay), 'Took the plain average of the two chances for year 2.', 'Good and poor first years are not equally likely here.'),
        err(tidy((good * y1g + (100 - good) * y1b) / 100 + y2(b) - outlay), `Used ${b}% for year 2 in every case.`, `After a good year 1 the chance is ${a}%.`),
        err(tidy(answer + outlay), 'Left out the outlay.', 'It is spent whatever happens.'),
        err(tidy((good * y1g + (100 - good) * y1b) / 100 - outlay), 'Stopped after year 1.', 'Year 2 belongs to the plan.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [outlay = NaN, g = NaN, b = NaN, hi = NaN, lo0 = NaN] = amounts(q);
    const lo = t.includes('a loss of') ? -lo0 : lo0;
    const [p = NaN, pg = NaN, pb = NaN] = percents(q).map((x) => x / 100);
    const paths = [[p * pg, g + hi], [p * (1 - pg), g + lo], [(1 - p) * pb, b + hi], [(1 - p) * (1 - pb), b + lo]] as const;
    return tidy(sum(paths.map(([w, x]) => w * (x - outlay))));
  },
});

const penalty = figureTemplate({
  id: 'K19.expected-profit-with-a-penalty-for-delay',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const firm = rng.pick(['Setubandh Builders', 'Nirman Sheds', 'Rajmistri Works', 'Alankar Interiors', 'Jalpravah Pipes'] as const);
    const job = rng.pick(['a school hall', 'a ward for a clinic', 'a row of shops', 'a water tower', 'a bus shelter'] as const);
    const plan = rng.pick([20, 24, 30]);
    const p = rng.pick([[20, 40, 25, 15], [10, 45, 30, 15], [25, 35, 25, 15], [15, 40, 30, 15], [30, 40, 20, 10]] as const);
    const late = [-1, 0, rng.pick([1, 2]), rng.pick([3, 4, 5])];
    const fee = rng.step(20, 60, 5) * 1000;
    const bonus = rng.pick([10, 15, 20]) * 1000;
    const week = rng.pick([8, 10, 12, 15]) * 1000;
    const price = rng.step(20, 40, 2) * 1_00_000;
    const fixed = Math.round((price * rng.pick([0.5, 0.55, 0.6])) / 10000) * 10000;
    const profit = late.map((l) => price - fixed - (plan + l) * week * 5 - (l > 0 ? l * fee : 0) + (l < 0 ? bonus : 0));
    const answer = tidy(sum(profit.map((x, i) => (x * at(p, i)) / 100)));
    const meanLate = sum(late.map((l, i) => (l * at(p, i)) / 100));
    if (!whole(answer) || answer < 50000) return null;
    const W = week * 5;
    return {
      text: `${firm} is offered ${rupees(price)} for building ${job} within ${plan} weeks. For each week of delay it loses ${rupees(fee)}. If it is done before the ${plan} weeks are over, it earns a bonus of ${rupees(bonus)}. Material costs ${rupees(fixed)}, and each week of work costs ${rupees(W)}. The table shows how long the work may take. What is the expected profit?`,
      tables: [table(['Weeks needed', 'Probability'], late.map((l, i) => [String(plan + l), prob(at(p, i) / 100)]))],
      hints: ['Work out a profit for each length of time.', 'The bonus and the penalty come only in some of the cases.'],
      working: [
        ...late.map((l, i) => ({ title: `${plan + l} weeks`, text: `${rupees(price)} − ${rupees(fixed)} − ${plan + l} × ${rupees(W)}${l > 0 ? ` − ${l} × ${rupees(fee)}` : ''}${l < 0 ? ` + ${rupees(bonus)}` : ''} = ${cash(at(profit, i))}` })),
        { title: 'Expected profit', text: `${profit.map((x, i) => `${prob(at(p, i) / 100)} × ${cash(x)}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The expected profit is ${rupees(answer)}. On average the work is only ${dec(meanLate)} weeks late, but the penalty follows from each late case and is not made good by an early one.`,
      answer,
      errors: keyed(rng, [
        err(tidy(price - fixed - (plan + meanLate) * W - meanLate * fee), 'Worked with the average length of the work.', 'An early week earns no refund of the penalty. Each case needs its own profit.'),
        err(at(profit, 1), 'Took the planned time for certain.', 'It is only the most likely case.'),
        err(tidy(price - fixed - (plan + meanLate) * W), 'Left out penalty and bonus.', 'They change the profit in several cases.'),
        err(tidy(answer - (at(p, 0) * bonus) / 100), 'Left out the bonus.', `With a chance of ${at(p, 0)}% it is earned.`),
        err(tidy(sum(profit) / 4), 'Gave each case the same weight.', 'The table gives their probabilities.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [price = NaN, fee = NaN, bonus = NaN, mat = NaN, w = NaN] = amounts(q);
    const plan = grab(q, /within (\d+) weeks/);
    return tidy(meanOf(readDoubt(q, 0).map((c) => ({ p: c.p, x: price - mat - c.x * w - Math.max(0, c.x - plan) * fee + (c.x < plan ? bonus : 0) }))));
  },
});

// ---------------------------------------------------------------- c2

const target = figureTemplate({
  id: 'K19.chance-of-reaching-a-profit-target',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const price = rng.pick(v.price);
    const m = Math.round((price * rng.pick([0.4, 0.5])) / 10) * 10;
    const k = rng.pick([100, 200, 400]);
    const d = [rng.int(6, 9), rng.int(10, 13), rng.int(14, 18)].map((x) => x * k);
    const f = [rng.int(3, 4), rng.int(5, 7)].map((x) => x * m * k);
    const [pd, pf] = [tenths(rng.pick(SPLITS)), tenths(rng.pick(PAIRS))];
    const goal = rng.int(3, 9) * m * k;
    const demand = d.map((x, i) => ({ x, p: at(pd, i) }));
    const cost = f.map((x, i) => ({ x, p: at(pf, i) }));
    const all = combine([demand, cost], ([a = 0, b = 0]) => a * m - b);
    const share = chanceAtLeast(all, goal);
    const answer = hundred(share);
    if (answer < 15 || answer > 85 || all.some((c) => Math.abs(c.x - goal) < 1)) return null;
    const miss = (fx: number) => hundred(sum(demand.filter((x) => x.x * m - fx >= goal).map((x) => x.p)));
    const mf = meanOf(cost);
    const good = all.filter((c) => c.x >= goal);
    return {
      text: `${v.firm} expects a contribution of ${rupees(m)} for each ${v.one}. Demand and fixed cost are uncertain and do not influence each other. What is the chance of a profit of at least ${rupees(goal)}?`,
      tables: [doubtTable('Demand (units)', demand), doubtTable('Fixed cost', cost, rupees)],
      hints: ['Work out the profit of each of the six cases.', 'Add up the probabilities of the cases that reach the target.'],
      working: [
        ...cost.map((c) => ({ title: `Fixed cost ${rupees(c.x)}`, text: demand.map((x) => `${count(x.x)}: ${signed(x.x * m - c.x)}${x.x * m - c.x >= goal ? ` (yes, ${prob(x.p)} × ${prob(c.p)} = ${prob(x.p * c.p)})` : ' (no)'}`).join('; ') })),
        { title: 'Chance', text: `${good.map((c) => prob(c.p)).join(' + ')} = ${prob(share)}, or ${pct(answer)}` },
      ],
      explanation: `The target is reached with a chance of ${pct(answer)}. The expected profit alone, ${signed(meanOf(all))}, would not tell this.`,
      answer,
      errors: keyed(rng, [
        err(miss(mf), 'Used the expected fixed cost.', 'It never occurs. Each of the two fixed costs has its own cases.'),
        err(tidy((100 * good.length) / 6), 'Counted the cases and divided by six.', 'The cases are not equally likely.'),
        err(tidy(100 - answer), 'Gave the chance of missing the target.', 'The question asks for reaching it.'),
        err(miss(at(f, 0)), 'Took the lower fixed cost for certain.', 'The higher one can come as well.'),
        err(miss(at(f, 1)), 'Took the higher fixed cost for certain.', 'The lower one can come as well.'),
      ].filter((e) => e.value > 0 && e.value < 100), 4),
    };
  },
  check(q) {
    const [m = NaN, goal = NaN] = amounts(q);
    return hundred(chanceAtLeast(combine([readDoubt(q, 0), readDoubt(q, 1)], ([d = 0, f = 0]) => d * m - f), goal));
  },
});

const bids = figureTemplate({
  id: 'K19.chance-of-winning-at-least-one-bid',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const firm = rng.pick(['Vastu Planners', 'Meenakshi Caterers', 'Pragati Coaches', 'Kiran Signs', 'Sthapati Studio'] as const);
    const [a, b, c] = [rng.pick([20, 30, 40, 50]), rng.pick([10, 20, 30, 40]), rng.pick([20, 30, 50, 60])];
    if (a === b && b === c) return null;
    const none = ((100 - a) * (100 - b) * (100 - c)) / 10000;
    return {
      text: `${firm} has handed in three bids. It wins the first with a chance of ${a}%, the second with ${b}% and the third with ${c}%. The buyers do not know each other. The firm needs one order to keep its people busy. What is the chance that it wins at least one?`,
      hints: ['What is the only case in which it wins none?'],
      working: [
        { title: 'All three lost', text: `${(100 - a) / 100} × ${(100 - b) / 100} × ${(100 - c) / 100} = ${prob(none / 100)}` },
        { title: 'At least one won', text: `1 − ${prob(none / 100)} = ${prob(1 - none / 100)}, or ${pct(100 - none)}` },
      ],
      explanation: `With a chance of ${pct(100 - none)}, at least one bid is won. The way over the opposite case saves the work of adding seven cases.`,
      answer: tidy(100 - none),
      errors: keyed(rng, [
        err(Math.max(a, b, c), 'Took the best of the three chances.', 'The other two bids help as well.'),
        err(tidy(100 - (a * b * c) / 10000), 'Gave the chance that not all three are won.', 'This also counts the case in which none is won.'),
        err(tidy((a + b + c) / 3), 'Averaged the three chances.', 'Each further bid makes at least one win likelier.'),
        err(tidy(none), 'Gave the chance of losing all three.', 'The question asks for the opposite.'),
        err(a + b + c, 'Added up the chances.', 'This counts the cases with two or three wins more than once.'),
        err(tidy(a + b + c - (a * b + b * c + a * c) / 100), 'Took off the double wins, but forgot to add the triple win back.', 'It has been taken off once too often.'),
      ].filter((e) => e.value > 0 && e.value < 100), 4),
    };
  },
  check(q) {
    const [a = NaN, b = NaN, c = NaN] = percents(q).map((x) => x / 100);
    // First bid won, or lost and then the second won, and so on.
    return hundred(a + (1 - a) * b + (1 - a) * (1 - b) * c);
  },
});

const threeDoubts = figureTemplate({
  id: 'K19.chance-of-breaking-even-with-three-doubts',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const price = rng.pick(v.price);
    const cs = [0.5, 0.6].map((x) => Math.round(price * (x + rng.pick([0, 0.05]))));
    const k = rng.pick([200, 500, 1000]);
    const d = [rng.int(5, 7), rng.int(8, 10), rng.int(11, 14)].map((x) => x * k);
    const [pc, pf, pd] = [tenths(rng.pick(PAIRS)), tenths(rng.pick(PAIRS)), tenths(rng.pick(SPLITS))];
    const be = [rng.pick([5, 6, 7]), rng.pick([9, 10, 11])];
    const f = be.map((x) => Math.round((x * k * (price - at(cs, 0))) / 1000) * 1000);
    const demand = d.map((x, i) => ({ x, p: at(pd, i) }));
    const cost = cs.map((x, i) => ({ x, p: at(pc, i) }));
    const fixed = f.map((x, i) => ({ x, p: at(pf, i) }));
    const all = combine([cost, fixed, demand], ([c = 0, x = 0, n = 0]) => n * (price - c) - x);
    const answer = tidy(roundTo(hundred(chanceAtLeast(all, 0)), 2));
    if (at(cs, 0) >= at(cs, 1) || answer < 20 || answer > 90 || all.some((c) => Math.abs(c.x) < 0.01 * at(f, 0))) return null;
    const cases = cost.flatMap((c) => fixed.map((x) => {
      const point = x.x / (price - c.x);
      const ok = sum(demand.filter((y) => y.x >= point).map((y) => y.p));
      return { c, x, point, ok, w: c.p * x.p };
    }));
    const one = (c: number, x: number) => hundred(sum(demand.filter((y) => y.x * (price - c) >= x).map((y) => y.p)));
    const [mc, mf] = [meanOf(cost), meanOf(fixed)];
    return {
      text: `${v.firm} will sell ${v.thing} at ${rupees(price)}. The variable cost of a unit, the fixed cost and the demand are uncertain. They do not influence each other. What is the chance that the firm at least breaks even?`,
      tables: [doubtTable('Variable cost of a unit', cost, rupees), doubtTable('Fixed cost', fixed, rupees), doubtTable('Demand (units)', demand)],
      hints: ['Take the four pairs of variable and fixed cost. How many units does each pair need?', 'How likely is it that demand is at least as large?'],
      working: [
        ...cases.map((c) => ({ title: `${rupees(c.c.x)} and ${rupees(c.x.x)}`, text: `Needs ${rupees(c.x.x)} ÷ ${rupees(price - c.c.x)} = ${count(Math.ceil(c.point - 1e-9))} units. Chance of this demand ${prob(c.ok)}. Together ${prob(c.c.p)} × ${prob(c.x.p)} × ${prob(c.ok)} = ${prob(c.w * c.ok)}` })),
        { title: 'Chance', text: `${cases.map((c) => prob(c.w * c.ok)).join(' + ')} = ${prob(answer / 100)}, or ${pct(answer)}` },
      ],
      explanation: `The firm at least breaks even with a chance of ${pct(answer)}. A single break-even point from expected costs would hide three of the four pairs.`,
      answer,
      errors: keyed(rng, [
        err(one(mc, mf), 'Worked out one break-even point from the expected costs.', 'These averages never occur. Each pair of costs has its own point.'),
        err(tidy((25 * sum(cases.map((c) => c.ok)))), 'Gave the four pairs of costs the same weight.', 'Their probabilities differ.'),
        err(one(at(cs, 1), at(f, 1)), 'Used the high costs only.', 'This is the worst pair, not all of them.'),
        err(one(at(cs, 0), at(f, 0)), 'Used the low costs only.', 'This is the best pair, not all of them.'),
        err(hundred(sum(cost.map((c) => (c.p * one(c.x, mf)) / 100))), 'Used the expected fixed cost.', 'The fixed cost is uncertain too and moves the break-even point.'),
        err(tidy(100 - answer), 'Gave the chance of a loss.', 'The question asks for breaking even or better.'),
      ].filter((e) => e.value > 0 && e.value < 100), 3),
    };
  },
  check(q) {
    const price = at(amounts(q), 0);
    return tidy(roundTo(hundred(chanceAtLeast(combine([0, 1, 2].map((t) => readDoubt(q, t)), ([c = 0, f = 0, d = 0]) => d * (price - c) - f), 0)), 2));
  },
});

const rule80 = computedTextTemplate({
  id: 'K19.price-that-passes-the-safety-rule',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const base = rng.pick(v.price);
    const step = Math.max(10, Math.round(base / 100) * 10);
    const prices = [base, base + step, base + 2 * step, base + 3 * step];
    const c = Math.round((base * rng.pick([0.4, 0.5])) / 10) * 10;
    const k = rng.pick([100, 200, 500]);
    const lift = rng.pick([[100, 90, 80, 68], [100, 93, 84, 70], [100, 88, 78, 70], [100, 95, 82, 66]] as const);
    const f = Math.round((rng.pick([8.2, 9.2, 10.2, 11.2]) * k * (base - c)) / 1000) * 1000;
    const rows = prices.map((p, i) => {
      const mid = (at(lift, i) * rng.pick([12, 13, 14]) * k) / 100;
      const split = tenths(rng.pick(SPLITS));
      const d = [0.7, 1, 1.25].map((x) => Math.round((mid * x) / 50) * 50);
      const need = f / (p - c);
      const safe = hundred(sum(d.filter((x) => x >= need).map((_, j, xs) => at(split, 3 - xs.length + j))));
      const mean = tidy(sum(d.map((x, j) => x * at(split, j))) * (p - c) - f);
      return { p, d, split, need, safe, mean };
    });
    const limit = rng.pick([70, 75, 80]);
    const ok = rows.filter((r) => r.safe >= limit);
    const by = [...rows].sort((a, b) => b.mean - a.mean);
    const best = [...ok].sort((a, b) => b.mean - a.mean)[0];
    if (!best || ok.length < 2 || ok.length > 3 || by[0] === best || rows.some((r) => Math.abs(r.mean) < 500 || r.d.some((x) => Math.abs(x - r.need) < 10)) || !whole(...rows.map((r) => r.mean))) return null;
    if (at(by, 0).mean - at(by, 1).mean < 0.03 * at(by, 0).mean || (ok.length > 1 && best.mean - ([...ok].sort((a, b) => b.mean - a.mean)[1]?.mean ?? 0) < 0.03 * best.mean)) return null;
    const safest = [...rows].sort((a, b) => b.safe - a.safe || b.p - a.p)[0]!;
    const why = (r: (typeof rows)[number]) => (r.safe < limit
      ? err(rupees(r.p), r === by[0] ? 'Took the highest expected profit and left the rule out.' : 'Left the rule out.', `At ${rupees(r.p)} the chance of covering the fixed cost is only ${pct(r.safe)}.`)
      : err(rupees(r.p), r === safest ? 'Took the safest price.' : 'Took a price that passes the rule, but not the best one.', `It passes the rule, but its expected profit of ${signed(r.mean)} is below ${signed(best.mean)}.`));
    const others = by.filter((r) => r !== best).map(why);
    return {
      text: `${v.firm} looks for the price of ${v.thing}. The variable cost of a unit is ${rupees(c)}, the fixed cost ${rupees(f)}. The board accepts only prices at which the chance of covering the fixed cost is at least ${limit}%. Among these it wants the highest expected profit. Which price should be chosen?`,
      tables: [table(['Price', 'Low demand', 'Middle demand', 'High demand', 'Probabilities (low, middle, high)'], rows.map((r) => [rupees(r.p), ...r.d.map(count), r.split.map(prob).join('; ')]))],
      hints: ['How many units does each price need to cover the fixed cost?', 'Strike out the prices that fail the rule before you compare profits.'],
      working: rows.map((r) => ({ title: rupees(r.p), text: `Needs ${rupees(f)} ÷ ${rupees(r.p - c)} = ${count(Math.ceil(r.need - 1e-9))} units, chance ${pct(r.safe)}${r.safe >= limit ? '' : ', fails'}. Expected profit ${count(tidy((r.mean + f) / (r.p - c)))} × ${rupees(r.p - c)} − ${rupees(f)} = ${signed(r.mean)}` })),
      explanation: `${rupees(best.p)} passes the rule with ${pct(best.safe)} and has the highest expected profit of those that pass, ${signed(best.mean)}. ${rupees(at(by, 0).p)} would earn more on average, but fails the rule.`,
      correct: rupees(best.p),
      errors: others.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }),
  check(q) {
    const [c = NaN, f = NaN] = amounts(q);
    const limit = at(percents(q), 0) / 100;
    let [name, top] = ['', -Infinity];
    for (const r of rowsOf(q)) {
      const m = readNumber(r[0]) - c;
      const ps = (r[4] ?? '').split('; ').map(Number);
      const cs = ps.map((p, i) => ({ p, x: readNumber(r[i + 1]) * m - f }));
      if (chanceAtLeast(cs, 0) > limit - 1e-9 && meanOf(cs) > top) [name, top] = [r[0] ?? '', meanOf(cs)];
    }
    return name;
  },
});

// ---------------------------------------------------------------- c7

const wipe = figureTemplate({
  id: 'K19.how-likely-may-the-bad-case-be',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const L = 1_00_000;
    const best = rng.int(20, 40) * L;
    const mid = rng.int(6, 15) * L;
    const worst = -rng.int(12, 30) * L;
    const fixedP = rng.pick([40, 50, 60]);
    const rest = 100 - fixedP;
    // fixedP × mid + (rest − x) × best + x × worst = 0
    const x = (fixedP * mid + rest * best) / (best - worst);
    if (x < 8 || x > rest - 4) return null;
    const now = rng.step(5, rest - 5, 5);
    if (Math.abs(now - x) < 4) return null;
    return {
      text: `${v.firm} has drawn up three scenarios for ${v.thing}: a best case with a profit of ${rupees(best)}, a middle case with ${rupees(mid)} and a worst case with a loss of ${rupees(-worst)}. The middle case has a chance of ${fixedP}%. The other ${rest}% are shared by best and worst case, but nobody is sure how. How likely may the worst case be before the expected profit falls to nil?`,
      conventions: ['The percentage is rounded to two decimal places.'],
      hints: [`If the worst case has a chance of x%, the best case has ${rest} − x.`],
      working: [
        { title: 'Without a worst case', text: `(${fixedP} × ${rupees(mid)} + ${rest} × ${rupees(best)}) ÷ 100 = ${rupees(tidy((fixedP * mid + rest * best) / 100))}` },
        { title: 'Each per cent moved from best to worst case', text: `(${rupees(best)} + ${rupees(-worst)}) ÷ 100 = ${rupees(tidy((best - worst) / 100))} less` },
        { title: 'Chance at nil', text: `${rupees(tidy((fixedP * mid + rest * best) / 100))} ÷ ${rupees(tidy((best - worst) / 100))} = ${dec(x)}%` },
      ],
      explanation: `Up to a chance of ${dec(x)}% for the worst case, the plan earns money on average. If the firm believes that the worst case is clearly less likely than this, it need not know the exact figure.`,
      answer: x,
      errors: keyed(rng, [
        err((rest * best) / (best - worst), 'Left out the middle case.', `It brings ${rupees(mid)} with a chance of ${fixedP}% and helps to cover the loss.`),
        err(((fixedP * mid + rest * best) / -worst), 'Forgot that the best case shrinks when the worst case grows.', 'Both share the same per cent.'),
        err(rest / 2, 'Split the rest in halves.', 'The question asks for the point at which the expected profit is nil.'),
        err(rest - x, 'Gave the chance of the best case.', 'The question asks for the worst case.'),
        err((100 * best) / (best - worst), 'Forgot that the middle case takes its share.', `Only ${rest}% are open.`),
      ].filter((e) => e.value > 0 && e.value < 100), 3),
    };
  },
  check(q) {
    const [best = NaN, mid = NaN, loss = NaN] = amounts(q);
    const p = at(percents(q), 0);
    return tidy((p * mid + (100 - p) * best) / (best + loss));
  },
});

export const jointTemplates: Template[] = [hang, twoYears, penalty, target, bids, threeDoubts, rule80, wipe].map((t) => twoMarks(t as Template));

/** V10 figure templates: a plan with its right (c1), risk-neutral chances and rights for one year (c3), two years and several ways out (c4), waiting (c5). */
import { neutralChance, rightOnTree, stepBack, toGrow, toLeave, toStart, worths } from '@/engine/investment/realOptions';
import { netPresentValue } from '@/engine/finance/investment';
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import { computedTextTemplate, err, figureTemplate, grab, percents } from '../C/costing.shared';
import { PERCENT } from '../shared/objective';
import { LAKHS, at, evenly, keyed, lakh, lakh2, lakhs, movesOf, patiently, pickLot, pickPlant, q3, tidy, twoMarks, type Lot } from './V10.shared';

const NEUTRAL = 'Use risk-neutral chances and the risk-free rate, compounded yearly.';
const ONCE = 'The right can be used only at the end of the year. The plant pays out no cash before then.';

const moves = (l: Lot, p: number) =>
  `The later cash flows of the plant are worth ${lakh(l.v)} today. In a year they will be worth ${lakh(l.good)} if things go well and ${lakh(l.bad)} if not. The board gives the good case a chance of ${p}%. The risk-free rate is ${l.ratePct}% a year.`;
/** The board's own chance: well away from the risk-neutral one. */
const boardChance = (rng: Rng, q: number): number | null => {
  const p = rng.pick([40, 50, 60, 70, 80]);
  return Math.abs(p / 100 - q) < 0.08 ? null : p;
};
const qText = (l: Lot) => `(${lakh(tidy(l.v * (1 + l.ratePct / 100)))} − ${lakh(l.bad)}) ÷ (${lakh(l.good)} − ${lakh(l.bad)}) = ${q3(l.q)}`;
const back = (x: number, l: Lot) => x / (1 + l.ratePct / 100);
/** Worth now, good and bad case, and the rate, as printed by `moves`. */
const readMoves = (q: McqQuestion) => {
  const [v = NaN, good = NaN, bad = NaN, ...rest] = lakhs(q);
  return { v, m: movesOf(v, good, bad, grab(q, /risk-free rate is ([\d.]+)%/)), rest };
};

// ---------------------------------------------------------------- c1

const withRight = figureTemplate({
  id: 'V10.npv-with-the-right',
  conceptId: 'c1',
  difficulty: 'easy',
  format: LAKHS,
  build(rng) {
    const s = pickPlant(rng);
    const loses = rng.pick([true, true, false]);
    const npv = (loses ? -1 : 1) * rng.step(2, 12, 0.5);
    const right = rng.step(8, 24, 0.5);
    const fee = rng.step(1, 6, 0.5);
    const answer = tidy(npv + right - fee);
    if (answer < 1 || Math.abs(npv) === fee) return null;
    return {
      text: `Judged as if nothing could be changed later, ${s.plan} of ${s.firm} has an NPV of ${lakh(npv)}. For ${lakh(fee)} more, paid today, the firm can secure the right to ${s.grow} later at a fixed price. An adviser finds that this right is worth ${lakh(right)} today. What is the plan worth in all if the firm pays for the right?`,
      hints: ['What does the right add after its own price?', 'Mind the sign of the first figure.'],
      working: [
        { title: 'Right after its price', text: `${lakh(right)} − ${lakh(fee)} = ${lakh(tidy(right - fee))}` },
        { title: 'Whole plan', text: `${lakh(npv)} + ${lakh(tidy(right - fee))} = ${lakh(answer)}` },
      ],
      explanation: `The plan is worth ${lakh(answer)}. The NPV without rights is called the static NPV. With the worth of the rights it becomes the **expanded** or **strategic** NPV.`,
      answer,
      errors: keyed(rng, [
        err(tidy(npv + right), 'Left out the price of the right.', `${lakh(fee)} is paid today for it.`),
        err(tidy(right - fee), 'Left out the plan itself.', `Its NPV without the right is ${lakh(npv)}.`),
        err(tidy(-npv + right - fee), 'Dropped the sign of the static NPV.', `It is ${npv < 0 ? 'a loss and is taken off' : 'a gain and is added'}.`),
        err(tidy(npv + right + fee), 'Added the price of the right.', 'The firm pays it.'),
        err(right, 'Gave the worth of the right alone.', 'The plan has a value of its own, and the right has a price.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [npv = NaN, fee = NaN, right = NaN] = lakhs(q);
    return npv - fee + right;
  },
});

const WAYS = { with: 'Go ahead and pay for the right', without: 'Go ahead without the right', drop: 'Give up the plan, worth nil' };
/** Draws first which way out is to be right, so that none is rare. */
const thirds = <R>(build: (rng: Rng, want: 'with' | 'without' | 'drop') => R | null) => (rng: Rng): R | null => {
  const want = rng.pick(['with', 'without', 'drop'] as const);
  return patiently((r) => build(r, want), 400)(rng);
};
const decide = computedTextTemplate({
  id: 'V10.go-ahead-with-or-without-the-right',
  conceptId: 'c1',
  difficulty: 'medium',
  build: thirds((rng, want) => {
    const s = pickPlant(rng);
    const pv = rng.step(60, 180, 5);
    const outlay = pv + rng.step(-15, 20, 1);
    const [right, fee] = [rng.step(3, 18, 0.5), rng.step(1, 12, 0.5)];
    const npv = pv - outlay;
    const whole = tidy(npv + right - fee);
    const best = Math.max(0, npv, whole);
    const is = best === 0 ? 'drop' : best === whole ? 'with' : 'without';
    const others = [0, npv, whole].filter((x) => x !== best);
    if (is !== want || npv === 0 || others.length < 2 || others.some((x) => best - x < 1) || npv + right <= 0) return null;
    const say = { with: `${WAYS.with}, worth ${lakh(whole)}`, without: `${WAYS.without}, worth ${lakh(npv)}`, drop: WAYS.drop };
    const free = `${WAYS.with}, worth ${lakh(tidy(npv + right))}`;
    const wrong = {
      with: err(say.with, npv > 0 ? 'Paid more for the right than it is worth.' : 'Took the gain from the right for the whole.', `The right adds ${lakh(right)} and costs ${lakh(fee)}. The whole plan would be worth ${lakh(whole)}.`, is === 'without' ? true : undefined),
      without: err(say.without, npv > 0 ? 'Left the right alone.' : 'Went ahead with a loss.', npv > 0 ? `The right adds ${lakh(right)} and costs only ${lakh(fee)}.` : 'Without the right the plan destroys value.'),
      drop: err(say.drop, npv < 0 ? 'Looked at the static NPV only.' : 'Dropped a plan that gains.', `The best way is worth ${lakh(best)}.`, is === 'with' ? true : undefined),
      free: err(free, 'Left out the price of the right.', `${lakh(fee)} has to be paid for it today.`, is === 'drop' ? true : undefined),
    };
    return {
      text: `The cash flows of ${s.plan} planned by ${s.firm} have a present value of ${lakh(pv)}. The outlay is ${lakh(outlay)}. For another ${lakh(fee)} today, the firm would get the right to sell the plant to its maker at a fixed price later on. This right is worth ${lakh(right)} today. The plan can also be carried out without it. What should the firm do?`,
      conventions: ['The offer of the right holds only together with the plan.'],
      hints: ['There are three ways: without the right, with it, or not at all. What is each worth?'],
      working: [
        { title: 'Without the right', text: `${lakh(pv)} − ${lakh(outlay)} = ${lakh(npv)}` },
        { title: 'With the right', text: `${lakh(npv)} + ${lakh(right)} − ${lakh(fee)} = ${lakh(whole)}` },
        { title: 'Best', text: is === 'drop' ? 'Both are below nil, so the plan is given up.' : `The higher one is ${lakh(best)}, and it is above nil.` },
      ],
      explanation: is === 'with' ? `With the right the plan is worth ${lakh(whole)}. ${npv < 0 ? 'The right turns a loss into a gain.' : 'The right adds more than it costs.'}` : is === 'without' ? `The plan is worth ${lakh(npv)} by itself. The right costs more than it adds, so it is left alone.` : `The right costs too much to save this plan. Even with it, the worth is ${lakh(whole)}.`,
      correct: say[is],
      errors: (['with', 'without', 'drop', 'free'] as const).filter((k) => k !== is).map((k) => wrong[k]),
    };
  }),
  check(q) {
    const [pv = NaN, outlay = NaN, fee = NaN, right = NaN] = lakhs(q);
    const alone = netPresentValue(0, outlay, [pv]);
    const ways = [[`${WAYS.with}, worth ${lakh(alone + right - fee)}`, alone + right - fee], [`${WAYS.without}, worth ${lakh(alone)}`, alone], [WAYS.drop, 0]] as [string, number][];
    return at(at(ways.sort((a, b) => b[1] - a[1]), 0), 0) as string;
  },
});

// ---------------------------------------------------------------- c3

const chance = figureTemplate({
  id: 'V10.risk-neutral-chance',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    if (p === null || Math.abs(l.q - 0.5) < 0.02) return null;
    const g = 1 + l.ratePct / 100;
    return {
      text: `${s.firm} wants to value a right that goes with ${s.plan}. ${moves(l, p)} What is the **risk-neutral** chance of the good case?`,
      conventions: ['The plant pays out no cash during the year.'],
      hints: ['At this chance the plant would earn just the risk-free rate.', `What would ${lakh(l.v)} grow to in a year at ${l.ratePct}%?`],
      working: [
        { title: 'Worth now with risk-free growth', text: `${lakh(l.v)} × ${q3(g)} = ${lakh(tidy(l.v * g))}` },
        { title: 'Chance of the good case', text: `${qText(l)}, that is ${tidy(l.q * 100)}%` },
      ],
      explanation: `The chance is ${tidy(l.q * 100)}%. It is no forecast. The board’s own ${p}% is not needed, since the view of the good and the bad case is already in today’s worth of ${lakh(l.v)}.`,
      answer: l.q * 100,
      errors: keyed(rng, [
        err((1 - l.q) * 100, 'Gave the chance of the bad case.', `The distance from the bad case, ${lakh(l.bad)}, goes on top of the fraction.`),
        err(p, 'Gave the board’s forecast.', 'A risk-neutral chance follows from the worths and the risk-free rate.'),
        err(((l.v - l.bad) / (l.good - l.bad)) * 100, 'Left out the growth at the risk-free rate.', `${lakh(l.v)} is worth ${lakh(tidy(l.v * g))} in a year.`),
        err(((l.v * g - l.bad) / (l.good - l.v)) * 100, 'Divided by the rise alone.', 'Below the line stands the whole distance between the two cases.'),
      ].filter((e) => e.value < 100), 3),
    };
  },
  check(q) {
    const { m } = readMoves(q);
    return 100 * neutralChance(m);
  },
});

const expand = figureTemplate({
  id: 'V10.right-to-grow-in-a-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const share = rng.pick([20, 25, 30, 40, 50]);
    const cost = rng.step(10, 90, 1);
    const [up, down] = [tidy((share * l.good) / 100 - cost), tidy((share * l.bad) / 100 - cost)];
    if (p === null || up < 4 || down > -3 || (share * l.v) / 100 - cost > 0.6 * up) return null;
    const answer = back(l.q * up, l);
    return {
      text: `${s.firm} runs ${s.plan}. ${moves(l, p)} At the end of the year the firm may ${s.grow} for ${lakh(cost)}. This would raise the worth of the plant at that time by ${share}%. What is this right worth today?`,
      conventions: [NEUTRAL, ONCE],
      hints: ['What does growing bring in each case? When will the firm leave it?', 'Then the risk-neutral chance of the good case.'],
      working: [
        { title: 'Good case', text: `${share}% of ${lakh(l.good)} − ${lakh(cost)} = ${lakh(up)}` },
        { title: 'Bad case', text: `${share}% of ${lakh(l.bad)} = ${lakh(tidy((share * l.bad) / 100))}, less than ${lakh(cost)}. The right is not used: nil` },
        { title: 'Risk-neutral chance', text: qText(l) },
        { title: 'Today', text: `${q3(l.q)} × ${lakh(up)} ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(answer)}` },
      ],
      explanation: `The right is worth ${lakh(answer)}. It works like a call on ${share}% of the plant with an exercise price of ${lakh(cost)}.`,
      answer,
      errors: keyed(rng, [
        err(back((p / 100) * up, l), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
        err(l.q * up, 'Did not discount.', 'The gain comes in a year.'),
        err(back(l.q * up + (1 - l.q) * down, l), 'Grew in the bad case too.', 'A right need not be used. In the bad case it brings nil.'),
        err(back((1 - l.q) * up, l), 'Exchanged the two chances.', `The good case has ${q3(l.q)}.`),
        err(back(l.q * tidy((share * l.good) / 100), l), 'Left out the cost of growing.', `${lakh(cost)} is paid when the right is used.`),
      ].filter((e) => e.value > 0), 3),
    };
  }),
  check(q) {
    const { v, m, rest } = readMoves(q);
    return rightOnTree(v, m, 1, toGrow(grab(q, /by ([\d.]+)%\. What/) / 100, at(rest, 0)));
  },
});

const sellOut = figureTemplate({
  id: 'V10.right-to-sell-in-a-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const price = rng.step(40, 220, 1);
    if (p === null || price - l.bad < 5 || price > l.v) return null;
    const pay = tidy(price - l.bad);
    const answer = back((1 - l.q) * pay, l);
    return {
      text: `${s.firm} is about to build ${s.plan}. ${moves(l, p)} The maker of the machines promises to buy the whole plant for ${lakh(price)} at the end of the year if the firm then wants to sell. What is this promise worth today?`,
      conventions: [NEUTRAL, ONCE],
      hints: ['In which case will the firm sell? What does it gain then?', 'Which chance belongs to that case?'],
      working: [
        { title: 'Good case', text: `The plant is worth ${lakh(l.good)}, more than ${lakh(price)}. The firm keeps it: nil` },
        { title: 'Bad case', text: `${lakh(price)} − ${lakh(l.bad)} = ${lakh(pay)}` },
        { title: 'Risk-neutral chances', text: `Good: ${qText(l)}. Bad: ${q3(1 - l.q)}` },
        { title: 'Today', text: `${q3(1 - l.q)} × ${lakh(pay)} ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(answer)}` },
      ],
      explanation: `The promise is worth ${lakh(answer)}. It is a put on the plant: the firm may sell at a fixed price and will do so only when the plant is worth less.`,
      answer,
      errors: keyed(rng, [
        err(back(l.q * pay, l), 'Used the chance of the good case.', 'The firm sells in the bad case.'),
        err(back((1 - p / 100) * pay, l), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
        err((1 - l.q) * pay, 'Did not discount.', 'The gain comes in a year.'),
        err(back((1 - l.q) * price, l), 'Took the whole price as a gain.', `By selling, the firm gives away a plant worth ${lakh(l.bad)}.`),
        err(back(pay, l), 'Took the bad case for certain.', `Its risk-neutral chance is ${q3(1 - l.q)}.`),
      ], 3),
    };
  }),
  check(q) {
    const { v, m, rest } = readMoves(q);
    return rightOnTree(v, m, 1, toLeave(at(rest, 0)));
  },
});

// ---------------------------------------------------------------- c4

const shrink = figureTemplate({
  id: 'V10.right-to-shrink-in-a-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const share = rng.pick([20, 25, 30, 40, 50]);
    const saved = rng.step(10, 80, 1);
    const [up, down] = [tidy(saved - (share * l.good) / 100), tidy(saved - (share * l.bad) / 100)];
    if (p === null || down < 4 || up > -3) return null;
    const answer = back((1 - l.q) * down, l);
    return {
      text: `${s.firm} runs ${s.plan}. ${moves(l, p)} At the end of the year the firm may ${s.shrink}. This would bring in ${lakh(saved)} at once and lower the worth of the plant at that time by ${share}%. What is this right worth today?`,
      conventions: [NEUTRAL, ONCE],
      hints: ['What does the firm give up in each case, and what does it receive?'],
      working: [
        { title: 'Good case', text: `Given up: ${share}% of ${lakh(l.good)} = ${lakh(tidy((share * l.good) / 100))}, more than ${lakh(saved)}. Not used: nil` },
        { title: 'Bad case', text: `${lakh(saved)} − ${share}% of ${lakh(l.bad)} = ${lakh(down)}` },
        { title: 'Risk-neutral chances', text: `Good: ${qText(l)}. Bad: ${q3(1 - l.q)}` },
        { title: 'Today', text: `${q3(1 - l.q)} × ${lakh(down)} ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(answer)}` },
      ],
      explanation: `The right to contract is worth ${lakh(answer)}. It is a put on ${share}% of the plant with an exercise price of ${lakh(saved)}. The rest of the plant runs on.`,
      answer,
      errors: keyed(rng, [
        err(back(l.q * down, l), 'Used the chance of the good case.', 'The firm shrinks in the bad case.'),
        err(back((1 - l.q) * saved, l), 'Left out what is given up.', `${share}% of the plant goes, worth ${lakh(tidy((share * l.bad) / 100))} in the bad case.`),
        err(back((1 - p / 100) * down, l), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
        err((1 - l.q) * down, 'Did not discount.', 'The gain comes in a year.'),
        err(back(tidy(saved - (share * l.v) / 100), l), 'Used the worth of today.', 'What is given up depends on the worth at the end of the year.'),
      ].filter((e) => e.value > 0), 3),
    };
  }),
  check(q) {
    const { v, m, rest } = readMoves(q);
    return rightOnTree(v, m, 1, toLeave(at(rest, 0), grab(q, /at that time by ([\d.]+)%/) / 100));
  },
});

const twoYears = figureTemplate({
  id: 'V10.right-to-sell-in-two-years',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng, 100, 400);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const [top, mid, low] = worths(l.v, l, 2).map(tidy) as [number, number, number];
    const price = rng.step(50, 500, 1);
    if (p === null || ![top, mid, low].every(Number.isInteger) || price > 1.1 * l.v || price - low < 10 || Math.abs(price - mid) < 4) return null;
    const both = price > mid;
    if (both !== rng.pick([true, false])) return null;
    const g = 1 + l.ratePct / 100;
    const [w, n] = [1 - l.q, l.q];
    const [payMid, payLow] = [Math.max(0, price - mid), price - low];
    const answer = (2 * n * w * payMid + w * w * payLow) / (g * g);
    return {
      text: `The later cash flows of ${s.plan} planned by ${s.firm} are worth ${lakh(l.v)} today. In each of the next two years this worth will either rise to ${q3(l.up)} times or fall to ${q3(l.down)} times what it was. The board gives a rise a chance of ${p}%. A buyer promises to take over the plant for ${lakh(price)} at the end of **year 2**, if the firm then wants to sell. The risk-free rate is ${l.ratePct}% a year. What is the promise worth today?`,
      conventions: [NEUTRAL, 'The plant pays out no cash in the two years.'],
      hints: ['What can the plant be worth after two years? There are three values.', `Two paths lead to ${lakh(mid)}.`],
      working: [
        { title: 'Worth after two years', text: `${lakh(top)}, ${lakh(mid)} or ${lakh(low)}` },
        { title: 'Gain from selling', text: `nil, ${payMid === 0 ? 'nil' : lakh(payMid)} or ${lakh(payLow)}` },
        { title: 'Risk-neutral chance of a rise', text: `(${q3(g)} − ${q3(l.down)}) ÷ (${q3(l.up)} − ${q3(l.down)}) = ${q3(n)}, so ${q3(w)} for a fall` },
        { title: 'Average gain', text: `${payMid === 0 ? '' : `2 × ${q3(n)} × ${q3(w)} × ${lakh(payMid)} + `}${q3(w)} × ${q3(w)} × ${lakh(payLow)} = ${lakh((answer * g * g))}` },
        { title: 'Today', text: `${lakh(answer * g * g)} ÷ ${q3(g)}² = ${lakh(answer)}` },
      ],
      explanation: `The promise is worth ${lakh(answer)}. ${both ? 'It is used in the middle case as well, and two paths lead there.' : 'It is used only after two falls. In the middle case the plant is worth more than the price.'}`,
      answer,
      errors: keyed(rng, [
        err((answer * g * g) / g, 'Discounted for one year only.', 'The gain comes after two years.'),
        both ? err((n * w * payMid + w * w * payLow) / (g * g), 'Counted one path to the middle case.', 'A rise and then a fall, or a fall and then a rise: two paths.') : err((w * payLow) / (g * g), 'Weighed two falls with the chance of one.', `Two falls have ${q3(w)} × ${q3(w)}.`),
        err((2 * n * w * payMid + n * n * payLow) / (g * g), 'Exchanged the chances of a rise and a fall.', `A fall has ${q3(w)}.`),
        err((2 * (p / 100) * (1 - p / 100) * payMid + (1 - p / 100) ** 2 * payLow) / (g * g), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
        err(answer * g * g, 'Did not discount.', 'The gain comes after two years.'),
      ], 4),
    };
  }, 200),
  check(q) {
    const [v = NaN, price = NaN] = lakhs(q);
    const m = { up: grab(q, /rise to ([\d.]+\d) times/), down: grab(q, /fall to ([\d.]+\d) times/), ratePct: grab(q, /risk-free rate is ([\d.]+)%/) };
    return rightOnTree(v, m, 2, toLeave(price));
  },
});

const earlySale = computedTextTemplate({
  id: 'V10.sell-now-or-keep-a-year-more',
  conceptId: 'c4',
  difficulty: 'complex',
  build: evenly((rng, wanted) => {
    const s = pickPlant(rng);
    const l = pickLot(rng, 80, 240);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const price = rng.step(60, 300, 1);
    if (p === null || price >= l.good - 4 || price - l.bad < 6 || price <= l.v) return null;
    const keep = back(l.q * l.good + (1 - l.q) * price, l);
    const sell = price > keep;
    if (sell !== wanted || Math.abs(price - keep) < 1.5) return null;
    const say = (x: number) => (price > x ? `Sell now: going on is worth only ${lakh2(x)}` : `Go on: this is worth ${lakh2(x)}, more than the price`);
    const pool = [
      err(say((p / 100) * l.good + (1 - p / 100) * price), 'Took the board’s forecast and did not discount.', 'Use risk-neutral chances and bring the sums back one year.'),
      err(say(l.v), 'Left out the right to sell next year.', `If the firm goes on, it can still sell for ${lakh(price)} in a year.`),
      err(say(l.q * l.good + (1 - l.q) * price), 'Did not discount.', 'The sums of next year have to be brought back one year.'),
      err(say(back((p / 100) * l.good + (1 - p / 100) * price, l)), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
      err(say(back((1 - l.q) * l.good + l.q * price, l)), 'Exchanged the two chances.', `The good case has ${q3(l.q)}.`),
    ].filter((e, i, xs) => e.value !== say(keep) && xs.findIndex((y) => y.value === e.value) === i);
    // Both ways out must be on offer, with sums that lie apart.
    const far = pool.filter((e) => Math.abs(Number(/(\d+\.\d\d) lakh/.exec(e.value)?.[1]) - keep) > 0.6);
    const other = far.filter((e) => e.value.startsWith('Sell') !== sell);
    const same = far.filter((e) => e.value.startsWith('Sell') === sell);
    if (other.length < 2 || same.length < 1) return null;
    const picked = [...rng.shuffle(other).slice(0, 2), rng.pick(same)];
    return {
      text: `${s.firm} has had a poor year with ${s.plan}. The later cash flows are now worth ${lakh(l.v)}. In a year this worth will be ${lakh(l.good)} if things go well and ${lakh(l.bad)} if not. The board gives the good case a chance of ${p}%. A contract lets the firm sell the whole plant for ${lakh(price)}, **either now or in a year**. The risk-free rate is ${l.ratePct}% a year. What should the firm do?`,
      conventions: [NEUTRAL, 'The plant pays out no cash during the year. Amounts in the options are rounded to two decimal places.'],
      hints: ['What will the firm have in a year in each case, if it goes on?', 'It will then take the better of plant and price.'],
      working: [
        { title: 'In a year', text: `Good case: keep the plant, ${lakh(l.good)}. Bad case: sell, ${lakh(price)}` },
        { title: 'Risk-neutral chance', text: qText(l) },
        { title: 'Going on, today', text: `(${q3(l.q)} × ${lakh(l.good)} + ${q3(1 - l.q)} × ${lakh(price)}) ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(keep)}` },
        { title: 'Compare', text: `${lakh(price)} now against ${lakh(keep)}` },
      ],
      explanation: sell ? `Sell now. The plant with its right is worth ${lakh(keep)}, and the price of ${lakh(price)} is higher. A put can be worth using early, since the money comes sooner.` : `Go on. The plant with its right is worth ${lakh(keep)}. Selling now would bring ${lakh(price)} but give away the chance of ${lakh(l.good)}.`,
      correct: say(keep),
      errors: picked.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }, 200),
  check(q) {
    const { v, m, rest } = readMoves(q);
    const price = at(rest, 0);
    const keep = v + rightOnTree(v, m, 1, toLeave(price));
    return price > keep ? `Sell now: going on is worth only ${lakh2(keep)}` : `Go on: this is worth ${lakh2(keep)}, more than the price`;
  },
});

const allWays = figureTemplate({
  id: 'V10.npv-with-the-best-way-in-each-case',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const outlay = l.v + rng.int(-3, 12);
    const share = rng.pick([20, 25, 30, 40, 50]);
    const cost = rng.step(10, 90, 1);
    const price = rng.step(40, 200, 1);
    const [upGrow, downGrow] = [tidy((share * l.good) / 100 - cost), tidy((share * l.bad) / 100 - cost)];
    const downSell = price - l.bad;
    if (upGrow < 4 || downGrow > -2 || price > l.v || downSell < 4 || outlay === l.v) return null;
    const grown = tidy(l.good + upGrow);
    const answer = back(l.q * grown + (1 - l.q) * price, l) - outlay;
    if (answer < 2) return null;
    const stat = l.v - outlay;
    return {
      text: `${s.firm} plans ${s.plan} for an outlay of ${lakh(outlay)}. The later cash flows are worth ${lakh(l.v)} today. In a year they will be worth ${lakh(l.good)} if things go well and ${lakh(l.bad)} if not. At that time the firm may go on as before, or ${s.grow} for ${lakh(cost)} and so raise the worth by ${share}%, or sell the whole plant for ${lakh(price)}. It can do only one of these. The risk-free rate is ${l.ratePct}% a year. What is the NPV of the plan **with** these rights?`,
      conventions: [NEUTRAL, 'The plant pays out no cash during the year.'],
      hints: ['Settle the best way for the good case, then for the bad case.', 'Average both, bring them back a year, take off the outlay.'],
      working: [
        { title: 'Good case', text: `Go on ${lakh(l.good)}; grow ${lakh(l.good)} + ${share}% − ${lakh(cost)} = ${lakh(grown)}; sell ${lakh(price)}. Best: grow` },
        { title: 'Bad case', text: `Go on ${lakh(l.bad)}; grow ${lakh(tidy(l.bad + downGrow))}; sell ${lakh(price)}. Best: sell` },
        { title: 'Risk-neutral chance', text: qText(l) },
        { title: 'Today', text: `(${q3(l.q)} × ${lakh(grown)} + ${q3(1 - l.q)} × ${lakh(price)}) ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(answer + outlay)}` },
        { title: 'Less outlay', text: `${lakh(answer + outlay)} − ${lakh(outlay)} = ${lakh(answer)}` },
      ],
      explanation: `The plan is worth ${lakh(answer)}. Without rights it would be ${lakh(l.v)} − ${lakh(outlay)} = ${lakh(stat)}. The two rights together add ${lakh(answer - stat)}.`,
      answer,
      errors: keyed(rng, [
        err(back(l.q * l.good + (1 - l.q) * price, l) - outlay, 'Left out the right to grow.', `In the good case growing adds ${lakh(upGrow)}.`),
        err(back(l.q * grown + (1 - l.q) * l.bad, l) - outlay, 'Left out the right to sell.', `In the bad case selling adds ${lakh(downSell)}.`),
        err(answer - stat, 'Gave what the rights add.', 'The question asks for the NPV of the whole plan.'),
        err(l.q * grown + (1 - l.q) * price - outlay, 'Did not discount.', 'The sums of next year have to be brought back one year.'),
        err(back(l.q * tidy(grown + cost) + (1 - l.q) * price, l) - outlay, 'Left out the cost of growing.', `${lakh(cost)} is paid in the good case.`),
        err(back((1 - l.q) * grown + l.q * price, l) - outlay, 'Exchanged the two chances.', `The good case has ${q3(l.q)}.`),
      ].filter((e) => e.value > 0), 4),
    };
  }, 100),
  check(q) {
    const [outlay = NaN, v = NaN, good = NaN, bad = NaN, cost = NaN, price = NaN] = lakhs(q);
    const m = movesOf(v, good, bad, grab(q, /risk-free rate is ([\d.]+)%/));
    const share = grab(q, /raise the worth by ([\d.]+)%/) / 100;
    const best = (x: number) => Math.max(x, x * (1 + share) - cost, price);
    return stepBack(best(good), best(bad), m) - outlay;
  },
});

// ---------------------------------------------------------------- c5

const LICENCES = ['The state gives the firm the site for one year', 'The firm holds the permit for one year', 'The land is reserved for the firm for one year'] as const;

const waitWorth = figureTemplate({
  id: 'V10.worth-of-a-plan-that-can-wait',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const p = boardChance(rng, l.q);
    const cost = rng.step(50, 260, 1);
    const pay = l.good - cost;
    if (p === null || pay < 6 || cost - l.bad < 5 || Math.abs(l.v - cost) < 1) return null;
    const answer = back(l.q * pay, l);
    if (answer <= Math.max(0, l.v - cost) + 1) return null;
    return {
      text: `${s.firm} plans ${s.plan}. ${rng.pick(LICENCES)}, so it can wait and decide at the end of the year. The outlay will then still be ${lakh(cost)}. ${moves(l, p)} What is the plan worth today if the firm waits?`,
      conventions: [NEUTRAL, 'Nothing is lost by waiting: the worth in a year is that of a plant built then.'],
      hints: ['In which case will the firm build at the end of the year?'],
      working: [
        { title: 'Good case', text: `Build: ${lakh(l.good)} − ${lakh(cost)} = ${lakh(pay)}` },
        { title: 'Bad case', text: `${lakh(l.bad)} is less than ${lakh(cost)}. Do not build: nil` },
        { title: 'Risk-neutral chance', text: qText(l) },
        { title: 'Today', text: `${q3(l.q)} × ${lakh(pay)} ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(answer)}` },
      ],
      explanation: `The plan that waits is worth ${lakh(answer)}. Building at once would give ${lakh(l.v)} − ${lakh(cost)} = ${lakh(l.v - cost)}. The chance to build is a call: the outlay is its exercise price.`,
      answer,
      errors: keyed(rng, [
        err(back((p / 100) * pay, l), 'Used the board’s forecast with the risk-free rate.', 'The risk-free rate belongs to risk-neutral chances only.'),
        err(back(l.q * pay + (1 - l.q) * (l.bad - cost), l), 'Built in the bad case too.', 'A firm that waits leaves the plan alone in the bad case.'),
        err(l.q * pay, 'Did not discount.', 'The gain comes in a year.'),
        err(back(l.q * l.good, l) - cost, 'Took off the whole outlay, without chance or discount.', 'It is paid in a year, and only in the good case.'),
        l.v > cost ? err(back(l.q * pay, l) + (l.v - cost), 'Added the NPV of building now.', 'The firm can build once: now or later.') : err(back(l.q * pay, l) + (cost - l.v), 'Added the loss that building now would bring.', 'Nobody has to build at a loss today. This loss is no part of the right.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 60),
  check(q) {
    const [cost = NaN, v = NaN, good = NaN, bad = NaN] = lakhs(q);
    return rightOnTree(v, movesOf(v, good, bad, grab(q, /risk-free rate is ([\d.]+)%/)), 1, toStart(cost));
  },
});

const waitAdds = figureTemplate({
  id: 'V10.what-the-right-to-wait-adds',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const pv = rng.step(60, 200, 2);
    const npv = rng.pick([-1, 1, 1]) * rng.step(2, 14, 1);
    const right = rng.step(6, 32, 0.5);
    const answer = tidy(right - Math.max(0, npv));
    if (answer < 1.5) return null;
    const outlay = pv - npv;
    return {
      text: `${s.firm} can build ${s.plan} now for ${lakh(outlay)}. The cash flows would be worth ${lakh(pv)}. The firm can also keep the site and decide later. Valued as a call, the plan that may start now or later is worth ${lakh(right)} today. How much does the freedom to wait **add**, compared with a firm that must decide now or never?`,
      hints: ['What would the other firm do, and what would it have?'],
      working: [
        { title: 'Now or never', text: `${lakh(pv)} − ${lakh(outlay)} = ${lakh(npv)}${npv < 0 ? ', so the plan would be dropped: nil' : ', so the firm would build'}` },
        { title: 'Added by the freedom to wait', text: `${lakh(right)} − ${npv < 0 ? 'nil' : lakh(npv)} = ${lakh(answer)}` },
      ],
      explanation: npv < 0 ? `The freedom adds ${lakh(answer)}, the whole value of the call. A firm that must decide now would not build and would have nothing.` : `The freedom adds ${lakh(answer)}. The call already contains the NPV of ${lakh(npv)}, so it must not be added to it. The firm builds only once.`,
      answer,
      errors: keyed(rng, npv < 0 ? [
        err(tidy(right + npv), 'Took off a loss that nobody has to bear.', 'A firm that must decide now would leave the plan alone.'),
        err(tidy(right - npv), 'Counted the loss as saved.', 'Nobody would build at a loss. The other firm has nil.'),
        err(-npv, 'Gave the loss from building now.', 'The right adds what the call is worth above nil.'),
      ] : [
        err(right, 'Gave the whole value of the call.', `${lakh(npv)} of it would be there without waiting.`),
        err(tidy(right + npv), 'Added the NPV to the call.', 'The firm can build once: now or later.'),
        err(npv, 'Gave the NPV of building now.', 'This is what the other firm has.'),
      ], 2),
    };
  }),
  check(q) {
    const [outlay = NaN, pv = NaN, right = NaN] = lakhs(q);
    return right - Math.max(0, pv - outlay);
  },
});

const nowOrWait = computedTextTemplate({
  id: 'V10.build-now-or-hold-the-right',
  conceptId: 'c5',
  difficulty: 'complex',
  build: evenly((rng, wanted) => {
    const s = pickPlant(rng);
    const l = pickLot(rng);
    if (l === null) return null;
    const lost = rng.step(3, 30, 1);
    const cost = rng.step(50, 260, 1);
    const pay = l.good - cost;
    const v = l.v + lost;
    const npv = v - cost;
    if (pay < 5 || cost - l.bad < 5 || npv < 1.5) return null;
    const wait = back(l.q * pay, l);
    if (npv > wait !== wanted || Math.abs(npv - wait) < 1) return null;
    const [N, W] = ['Build now', 'Wait a year'];
    const say = (n: string, x: number) => `${n}, worth ${lakh2(x)}`;
    const wrongQ = (v * (1 + l.ratePct / 100) - l.bad) / (l.good - l.bad);
    const correct = npv > wait ? say(N, npv) : say(W, wait);
    const slips = [
      err(npv > wait ? say(W, wait) : say(N, npv), 'Took the weaker way.', `The other way is worth ${lakh(Math.max(npv, wait))}.`),
      err(say(W, back(wrongQ * pay, l)), 'Left the lost receipts in the worth.', `A firm that waits holds a claim on ${lakh(l.v)}, not on ${lakh(v)}.`),
      err(say(W, l.q * pay), 'Did not discount.', 'The gain comes in a year.'),
      err(say(N, npv - lost), 'Took the lost receipts off the wrong plan.', 'They are lost only if the firm waits.'),
    ].filter((e) => e.value !== correct && (npv - lost > 0.5 || !e.value.startsWith(N) || e.value === say(N, npv)));
    if (wrongQ >= 1 || new Set(slips.map((e) => e.value)).size < 3) return null;
    return {
      text: `${s.firm} can build ${s.plan} now for ${lakh(cost)}, or decide in a year at the same outlay. Built now, the cash flows are worth ${lakh(v)} today. A year’s delay would lose the receipts of the first year, which are worth ${lakh(lost)} of this. The rest is worth ${lakh(l.v)} today; in a year it will be worth ${lakh(l.good)} if things go well and ${lakh(l.bad)} if not. The risk-free rate is ${l.ratePct}% a year. What should the firm do?`,
      conventions: [NEUTRAL, 'The site can wait for one year, not longer. Amounts in the options are rounded to two decimal places.'],
      hints: ['On which worth does the firm hold a right if it waits?', 'Compare the right with the NPV of building now.'],
      working: [
        { title: 'Build now', text: `${lakh(v)} − ${lakh(cost)} = ${lakh(npv)}` },
        { title: 'In a year', text: `Good case: ${lakh(l.good)} − ${lakh(cost)} = ${lakh(pay)}. Bad case: do not build, nil` },
        { title: 'Risk-neutral chance', text: qText(l) },
        { title: 'Wait', text: `${q3(l.q)} × ${lakh(pay)} ÷ ${q3(1 + l.ratePct / 100)} = ${lakh(wait)}` },
      ],
      explanation: npv > wait ? `Build now. Waiting would avoid the bad case, but it gives away receipts worth ${lakh(lost)}. They work like a dividend that the holder of a call does not get.` : `Wait. The right is worth ${lakh(wait)}, more than the ${lakh(npv)} from building now, even after receipts of ${lakh(lost)} are lost. A positive NPV is not enough if waiting is worth more.`,
      correct,
      errors: slips.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }, 200),
  check(q) {
    const [cost = NaN, v = NaN, lost = NaN, rest = NaN, good = NaN, bad = NaN] = lakhs(q);
    if (Math.abs(v - lost - rest) > 1e-9) return 'worths do not agree';
    const [now, wait] = [v - cost, rightOnTree(rest, movesOf(rest, good, bad, at(percents(q), 0)), 1, toStart(cost))];
    return now > wait ? `Build now, worth ${lakh2(now)}` : `Wait a year, worth ${lakh2(wait)}`;
  },
});

export const treeTemplates: Template[] = [withRight, decide, chance, expand, sellOut, shrink, twoYears, earlySale, allWays, waitWorth, waitAdds, nowOrWait].map((t) => twoMarks(t as Template));

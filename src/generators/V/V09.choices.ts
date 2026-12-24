/** V09 figure templates: growing (c5), risk read from the tree (c6), and the first step (c7). */
import { table } from '@/content/rich';
import { bestWay, cash, chance, choice, stop, treeEnds, worthToday, type Step } from '@/engine/investment/projectTree';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES } from '../shared/objective';
import { BEST, DATES, FACTORS, LAKH, at, cell, dec, f3, keyed, p1, patiently, pickVenture, readFactors, signed, signedTemplate, tidy, towards, twoMarks, whole } from './V09.shared';

const f = (x: number) => dec(x, 3);
const factors = (k: number, n: number) => Array.from({ length: n }, (_, i) => f3(k, i + 1));
const near = (x: number) => Math.round(x);
const chanceIn = (text: string, re: RegExp) => Number(re.exec(text)?.[1]);

// ---------------------------------------------------------------- c5

const roomToGrow = signedTemplate({
  id: 'V09.expected-npv-with-room-to-grow',
  conceptId: 'c5',
  difficulty: 'medium',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const [f1, f2] = factors(k, 2) as [number, number];
    const p = rng.pick([0.4, 0.5, 0.6, 0.7]);
    const [a1, b1, a2, b2] = [rng.int(10, 20), rng.int(3, 8), rng.int(10, 20), rng.int(3, 8)].map((x) => x * LAKH) as [number, number, number, number];
    const cost = rng.int(8, 18) * LAKH;
    const large = a2 + rng.int(14, 34) * LAKH;
    const gain = (large - a2) * f2 - cost * f1;
    if (gain < 0.8 * LAKH) return null;
    const good = a1 * f1 - cost * f1 + large * f2;
    const poor = b1 * f1 + b2 * f2;
    const pv = p * good + (1 - p) * poor;
    const outlay = Math.round((pv * rng.int(86, 112)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - outlay);
    const without = tidy(answer - p * gain);
    if (!whole(answer, without) || Math.abs(answer) < 30000) return null;
    return {
      text: `${v.firm} can start ${v.plan} for ${rupees(outlay)}. It runs for two years. Year 1 is good with a chance of ${p1(p)}, and year 2 is then like year 1. After a good year 1 the firm can ${v.grow} for ${rupees(cost)}, paid at the end of year 1. Year 2 then brings ${rupees(large)} instead of ${rupees(a2)}. After a poor year 1 growth would not pay. What is the expected NPV if the firm acts sensibly?`,
      tables: [table(['Branch, without growth', 'Year 1', 'Year 2'], [['Good', rupees(a1), rupees(a2)], ['Poor', rupees(b1), rupees(b2)]])],
      conventions: [FACTORS(k, [f1, f2].map(f)), DATES, BEST],
      hints: ['Does the extra flow of year 2 repay the cost of growth, in money of today?', 'Which branch does the growth belong to?'],
      working: [
        { title: 'Growth', text: `(${rupees(large)} − ${rupees(a2)}) × ${f(f2)} − ${rupees(cost)} × ${f(f1)} = ${rupees(tidy(gain))}: grow` },
        { title: 'Good branch', text: `(${rupees(a1)} − ${rupees(cost)}) × ${f(f1)} + ${rupees(large)} × ${f(f2)} = ${rupees(tidy(good))}` },
        { title: 'Poor branch', text: `${rupees(b1)} × ${f(f1)} + ${rupees(b2)} × ${f(f2)} = ${rupees(tidy(poor))}` },
        { title: 'Expected NPV', text: `${p1(p)} × ${rupees(tidy(good))} + ${p1(1 - p)} × ${rupees(tidy(poor))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The expected NPV is ${signed(answer)}. The room to grow adds ${p1(p)} × ${rupees(tidy(gain))} = ${rupees(tidy(p * gain))} to it.${without < 0 && answer > 0 ? ' Without this room the plan would be refused.' : ''}`,
      answer,
      errors: keyed(rng, [
        err(without, 'Left out the growth.', `It adds ${rupees(tidy(gain))} on the good branch, in money of today.`),
        err(tidy(answer + p * cost * f1 - p * cost), 'Did not discount the cost of growth.', 'It is paid at the end of year 1, not now.'),
        err(tidy(answer + p * cost * f1), 'Left out the cost of growth.', `It is ${rupees(cost)} at the end of year 1.`),
        err(tidy(answer - (1 - p) * cost * f1), 'Charged the cost of growth on both branches.', 'After a poor year 1 the firm does not grow.'),
      ].filter((e) => whole(e.value)), 2),
    };
  }, 100),
  check(q) {
    const [outlay = NaN, cost = NaN, large = NaN] = amounts(q);
    const p = chanceIn(q.prompt.text, /chance of (0\.\d)/);
    const good = cash(1, cell(q, 0, 0, 1), choice(['grow', cash(1, -cost, cash(2, large))], ['stay', cash(2, cell(q, 0, 0, 2))]));
    return worthToday(cash(0, -outlay, chance([p, good], [1 - p, cash(1, cell(q, 0, 1, 1), cash(2, cell(q, 0, 1, 2)))])), readFactors(q));
  },
});

const growthTurns = figureTemplate({
  id: 'V09.chance-from-which-growth-pays',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const [f1, f2] = factors(k, 2) as [number, number];
    const cost = rng.int(8, 20) * LAKH;
    const [stayHi, stayLo] = [rng.int(12, 18) * LAKH, rng.int(5, 10) * LAKH];
    const [bigHi, bigLo] = [stayHi + rng.int(14, 34) * LAKH, stayLo + rng.int(1, 7) * LAKH];
    const [up, down] = [(bigHi - stayHi) * f2 - cost * f1, (bigLo - stayLo) * f2 - cost * f1];
    if (up < LAKH || down > -LAKH) return null;
    const share = (a: number, b: number) => (100 * a) / b;
    const answer = share(-down, up - down);
    const raw = [cost - (bigLo - stayLo), bigHi - stayHi - (bigLo - stayLo)] as const;
    const slips = [
      err(share(raw[0], raw[1]), 'Did not discount.', 'The cost is paid a year before the extra flow comes.'),
      err(share(up, up - down), 'Gave the chance of the poor case.', 'At the turning point the good case has the rest of 100%.'),
      err(share(cost * f1 - bigLo * f2, (bigHi - bigLo) * f2), 'Forgot what comes in without growth.', `Without growth, year 2 still brings ${rupees(stayHi)} or ${rupees(stayLo)}.`),
      err(share(cost * f1, (bigHi - stayHi) * f2), 'Took no extra flow for the poor case.', `Growth brings ${rupees(bigLo - stayLo)} more even then.`),
    ].filter((e) => e.value > 1 && e.value < 100);
    if (answer < 15 || answer > 85 || slips.length < 3 || Math.abs(((answer * 100) % 1) - 0.5) < 0.05) return null;
    return {
      text: `At the end of year 1 ${v.firm} can ${v.grow} for ${rupees(cost)}, paid at once. The table shows the flow of year 2, the last one. How likely must a high demand in year 2 be, seen from the end of year 1, so that growing and staying small are **equally good**?`,
      tables: [table(['Demand in year 2', 'After growth', 'Without growth'], [['High', rupees(bigHi), rupees(stayHi)], ['Low', rupees(bigLo), rupees(stayLo)]])],
      conventions: [FACTORS(k, [f1, f2].map(f)), 'Demand is either high or low. Give the chance in per cent, to two decimal places.'],
      hints: ['What does growth add with a high demand, and what does it lose with a low one, in money of today?', 'Set chance × gain equal to (1 − chance) × loss.'],
      working: [
        { title: 'High demand', text: `(${rupees(bigHi)} − ${rupees(stayHi)}) × ${f(f2)} − ${rupees(cost)} × ${f(f1)} = ${signed(tidy(up))}` },
        { title: 'Low demand', text: `(${rupees(bigLo)} − ${rupees(stayLo)}) × ${f(f2)} − ${rupees(cost)} × ${f(f1)} = ${signed(tidy(down))}` },
        { title: 'Turning point', text: `${rupees(tidy(-down))} ÷ (${rupees(tidy(up))} + ${rupees(tidy(-down))}) = ${dec(answer, 2)}%` },
      ],
      explanation: `With a chance above ${dec(answer, 2)}% the firm should grow, below it stay small. The board need not know the exact chance, only on which side of this point it lies.`,
      answer,
      errors: keyed(rng, slips, 3),
    };
  }, 200),
  check(q) {
    const cost = at(amounts(q), 0);
    const [f1 = NaN, f2 = NaN] = readFactors(q);
    // Worth of growth is a straight line in the chance: find where it crosses nil from two points.
    const net = (p: number) => worthToday(cash(1, -cost, chance([p, cash(2, cell(q, 0, 0, 1) - cell(q, 0, 0, 2))], [1 - p, cash(2, cell(q, 0, 1, 1) - cell(q, 0, 1, 2))])), [f1, f2]);
    return (100 * net(0)) / (net(0) - net(1));
  },
});

// ---------------------------------------------------------------- c6

interface Two { outlay: number; p: number; g: number; b: number; year1: [number, number]; year2: [number, number]; sale: number }
/** Two states a year; after a poor year 1 the plan can be sold at the end of year 1. */
const twoYear = (t: Two): Step => {
  const next = (q: number) => chance([q, cash(2, t.year2[0])], [1 - q, cash(2, t.year2[1])]);
  return cash(0, -t.outlay, chance([t.p, cash(1, t.year1[0], next(t.g))], [1 - t.p, cash(1, t.year1[1], choice(['sell', cash(1, t.sale)], ['go on', next(t.b)]))]));
};
const readTwo = (q: Parameters<typeof amounts>[0]): Two => {
  const [outlay = NaN, sale = NaN] = amounts(q);
  const s = q.prompt.text;
  return {
    outlay, sale,
    p: chanceIn(s, /Year 1 is good with a chance of (0\.\d)/),
    g: chanceIn(s, /After a good year 1, year 2 is good with a chance of (0\.\d)/),
    b: chanceIn(s, /after a poor one with a chance of (0\.\d)/),
    year1: [cell(q, 0, 0, 1), cell(q, 0, 0, 2)],
    year2: [cell(q, 0, 1, 1), cell(q, 0, 1, 2)],
  };
};
const twoText = (firm: string, plan: string, it: string, t: Two) =>
  `${firm} plans ${plan} for ${rupees(t.outlay)}. Year 1 is good with a chance of ${p1(t.p)}. After a good year 1, year 2 is good with a chance of ${p1(t.g)}, after a poor one with a chance of ${p1(t.b)}. After a poor year 1 the firm can sell ${it} for ${rupees(t.sale)} at once, and there is no year 2.`;
const twoTable = (t: Two) => table(['Year', 'Good', 'Poor'], [['1', rupees(t.year1[0]), rupees(t.year1[1])], ['2', rupees(t.year2[0]), rupees(t.year2[1])]]);

const lossByTree = figureTemplate({
  id: 'V09.chance-of-a-negative-npv-in-the-tree',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: towards(['sell loses', 'sell wins', 'on', 'on'], (rng, wanted) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const fs = factors(k, 2) as [number, number];
    const t: Two = {
      outlay: rng.int(16, 36) * LAKH, sale: rng.int(4, 24) * LAKH, p: rng.pick([0.4, 0.5, 0.6, 0.7]), g: rng.pick([0.6, 0.7, 0.8, 0.9]), b: rng.pick([0.1, 0.2, 0.3, 0.4]),
      year1: [rng.int(14, 26) * LAKH, rng.int(4, 12) * LAKH], year2: [rng.int(16, 30) * LAKH, rng.int(3, 10) * LAKH],
    };
    const step = twoYear(t);
    const ends = treeEnds(step, fs);
    const sells = ends.length === 3;
    const on = (t.b * t.year2[0] + (1 - t.b) * t.year2[1]) * fs[1];
    if (ends.some((e) => Math.abs(e.x) < 40000) || Math.abs(on - t.sale * fs[0]) < 60000 || t.sale > t.outlay) return null;
    const lose = (xs: readonly { p: number; x: number }[]) => tidy(100 * sum(xs.filter((e) => e.x < 0).map((e) => e.p)));
    const answer = lose(ends);
    const kind = !sells ? 'on' : at(ends, 2).x < 0 ? 'sell loses' : 'sell wins';
    if (kind !== wanted || answer <= 0 || answer > 75) return null;
    const poor = (x: number) => -t.outlay + t.year1[1] * fs[0] + x;
    const goOn = [ends[0], ends[1], { p: (1 - t.p) * t.b, x: poor(t.year2[0] * fs[1]) }, { p: (1 - t.p) * (1 - t.b), x: poor(t.year2[1] * fs[1]) }].map((e) => e as { p: number; x: number });
    const sold = [ends[0], ends[1], { p: 1 - t.p, x: poor(t.sale * fs[0]) }].map((e) => e as { p: number; x: number });
    const other = lose(sells ? goOn : sold);
    const plain = tidy((100 * ends.filter((e) => e.x < 0).length) / ends.length);
    return {
      text: `${twoText(v.firm, v.plan, v.it, t)} How likely is a negative NPV if the firm acts sensibly?`,
      tables: [twoTable(t)],
      conventions: [FACTORS(k, fs.map(f)), DATES, BEST, 'Give the chance in per cent, to two decimal places.'],
      hints: ['First settle the square: which ends can be reached at all?', 'Then find the NPV of each end and add the joint chances of those below nil.'],
      working: [
        { title: 'After a poor year 1', text: `Sale ${rupees(tidy(t.sale * fs[0]))}, going on ${rupees(tidy(on))} on average, in money of today: ${sells ? 'sell' : 'go on'}` },
        { title: 'Ends', text: ends.map((e, i) => `${i < 2 ? `Good–${i === 0 ? 'good' : 'poor'}` : sells ? 'Poor, sold' : `Poor–${i === 2 ? 'good' : 'poor'}`}: ${p1(e.p)}, ${signed(near(e.x))}`).join('; ') },
        { title: 'Below nil', text: `${ends.filter((e) => e.x < 0).length > 1 ? `${ends.filter((e) => e.x < 0).map((e) => p1(e.p)).join(' + ')} = ` : ''}${p1(answer / 100)}, or ${dec(answer, 2)}%` },
      ],
      explanation: `The chance is ${dec(answer, 2)}%. Only ends that the best plan can reach are counted. Ends behind a branch that is crossed out do not happen.`,
      answer,
      errors: keyed(rng, [
        err(other, sells ? 'Followed the plan that goes on after a poor year 1.' : 'Followed the plan that sells after a poor year 1.', sells ? `The sale is worth more: ${rupees(tidy(t.sale * fs[0]))} against ${rupees(tidy(on))}.` : `Going on is worth more: ${rupees(tidy(on))} against ${rupees(tidy(t.sale * fs[0]))}.`),
        err(plain, 'Counted ends instead of adding their chances.', 'The ends are not equally likely.'),
        err(tidy(100 - answer), 'Gave the chance of a positive NPV.', 'The question asks for the ends below nil.'),
        err(tidy(100 * (1 - t.p)), 'Gave the chance of a poor year 1.', 'What counts is the NPV at the end of each path.'),
        err(tidy(100 * (1 - t.g)), 'Gave the chance of a poor year 2 after a good one.', 'It is one step of one path only.'),
      ].filter((e) => e.value > 0 && e.value < 100), 2),
    };
  }, 400),
  check(q) {
    return tidy(100 * sum(treeEnds(twoYear(readTwo(q)), readFactors(q)).filter((e) => e.x < 0).map((e) => e.p)));
  },
});

const HUNDREDS: typeof RUPEES = { ...RUPEES, roundingNote: 'Round only at the end, to the nearest rupee.' };
const spreadWithSale = figureTemplate({
  id: 'V09.spread-of-the-tree-with-a-way-out',
  conceptId: 'c6',
  difficulty: 'complex',
  format: HUNDREDS,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const fs = factors(k, 2) as [number, number];
    const p = rng.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8]);
    const [a1, b1] = [rng.int(14, 26) * LAKH, rng.int(4, 10) * LAKH];
    const [a2, b2] = [rng.int(16, 30) * LAKH, rng.int(2, 8) * LAKH];
    const sale = rng.int(8, 20) * LAKH;
    const outlay = rng.int(18, 36) * LAKH;
    const good = a1 * fs[0] + a2 * fs[1] - outlay;
    const [sold, held] = [(b1 + sale) * fs[0] - outlay, b1 * fs[0] + b2 * fs[1] - outlay];
    if (sold - held < 1.5 * LAKH || good - sold < 6 * LAKH || !whole(good, sold, held)) return null;
    const w = Math.sqrt(p * (1 - p));
    const sd = (x: number) => w * (good - x);
    const raw = sd(sold);
    if (Math.abs((raw % 1) - 0.5) < 0.02) return null;
    const mean = tidy(p * good + (1 - p) * sold);
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. Year 1 is good with a chance of ${p1(p)}, and year 2 is then of the same kind. After a poor year 1, ${v.it} will be sold for ${rupees(sale)} at the end of year 1, since this beats going on. What is the standard deviation of the NPV, **with this way out**?`,
      tables: [table(['Branch', 'Year 1', 'Year 2'], [['Good', rupees(a1), rupees(a2)], ['Poor', rupees(b1), `${rupees(b2)}, if not sold`]])],
      conventions: [FACTORS(k, fs.map(f)), DATES],
      hints: ['How many ends has the tree with the way out? Find the NPV of each.', 'Average first. Then the distances from it.'],
      working: [
        { title: 'Two ends', text: `Good: ${rupees(a1)} × ${f(fs[0])} + ${rupees(a2)} × ${f(fs[1])} − ${rupees(outlay)} = ${signed(good)}. Poor, sold: (${rupees(b1)} + ${rupees(sale)}) × ${f(fs[0])} − ${rupees(outlay)} = ${signed(sold)}` },
        { title: 'Average', text: `${p1(p)} × ${signed(good)} + ${p1(1 - p)} × ${signed(sold)} = ${signed(mean)}` },
        { title: 'Spread', text: `√(${p1(p)} × (${signed(near(good - mean))})² + ${p1(1 - p)} × (${signed(near(sold - mean))})²) = ${rupees(near(raw))}` },
      ],
      explanation: `The standard deviation is ${rupees(near(raw))}. Without the way out it would be ${rupees(near(sd(held)))}. A way out cuts the poor end of a plan, so it raises the average and lowers the spread at the same time.`,
      answer: near(raw),
      errors: keyed(rng, rng.shuffle([
        err(2 * p * (1 - p) * (good - sold), 'Averaged the plain distances.', 'The distances are squared first, and the root is taken at the end.'),
        err(sd(sold + b2 * fs[1]), 'Counted the sale and year 2 on the same branch.', `After the sale, ${v.it} brings nothing more.`),
        err(sd(held), 'Left out the sale.', `After a poor year 1 the plan ends at ${signed(sold)}, not at ${signed(held)}.`),
        err(Math.abs(good - sold) / 2, 'Took both ends as equally likely.', `Their chances are ${p1(p)} and ${p1(1 - p)}.`),
        err(good - sold, 'Gave the distance between the two ends.', 'This is the range. The standard deviation is measured from the average.'),
        err(w * (a1 + a2 - b1 - sale), 'Did not discount.', 'The spread is wanted for the NPV.'),
      ].map((e) => ({ ...e, value: near(e.value) })).filter((e) => e.value > 0 && Math.abs(e.value - raw) > 1000)), 3),
    };
  }, 100),
  check(q) {
    const [outlay = NaN, sale = NaN] = amounts(q);
    const p = chanceIn(q.prompt.text, /chance of (0\.\d)/);
    const ends = treeEnds(cash(0, -outlay, chance([p, cash(1, cell(q, 0, 0, 1), cash(2, cell(q, 0, 0, 2)))], [1 - p, cash(1, cell(q, 0, 1, 1) + sale)])), readFactors(q));
    const m = sum(ends.map((e) => e.p * e.x));
    return near(Math.sqrt(sum(ends.map((e) => e.p * (e.x - m) ** 2))));
  },
});

// ---------------------------------------------------------------- c7

const TRIALS = [
  { firm: 'Bhargavi Nursery', test: 'a trial with one field of blue roses', main: 'the large glass house' },
  { firm: 'Drishti Lenses', test: 'a trial of a lens for night driving', main: 'the full line' },
  { firm: 'Ekadhara Engines', test: 'a test boat with an electric motor', main: 'the works for such boats' },
  { firm: 'Gurupriya Games', test: 'a trial of a board game in ten cafés', main: 'the national launch' },
  { firm: 'Ishira Inks', test: 'a trial of an ink that fades in light', main: 'the ink plant' },
  { firm: 'Jivika Clinics', test: 'a trial of eye checks in one district', main: 'the clinics in all districts' },
  { firm: 'Lavanya Looms', test: 'a trial of a loom run by a pedal', main: 'the loom works' },
  { firm: 'Ojas Ovens', test: 'a trial of a solar oven in one village', main: 'the oven works' },
] as const;

const trialYear = signedTemplate({
  id: 'V09.expected-npv-of-a-plan-with-a-trial-year',
  conceptId: 'c7',
  difficulty: 'complex',
  build: patiently((rng) => {
    const c = rng.pick(TRIALS);
    const k = rng.int(9, 15);
    const fs = factors(k, 3) as [number, number, number];
    const [p, g] = [rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick([0.6, 0.7, 0.8])];
    const trial = rng.int(3, 9) * LAKH;
    const main = rng.int(20, 45) * LAKH;
    const [hi, lo] = [rng.int(24, 48) * LAKH, rng.int(4, 12) * LAKH];
    const two = fs[1] + fs[2];
    const mean = tidy(g * hi + (1 - g) * lo);
    const later = tidy(mean * two - main * fs[0]);
    const answer = tidy(p * later - trial);
    if (later < 2 * LAKH || !whole(later, answer) || Math.abs(answer) < 30000) return null;
    return {
      text: `${c.firm} plans ${c.test} for ${rupees(trial)}, paid now. The trial takes one year and succeeds with a chance of ${p1(p)}. If it fails, the firm stops. After a success it can build ${c.main} for ${rupees(main)}, paid at the end of year 1. Then demand is high with a chance of ${p1(g)} and brings ${rupees(hi)} in each of years 2 and 3. A low demand brings ${rupees(lo)} in each of them. What is the expected NPV of the plan?`,
      conventions: [FACTORS(k, fs.map(f)), 'Each flow comes at the end of its year.', BEST],
      hints: ['Settle the later square first: is the main step worth its cost, in money of today?', 'Which part of the plan needs a successful trial?'],
      working: [
        { title: 'Average of a later year', text: `${p1(g)} × ${rupees(hi)} + ${p1(1 - g)} × ${rupees(lo)} = ${rupees(mean)}` },
        { title: 'Main step, in money of today', text: `${rupees(mean)} × (${f(fs[1])} + ${f(fs[2])}) − ${rupees(main)} × ${f(fs[0])} = ${rupees(later)}: build` },
        { title: 'Whole plan', text: `${p1(p)} × ${rupees(later)} − ${rupees(trial)} = ${signed(answer)}` },
      ],
      explanation: `The expected NPV is ${signed(answer)}. The trial costs ${rupees(trial)} in every case. The main step comes only after a success, and so do its cost and its flows.`,
      answer,
      errors: keyed(rng, [
        err(tidy(later - trial), 'Forgot that the trial can fail.', `The main step comes only with a chance of ${p1(p)}.`),
        err(tidy(p * (mean * two - main) - trial), 'Did not discount the main step.', 'It is paid at the end of year 1.'),
        err(tidy(p * mean * two - main * fs[0] - trial), 'Charged the main step even after a failure.', 'If the trial fails, the firm stops.'),
        err(tidy(p * (later - trial)), 'Weighed the cost of the trial with its chance to succeed.', 'It is paid now, whatever comes out.'),
        err(tidy(p * (mean * (fs[0] + fs[1]) - main * fs[0]) - trial), 'Moved the flows a year forward.', 'They come in years 2 and 3, after the trial year.'),
      ].filter((e) => whole(e.value)), 3),
    };
  }, 100),
  check(q) {
    const [trial = NaN, main = NaN, hi = NaN, lo = NaN] = amounts(q);
    const p = chanceIn(q.prompt.text, /succeeds with a chance of (0\.\d)/);
    const g = chanceIn(q.prompt.text, /demand is high with a chance of (0\.\d)/);
    const run = (x: number) => cash(2, x, cash(3, x));
    return worthToday(cash(0, -trial, chance([p, choice(['stop', stop], ['build', cash(1, -main, chance([g, run(hi)], [1 - g, run(lo)]))])], [1 - p, stop])), readFactors(q));
  },
});

const START = ['Start large', 'Start small, and grow after a good year 1', 'Start small, and stay small in any case', 'Do not start'] as const;
interface Start { large: number; small: number; grow: number; p: number; l: readonly [number, number]; s: readonly [number, number]; grown: number }
/** Two years; year 1 shows whether demand is good, and year 2 is like year 1. */
const startTree = (t: Start): Step => {
  const years = (x: number) => cash(1, x, cash(2, x));
  return choice(
    ['large', cash(0, -t.large, chance([t.p, years(t.l[0])], [1 - t.p, years(t.l[1])]))],
    ['small', cash(0, -t.small, chance([t.p, cash(1, t.s[0], choice(['grow', cash(1, -t.grow, cash(2, t.grown))], ['stay', cash(2, t.s[0])]))], [1 - t.p, years(t.s[1])]))],
    ['none', stop],
  );
};
function startParts(t: Start, fs: readonly number[]) {
  const two = at(fs, 0) + at(fs, 1);
  const large = tidy((t.p * t.l[0] + (1 - t.p) * t.l[1]) * two - t.large);
  const still = tidy((t.p * t.s[0] + (1 - t.p) * t.s[1]) * two - t.small);
  const gain = tidy((t.grown - t.s[0]) * at(fs, 1) - t.grow * at(fs, 0));
  const grown = tidy(still + t.p * gain);
  const best = Math.max(large, still, grown, 0);
  return { large, still, gain, grown, best: best === 0 ? 3 : best === large ? 0 : gain > 0 ? 1 : 2 };
}

const firstStep = computedTextTemplate({
  id: 'V09.first-step-over-two-years',
  conceptId: 'c7',
  difficulty: 'complex',
  build: towards([0, 1, 1, 2, 3], (rng, wanted) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const fs = factors(k, 2);
    const t: Start = {
      large: rng.int(30, 55) * LAKH, small: rng.int(12, 24) * LAKH, grow: rng.int(12, 26) * LAKH, p: rng.pick([0.4, 0.5, 0.6, 0.7]),
      l: [rng.int(28, 46) * LAKH, rng.int(6, 16) * LAKH], s: [rng.int(12, 18) * LAKH, rng.int(6, 11) * LAKH], grown: rng.int(26, 44) * LAKH,
    };
    const r = startParts(t, fs);
    const order = [r.large, Math.max(r.still, r.grown), 0].sort((a, b) => b - a);
    if (r.best !== wanted || at(order, 0) - at(order, 1) < 50000 || Math.abs(r.gain) < 60000 || t.grown > t.l[0] || t.large >= t.small + t.grow + 6 * LAKH) return null;
    const small = Math.max(r.still, r.grown);
    const why = [
      ['Went by the size of the flows in the good case.', `Starting large is worth ${signed(r.large)}, less than ${r.best === 3 ? 'nil' : signed(at(order, 0))}.`],
      r.gain > 0
        ? ['Took the room to grow for a reason to start.', `Starting small with growth is worth ${signed(r.grown)}, less than ${r.best === 3 ? 'nil' : signed(at(order, 0))}.`]
        : ['Took growth to be right whenever year 1 is good.', `Growth brings less than it costs: ${signed(r.gain)} in money of today.`],
      r.gain > 0
        ? ['Left out the growth.', `After a good year 1 growth adds ${rupees(r.gain)} in money of today.`]
        : ['Compared the two starts wrongly.', `Starting small is worth ${signed(r.still)}, less than ${r.best === 3 ? 'nil' : signed(at(order, 0))}.`],
      ['Was led by the losses of the poor case.', `One start has a positive expected NPV: ${signed(at(order, 0))}.`],
    ] as const;
    const key = [1, 0, 0, 1][wanted] ?? 0;
    return {
      text: `${v.firm} thinks about ${v.plan}. Demand is good with a chance of ${p1(t.p)}. Year 1 will show it, and year 2, the last one, will be like year 1. A large start costs ${rupees(t.large)}, a small one ${rupees(t.small)}. After a small start the firm can grow for ${rupees(t.grow)}, paid at the end of year 1. After a good year 1, year 2 would then bring ${rupees(t.grown)}. After a poor one, growth would not pay. Which plan is best?`,
      tables: [table(['Flow in each year', 'Good demand', 'Poor demand'], [['Large', rupees(t.l[0]), rupees(t.l[1])], ['Small, without growth', rupees(t.s[0]), rupees(t.s[1])]])],
      conventions: [FACTORS(k, fs.map(f)), 'Each flow comes at the end of its year. The start is paid now. The firm goes by expected NPV.'],
      hints: ['Does growth pay after a good year 1? Settle this square first.', 'Then compare both starts with doing nothing.'],
      working: [
        { title: 'Growth after a good year 1', text: `(${rupees(t.grown)} − ${rupees(t.s[0])}) × ${f(at(fs, 1))} − ${rupees(t.grow)} × ${f(at(fs, 0))} = ${signed(r.gain)}: ${r.gain > 0 ? 'grow' : 'stay small'}` },
        { title: 'Small start', text: `(${p1(t.p)} × ${rupees(t.s[0])} + ${p1(1 - t.p)} × ${rupees(t.s[1])}) × ${f(at(fs, 0) + at(fs, 1))} − ${rupees(t.small)}${r.gain > 0 ? ` + ${p1(t.p)} × ${rupees(r.gain)}` : ''} = ${signed(small)}` },
        { title: 'Large start', text: `(${p1(t.p)} × ${rupees(t.l[0])} + ${p1(1 - t.p)} × ${rupees(t.l[1])}) × ${f(at(fs, 0) + at(fs, 1))} − ${rupees(t.large)} = ${signed(r.large)}` },
      ],
      explanation: r.best === 3 ? 'Both starts have a negative expected NPV, so the firm should not start. Doing nothing is always one of the branches.' : `The best plan is worth ${signed(at(order, 0))}. It says what to do now and what to do after year 1.`,
      correct: START[wanted] as string,
      errors: START.flatMap((s, i) => (i === wanted ? [] : [err<string>(s, at(why, i)[0], at(why, i)[1], i === key || undefined)])),
    };
  }, 600),
  check(q) {
    const [large = NaN, small = NaN, grow = NaN, grown = NaN] = amounts(q);
    const t: Start = { large, small, grow, grown, p: chanceIn(q.prompt.text, /chance of (0\.\d)/), l: [cell(q, 0, 0, 1), cell(q, 0, 0, 2)], s: [cell(q, 0, 1, 1), cell(q, 0, 1, 2)] };
    const fs = readFactors(q);
    const way = bestWay(startTree(t), fs);
    const grows = bestWay(choice(['grow', cash(1, -t.grow, cash(2, t.grown))], ['stay', cash(2, t.s[0])]), fs) === 'grow';
    return way === 'large' ? START[0] : way === 'none' ? START[3] : grows ? START[1] : START[2];
  },
});

export const choiceTemplates: Template[] = [roomToGrow, lossByTree, growthTurns, spreadWithSale, trialYear, firstStep].map((t) => twoMarks(t as Template));

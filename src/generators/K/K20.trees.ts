/** K20 figure templates on trees: working back (c1), two decisions in time (c2), rights (c5), the ends of a plan (c6), turning points (c7). */
import { table } from '@/content/rich';
import { circle, outcomes, square, valueOf } from '@/engine/costing/decisionTree';
import { costInOrder } from '@/engine/strategic/planTree';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { at, dec, keyed, pct, tidy, twoMarks, whole } from './K16.shared';
import { LAKH, ONE_TWO, evenly, patiently, pickQuest, pickRate, pickStage, prob, rowsOf, signed } from './K20.shared';

const NEUTRAL = 'The firm goes by expected value.';
const NO_TIME = 'Ignore the time value of money.';

// ---------------------------------------------------------------- c1

const branchToday = figureTemplate({
  id: 'K20.branch-in-money-of-today',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = pickStage(rng);
    const r = pickRate(rng);
    const f = ONE_TWO[r];
    const cost = rng.int(5, 15) * LAKH;
    const p = rng.pick([30, 40, 60, 70]);
    const [hi, lo] = [rng.int(12, 26) * LAKH, rng.int(2, 8) * LAKH];
    const year1 = rng.int(1, 4) * LAKH;
    const end = (p * hi + (100 - p) * lo) / 100;
    const answer = tidy(year1 * f[0] + end * f[1] - cost);
    if (!whole(answer) || answer < 0.5 * LAKH) return null;
    return {
      text: `On its tree, ${s.firm} has the branch “Build ${s.small}”. It costs ${rupees(cost)} now and brings ${rupees(year1)} at the end of year 1. Then comes a circle: at the end of year 2 it brings ${rupees(hi)} with a chance of ${p}%, or ${rupees(lo)}. At ${r}% a year the factors are ${dec(f[0], 3)} for year 1 and ${dec(f[1], 3)} for year 2. What is the branch worth in money of today?`,
      hints: ['Which factor belongs to the circle?', 'What is paid now needs no factor.'],
      working: [
        { title: 'At the circle', text: `${p / 100} × ${rupees(hi)} + ${(100 - p) / 100} × ${rupees(lo)} = ${rupees(end)}` },
        { title: 'Today', text: `${rupees(year1)} × ${dec(f[0], 3)} + ${rupees(end)} × ${dec(f[1], 3)} = ${rupees(tidy(answer + cost))}` },
        { title: 'Less cost', text: `${rupees(tidy(answer + cost))} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The branch is worth ${rupees(answer)}. Branches whose money comes at different times can be compared only in money of today.`,
      answer,
      errors: keyed(rng, [
        err(tidy(year1 + end - cost), 'Did not discount.', 'Later money is worth less today.'),
        err(tidy((year1 + end) * f[1] - cost), 'Used the factor of year 2 for all receipts.', 'The first receipt comes a year earlier.'),
        err(tidy((year1 + end) * f[0] - cost), 'Used the factor of year 1 for all receipts.', 'The circle lies at the end of year 2.'),
        err(tidy((year1 + end - cost) * f[1]), 'Discounted the cost as well.', 'It is paid now.'),
        err(tidy(end * f[1] - cost), 'Left out the first year.', `It brings ${rupees(year1)}.`),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check(q) {
    const [cost = NaN, y = NaN, hi = NaN, lo = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    const [f1, f2] = [grab(q, /are ([\d.]+\d) for year 1/), grab(q, /and ([\d.]+\d) for year 2/)];
    return tidy(valueOf(circle([p, y * f1 + hi * f2], [1 - p, y * f1 + lo * f2])) - cost);
  },
});

const twoTries = figureTemplate({
  id: 'K20.average-cost-of-up-to-two-tries',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [firm, job] = rng.pick([['Netra Lens', 'grind a large lens'], ['Dhatu Castings', 'cast a bell'], ['Rang Glass', 'blow a tall vase'], ['Kumbha Potters', 'fire a giant pot'], ['Loha Forge', 'forge a gear for a mill']] as const);
    const p = rng.pick([50, 60, 70, 75, 80]);
    const [c1, c2] = [rng.step(20, 60, 5) * 1000, rng.step(10, 50, 5) * 1000];
    const buy = rng.step(90, 180, 10) * 1000;
    const p2 = rng.pick([50, 60, 70, 80]);
    const answer = tidy(c1 + ((100 - p) / 100) * (c2 + ((100 - p2) / 100) * buy));
    if (!whole(answer) || c1 === c2) return null;
    return {
      text: `${firm} has to ${job} for a customer. A first try costs ${rupees(c1)} and works with a chance of ${p}%. If it fails, a second try costs ${rupees(c2)} and works with a chance of ${p2}%. If this fails too, the firm must buy the piece for ${rupees(buy)}. What does the job cost on average?`,
      hints: ['How often is the second try needed? And how often does the firm have to buy?'],
      working: [
        { title: 'If the first try fails', text: `${rupees(c2)} + ${(100 - p2) / 100} × ${rupees(buy)} = ${rupees(tidy(c2 + ((100 - p2) / 100) * buy))}` },
        { title: 'Whole job', text: `${rupees(c1)} + ${(100 - p) / 100} × ${rupees(tidy(c2 + ((100 - p2) / 100) * buy))} = ${rupees(answer)}` },
      ],
      explanation: `The job costs ${rupees(answer)} on average. The purchase is needed only if both tries fail, with a chance of ${pct(((100 - p) * (100 - p2)) / 100)}.`,
      answer,
      errors: keyed(rng, [
        err(tidy(c1 + c2 + (((100 - p) * (100 - p2)) / 10000) * buy), 'Paid for the second try in every case.', `It is needed only if the first one fails, with a chance of ${100 - p}%.`),
        err(tidy(c1 + ((100 - p) / 100) * c2), 'Left out the purchase.', 'Both tries can fail.'),
        err(tidy(c1 + ((100 - p) / 100) * (c2 + buy)), 'Bought the piece after every first failure.', 'The second try can still work.'),
        err(tidy(c1 + ((100 - p) / 100) * c2 + ((100 - p2) / 100) * buy), 'Forgot that the first try must fail too.', 'The purchase needs two failures, so both chances are multiplied.'),
        err(tidy((p / 100) * c1 + ((100 - p) / 100) * (c2 + ((100 - p2) / 100) * buy)), 'Weighed the first cost with its chance to work.', 'It is paid in every case.'),
      ], 3),
    };
  },
  check(q) {
    const [c1 = NaN, c2 = NaN, buy = NaN] = amounts(q);
    const [p = NaN, p2 = NaN] = percents(q).map((x) => x / 100);
    return tidy(p * c1 + (1 - p) * p2 * (c1 + c2) + (1 - p) * (1 - p2) * (c1 + c2 + buy));
  },
});

// ---------------------------------------------------------------- c2

const secondTry = figureTemplate({
  id: 'K20.plan-with-a-second-try',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickQuest(rng);
    const [p1, p2] = [rng.pick([30, 40, 50]), rng.pick([10, 20, 25, 30, 40, 50])];
    const [c1, c2] = [rng.int(3, 9) * LAKH, rng.int(2, 9) * LAKH];
    const win = rng.int(16, 36) * LAKH;
    const second = (p2 * win) / 100 - c2;
    const answer = tidy((p1 * win) / 100 + ((100 - p1) / 100) * Math.max(0, second) - c1);
    if (!whole(answer, second) || answer < LAKH || Math.abs(second) < 0.4 * LAKH) return null;
    const go = second > 0;
    return {
      text: `${u.firm} wants to ${u.act}. The first ${u.one} costs ${rupees(c1)} and ${u.win} with a chance of ${p1}%. If this first try fails, the firm may stop, or pay ${rupees(c2)} for ${u.again}, which ${u.win} with a chance of ${p2}%. A success brings ${rupees(win)} once. What is the plan worth at the start?`,
      conventions: [NEUTRAL, NO_TIME, 'The two tries can be made only in this order.'],
      hints: ['Settle the later square first: is the second try worth its cost?'],
      working: [
        { title: 'Second try', text: `${p2 / 100} × ${rupees(win)} − ${rupees(c2)} = ${signed(second)}${go ? ', better than stopping' : ', so the firm stops'}` },
        { title: 'Circle after the first try', text: `${p1 / 100} × ${rupees(win)} + ${(100 - p1) / 100} × ${go ? rupees(second) : 'nil'} = ${rupees(tidy(answer + c1))}` },
        { title: 'Less first cost', text: `${rupees(tidy(answer + c1))} − ${rupees(c1)} = ${rupees(answer)}` },
      ],
      explanation: go ? `The plan is worth ${rupees(answer)}. The right to try again adds ${rupees(tidy(((100 - p1) / 100) * second))} of it.` : `The plan is worth ${rupees(answer)}. The second try would lose money on average, so a sensible firm stops after a failure, and the right to try again is worth nothing.`,
      answer,
      errors: keyed(rng, [
        go ? err(tidy((p1 * win) / 100 - c1), 'Stopped after the first try.', `The second one is worth ${rupees(second)} on average.`) : err(tidy((p1 * win) / 100 + ((100 - p1) / 100) * second - c1), 'Went on although the second try loses money.', 'At a square the firm takes the better branch. Here it is stopping.'),
        err(tidy((p1 * win) / 100 + (p2 * win) / 100 - c1 - c2), 'Added both tries as if both were always made.', 'The second is made only after a failure, and the prize comes once.'),
        err(tidy((p1 * win) / 100 + ((100 - p1) / 100) * ((p2 * win) / 100) - c1), 'Left out the cost of the second try.', `It costs ${rupees(c2)} if it is made.`),
        err(tidy(answer + c1), 'Left out the cost of the first try.', 'It is paid at the start.'),
        err(tidy((p1 * win) / 100 + ((100 - p1) / 100) * ((p2 * win) / 100) - c1 - c2), 'Charged the second try in every case.', `It is paid only after a failure, with a chance of ${100 - p1}%.`),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [c1 = NaN, c2 = NaN, win = NaN] = amounts(q);
    const [p1 = NaN, p2 = NaN] = percents(q).map((x) => x / 100);
    return valueOf(square(['try', circle([p1, win], [1 - p1, square(['again', circle([p2, win], [1 - p2, 0]), c2], ['stop', 0])]), c1]));
  },
});

const order = computedTextTemplate({
  id: 'K20.order-of-two-tests',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const [thing, a, b] = rng.pick([['a children’s chair', 'fire test', 'load test'], ['a tractor tyre', 'heat test', 'road test'], ['a cooking pot', 'drop test', 'heat test'], ['a raincoat', 'wash test', 'rain test'], ['a drone', 'wind test', 'battery test']] as const);
    const [ca, cb] = [rng.step(10, 60, 5) * 1000, rng.step(10, 60, 5) * 1000];
    const [pa, pb] = [rng.pick([40, 50, 60, 70, 80, 90]), rng.pick([40, 50, 60, 70, 80, 90])];
    const [x, y] = [{ cost: ca, pass: pa / 100 }, { cost: cb, pass: pb / 100 }];
    const [ab, ba] = [tidy(costInOrder([x, y])), tidy(costInOrder([y, x]))];
    if (pa === pb || ca === cb || Math.abs(ab - ba) < 1000) return null;
    const say = (first: string, cost: number) => `${first.charAt(0).toUpperCase()}${first.slice(1)} first, ${rupees(cost)} on average`;
    const [best, other] = ab < ba ? [say(a, ab), say(b, ba)] : [say(b, ba), say(a, ab)];
    const both = ab < ba ? a : b;
    const [lowCost, lowPass] = [ca < cb ? a : b, pa < pb ? a : b];
    const second = ab < ba ? tidy(ca + (1 - x.pass) * cb) : tidy(cb + (1 - y.pass) * ca);
    const reason = both === lowCost && both === lowPass ? 'It is both cheaper and harder to pass.' : both === lowCost ? 'It is cheaper, and this outweighs that it is passed more often.' : 'It is dearer, but it sorts out so many designs that the other test is often saved.';
    return {
      text: `A new design of ${thing} must pass two tests. The ${a} costs ${rupees(ca)} and is passed with a chance of ${pa}%. The ${b} costs ${rupees(cb)} and is passed with a chance of ${pb}%. If a design fails one test, it is dropped and the other test is not needed. The results do not influence each other. In which order should the tests be done, and what do they cost on average?`,
      hints: ['In each order, how often is the second test needed?'],
      working: [
        { title: `${a.charAt(0).toUpperCase()}${a.slice(1)} first`, text: `${rupees(ca)} + ${pa / 100} × ${rupees(cb)} = ${rupees(ab)}` },
        { title: `${b.charAt(0).toUpperCase()}${b.slice(1)} first`, text: `${rupees(cb)} + ${pb / 100} × ${rupees(ca)} = ${rupees(ba)}` },
      ],
      explanation: `The ${both} should come first. ${reason} The chance to pass both tests is the same in either order.`,
      correct: best,
      errors: [
        err(other, 'Chose the dearer order.', `The other order costs ${rupees(Math.min(ab, ba))} on average.`, true),
        err(say(both, second), 'Did the second test after a failure.', 'The second test is needed only if the first one is passed.'),
        err(`Either order, ${rupees(ca + cb)} on average`, 'Paid for both tests in every case.', 'After a failure the other test is saved.'),
      ],
    };
  },
  check(q) {
    const [ca = NaN, cb = NaN] = amounts(q);
    const [pa = NaN, pb = NaN] = percents(q).map((x) => x / 100);
    const names = [...q.prompt.text.matchAll(/The (\w+ test) costs/g)].map((m) => m[1] as string);
    const [ab, ba] = [ca + pa * cb, cb + pb * ca];
    const first = at(names, ab < ba ? 0 : 1);
    return `${first.charAt(0).toUpperCase()}${first.slice(1)} first, ${rupees(tidy(Math.min(ab, ba)))} on average`;
  },
});

const firstStep = computedTextTemplate({
  id: 'K20.best-first-step',
  conceptId: 'c2',
  difficulty: 'complex',
  build: evenly((rng, wanted) => {
    const s = pickStage(rng);
    const r = pickRate(rng);
    const f = ONE_TWO[r];
    const p = rng.pick([40, 50, 60, 70]);
    const [bigC, smallC, growC] = [rng.int(24, 40) * LAKH, rng.int(8, 16) * LAKH, rng.int(16, 30) * LAKH];
    const [bigH, bigL] = [rng.int(60, 90) * LAKH, rng.int(5, 20) * LAKH];
    const [smH, smL] = [rng.int(18, 26) * LAKH, rng.int(12, 18) * LAKH];
    const grown = bigH - rng.int(0, 6) * LAKH;
    // Everything is received at the end of year 2; growing is paid at the end of year 1.
    const large = tidy(((p * bigH + (100 - p) * bigL) / 100) * f[1] - bigC);
    const later = Math.max(grown * f[1] - growC * f[0], smH * f[1]);
    const growNow = grown * f[1] - growC * f[0] > smH * f[1];
    const small = tidy((p / 100) * later + ((100 - p) / 100) * smL * f[1] - smallC);
    const blind = tidy(((p * smH + (100 - p) * smL) / 100) * f[1] - smallC);
    if (!whole(large, small, blind) || !growNow || Math.abs(large - small) < 0.6 * LAKH || Math.max(large, small) < LAKH) return null;
    const win = small > large;
    if (win !== wanted) return null;
    const [A, B] = ['Start small', 'Build large now'];
    const correct = win ? `${A}, worth ${signed(small)} today` : `${B}, worth ${signed(large)} today`;
    const undisc = [(p * bigH + (100 - p) * bigL) / 100 - bigC, (p / 100) * (grown - growC) + ((100 - p) / 100) * smL - smallC] as const;
    const slips = [
      err(win ? `${B}, worth ${signed(large)} today` : `${A}, worth ${signed(small)} today`, 'Took the weaker branch.', `The other branch is worth ${signed(Math.max(large, small))}.`),
      err(undisc[1] > undisc[0] ? `${A}, worth ${signed(tidy(undisc[1]))} today` : `${B}, worth ${signed(tidy(undisc[0]))} today`, 'Did not discount.', 'The money comes after two years.'),
      err(blind > large ? `${A}, worth ${signed(blind)} today` : `${B}, worth ${signed(tidy(large + bigC))} today`, blind > large ? 'Left out the right to grow.' : 'Left out the cost of building.', blind > large ? 'If demand is high, the firm will grow.' : `${rupees(bigC)} is paid at once.`),
      err(`${A}, worth ${signed(tidy(small - ((100 - p) / 100) * growC * f[0]))} today`, 'Charged the growth in every case.', 'The firm grows only if demand is high.'),
      err('Do nothing, since neither branch covers its cost', 'Stopped before the sums were done.', `The better branch is worth ${signed(Math.max(large, small))}.`),
    ].filter((e, i, xs) => e.value !== correct && xs.findIndex((y) => y.value === e.value) === i).slice(0, 3);
    if (slips.length < 3) return null;
    return {
      text: `${s.firm} can build ${s.large} now, or start with ${s.small}. Year 1 will show whether demand is high (chance ${p}%) or low. A firm that has started small can then ${s.grow}, or stay small. All receipts come at the end of year 2. At ${r}% the factors are ${dec(f[0], 3)} for year 1 and ${dec(f[1], 3)} for year 2. What is the best first step, and what is it worth?`,
      tables: [table(['Branch', 'Cost', 'Paid', 'If demand is high', 'If demand is low'], [['Build large', rupees(bigC), 'now', rupees(bigH), rupees(bigL)], ['Start small, stay small', rupees(smallC), 'now', rupees(smH), rupees(smL)], ['Grow after a start with high demand', rupees(growC), 'end of year 1', rupees(grown), '—']])],
      conventions: [NEUTRAL, 'After growing, the last line takes the place of the receipts of the small start. If demand is low, the firm stays small.', 'The first step has to be taken now.'],
      hints: ['Settle the later square first: grow or stay, if demand is high?', 'Then compare the two first steps in money of today.'],
      working: [
        { title: 'Build large', text: `(${p / 100} × ${rupees(bigH)} + ${(100 - p) / 100} × ${rupees(bigL)}) × ${dec(f[1], 3)} − ${rupees(bigC)} = ${signed(large)}` },
        { title: 'Later square, high demand', text: `Grow: ${rupees(grown)} × ${dec(f[1], 3)} − ${rupees(growC)} × ${dec(f[0], 3)} = ${signed(tidy(grown * f[1] - growC * f[0]))}. Stay: ${rupees(smH)} × ${dec(f[1], 3)} = ${rupees(tidy(smH * f[1]))}. So grow.` },
        { title: 'Start small', text: `${p / 100} × ${rupees(tidy(later))} + ${(100 - p) / 100} × ${rupees(tidy(smL * f[1]))} − ${rupees(smallC)} = ${signed(small)}` },
      ],
      explanation: win ? `Starting small is worth ${signed(Math.abs(tidy(small - large)))} more. The firm pays for growth only when it knows that demand is high.` : `Building large now is worth ${signed(Math.abs(tidy(small - large)))} more. Waiting to see would save money in the bad case, but growing later costs too much.`,
      correct,
      errors: slips.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }),
  check(q) {
    const c = (i: number, j: number) => readNumber(at(at(rowsOf(q), i), j));
    const p = at(percents(q), 0) / 100;
    const [f1, f2] = [grab(q, /are ([\d.]+\d) for year 1/), grab(q, /and ([\d.]+\d) for year 2/)];
    const large = valueOf(circle([p, c(0, 3) * f2], [1 - p, c(0, 4) * f2])) - c(0, 1);
    const small = valueOf(circle([p, square(['grow', c(2, 3) * f2, c(2, 1) * f1], ['stay', c(1, 3) * f2])], [1 - p, c(1, 4) * f2])) - c(1, 1);
    return small > large ? `Start small, worth ${signed(small)} today` : `Build large now, worth ${signed(large)} today`;
  },
});

// ---------------------------------------------------------------- c5

const expand = figureTemplate({
  id: 'K20.worth-of-the-right-to-grow',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = pickStage(rng);
    const r = pickRate(rng);
    const f = ONE_TWO[r];
    const p = rng.pick([30, 40, 50, 60]);
    const cost = rng.int(8, 20) * LAKH;
    const [stay, grow] = [rng.int(5, 10) * LAKH, rng.int(28, 50) * LAKH];
    const extra = grow - stay;
    const gain = extra * f[1] - cost * f[0];
    const answer = tidy((p / 100) * gain);
    if (!whole(answer) || gain < LAKH) return null;
    return {
      text: `${s.firm} is about to build ${s.small}. The owner of the next plot offers a right: in one year, ${s.firm} may take the plot and ${s.grow}. This would cost ${rupees(cost)} at the end of year 1. The firm would do it only if demand is high, which has a chance of ${p}%. It would then receive ${rupees(grow)} at the end of year 2, and only ${rupees(stay)} if it stays small. At ${r}% the factors are ${dec(f[0], 3)} and ${dec(f[1], 3)}. What is the **most** that the firm should pay for this right today?`,
      conventions: [NEUTRAL, 'If demand is low, growing would not pay.'],
      hints: ['What does growing add, compared with staying small?', 'How often is the right used?'],
      working: [
        { title: 'Added by growing, today', text: `(${rupees(grow)} − ${rupees(stay)}) × ${dec(f[1], 3)} − ${rupees(cost)} × ${dec(f[0], 3)} = ${rupees(tidy(gain))}` },
        { title: 'Weighed', text: `${p / 100} × ${rupees(tidy(gain))} = ${rupees(answer)}` },
      ],
      explanation: `The right is worth ${rupees(answer)}. It is a right and no duty: with low demand the firm leaves it unused and loses only what it paid for it.`,
      answer,
      errors: keyed(rng, [
        err(tidy(gain), 'Took high demand for certain.', `The right is used with a chance of ${p}% only.`),
        err(tidy((p / 100) * (grow * f[1] - cost * f[0])), 'Counted all receipts after growing.', `${rupees(stay)} would come without the right as well.`),
        err(tidy((p / 100) * extra * f[1] - cost * f[0]), 'Paid for growing in every case.', 'With low demand the firm does not grow.'),
        err(tidy((p / 100) * (extra - cost)), 'Did not discount.', 'Cost and receipts come after one and two years.'),
        err(tidy((p / 100) * (extra * f[1] - cost)), 'Did not discount the cost of growing.', 'It is paid at the end of year 1.'),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check(q) {
    const [cost = NaN, grow = NaN, stay = NaN] = amounts(q);
    const [p = NaN] = percents(q);
    const [f1, f2] = [grab(q, /factors are ([\d.]+\d) and/), grab(q, /factors are [\d.]+ and ([\d.]+\d)/)];
    const [w, wo] = [square(['grow', grow * f2, cost * f1], ['stay', stay * f2]), stay * f2];
    return tidy((p / 100) * (valueOf(w) - wo));
  },
});

const waiting = computedTextTemplate({
  id: 'K20.build-now-or-wait-a-year',
  conceptId: 'c5',
  difficulty: 'complex',
  build: evenly((rng, wanted) => {
    const s = pickStage(rng);
    const r = pickRate(rng);
    const f1 = ONE_TWO[r][0];
    const p = rng.pick([40, 50, 60, 70]);
    const cost = rng.int(20, 40) * LAKH;
    const [good, bad] = [cost + rng.int(6, 24) * LAKH, cost - rng.int(4, 18) * LAKH];
    const lost = rng.int(1, 4) * LAKH;
    const now = (p * good + (100 - p) * bad) / 100 - cost;
    const wait = tidy((p / 100) * (good - lost - cost) * f1);
    if (!whole(now, wait) || Math.abs(now - wait) < 0.4 * LAKH || good - lost <= cost) return null;
    const best = Math.max(now, wait);
    if (now > wait !== wanted) return null;
    if (best < 0.4 * LAKH) return null;
    const [N, W] = ['Build now', 'Wait a year'];
    const say = (n: string, v: number) => `${n}, worth ${signed(tidy(v))} today`;
    const correct = now > wait ? say(N, now) : say(W, wait);
    const pick = (a: number, b: number) => (a > b ? say(N, a) : say(W, b));
    const slips = [
      err(now > wait ? say(W, wait) : say(N, now), 'Took the weaker way.', `The other way is worth ${signed(best)}.`),
      err(say(W, (p / 100) * (good - lost - cost)), 'Did not discount the plan that waits.', `Its money comes a year later and takes the factor ${dec(f1, 3)}.`),
      err(say(W, (now - lost) * f1), 'Built after a year in any case.', 'After waiting, the firm builds only if demand is high. This is the point of waiting.'),
      err(say(N, (p / 100) * (good - cost)), 'Left out the loss with low demand.', 'A firm that builds now cannot take it back.'),
      err(pick(now, (p / 100) * (good - cost) * f1), 'Left out what is lost by coming later.', `Waiting costs ${rupees(lost)} of receipts.`),
    ].filter((e, i, xs) => e.value !== correct && xs.findIndex((y) => y.value === e.value) === i).slice(0, 3);
    if (slips.length < 3) return null;
    return {
      text: `${s.firm} can build ${s.large} now for ${rupees(cost)}. The receipts are worth ${rupees(good)} if demand is high (chance ${p}%) and ${rupees(bad)} if it is low, both at the time of building. If the firm waits a year, it will know the demand before it builds. The cost will be the same, but receipts will be ${rupees(lost)} lower, since a rival comes first. At ${r}% the factor for one year is ${dec(f1, 3)}. What should the firm do?`,
      conventions: [NEUTRAL, 'All amounts of the plan that waits, cost and receipts, are measured one year from now.'],
      hints: ['If the firm waits and demand is low, what will it do?'],
      working: [
        { title: 'Build now', text: `${p / 100} × ${rupees(good)} + ${(100 - p) / 100} × ${rupees(bad)} − ${rupees(cost)} = ${signed(now)}` },
        { title: 'Wait, high demand', text: `${rupees(good)} − ${rupees(lost)} − ${rupees(cost)} = ${rupees(good - lost - cost)}` },
        { title: 'Wait, low demand', text: 'The firm does not build: nil' },
        { title: 'Wait, today', text: `${p / 100} × ${rupees(good - lost - cost)} × ${dec(f1, 3)} = ${rupees(wait)}` },
      ],
      explanation: now > wait ? `Building now is worth ${signed(tidy(now - wait))} more. What the firm would learn does not make up for the lost receipts and the later start.` : `Waiting is worth ${signed(tidy(wait - now))} more, since it avoids the loss with low demand.${now > 0 ? ' A plan with a positive value today need not be started today.' : ''}`,
      correct,
      errors: slips.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }),
  check(q) {
    const [cost = NaN, good = NaN, bad = NaN, lost = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    const f = grab(q, /one year is ([\d.]+\d)/);
    const now = valueOf(circle([p, good], [1 - p, bad])) - cost;
    const wait = tidy(f * valueOf(circle([p, square(['build', good - lost, cost], ['stop', 0])], [1 - p, square(['build', bad - lost, cost], ['stop', 0])])));
    return now > wait ? `Build now, worth ${signed(now)} today` : `Wait a year, worth ${signed(wait)} today`;
  },
});

// ---------------------------------------------------------------- c6

const ends = figureTemplate({
  id: 'K20.chance-that-the-plan-reaches-its-aim',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const s = pickStage(rng);
    const [p, h] = [rng.pick([50, 60, 70]), rng.pick([60, 70, 80])];
    const l = rng.pick([20, 30, 40]);
    const c = rng.int(4, 8) * LAKH;
    const c2 = rng.int(6, 12) * LAKH;
    const [w, x] = [rng.int(34, 48) * LAKH, rng.int(9, 14) * LAKH];
    const [y, z] = [rng.int(15, 22) * LAKH, rng.int(2, 6) * LAKH];
    const node = square(['start', circle([p / 100, square(['grow', circle([h / 100, w], [1 - h / 100, x]), c2], ['stay', circle([h / 100, y], [1 - h / 100, z])])], [1 - p / 100, circle([l / 100, y], [1 - l / 100, z])]), c]);
    const grow = (h * w + (100 - h) * x) / 100 - c2;
    const stay = (h * y + (100 - h) * z) / 100;
    const aim = rng.pick([8, 9, 10, 12]) * LAKH;
    const os = outcomes(node);
    const answer = tidy(100 * sum(os.filter((o) => o.result >= aim).map((o) => o.p)));
    if (grow <= stay + 0.5 * LAKH || os.some((o) => Math.abs(o.result - aim) < 1) || x - c2 - c >= aim || y - c < aim || z - c >= aim || w - c2 - c < aim) return null;
    return {
      text: `${s.firm} starts with ${s.small} for ${rupees(c)}. Year 1 is good with a chance of ${p}%. After a good year the firm will ${s.grow} for ${rupees(c2)}; after a poor one it stays small. The table shows what later years bring. With what chance does the whole plan end with a profit of at least ${rupees(aim)}?`,
      tables: [table(['Case', 'Chance of a strong market', 'Receipts, strong market', 'Receipts, weak market'], [['Good year 1, then growth', `${h}%`, rupees(w), rupees(x)], ['Poor year 1, stays small', `${l}%`, rupees(y), rupees(z)]])],
      conventions: ['Receipts are before all costs.', NO_TIME],
      hints: ['Write down the four ends with all costs paid on the way.', 'Multiply the chances along each path.'],
      working: [
        { title: 'Good, strong', text: `${rupees(w)} − ${rupees(c)} − ${rupees(c2)} = ${signed(w - c - c2)}, chance ${p / 100} × ${h / 100} = ${prob((p * h) / 10000)}` },
        { title: 'Good, weak', text: `${rupees(x)} − ${rupees(c)} − ${rupees(c2)} = ${signed(x - c - c2)}, chance ${prob((p * (100 - h)) / 10000)}` },
        { title: 'Poor, strong', text: `${rupees(y)} − ${rupees(c)} = ${signed(y - c)}, chance ${(100 - p) / 100} × ${l / 100} = ${prob(((100 - p) * l) / 10000)}` },
        { title: 'Poor, weak', text: `${rupees(z)} − ${rupees(c)} = ${signed(z - c)}, chance ${prob(((100 - p) * (100 - l)) / 10000)}` },
        { title: `At least ${rupees(aim)}`, text: `${prob((p * h) / 10000)} + ${prob(((100 - p) * l) / 10000)} = ${prob(answer / 100)}, or ${pct(answer)}` },
      ],
      explanation: `The plan reaches its aim with a chance of ${pct(answer)}. The list of all ends with their chances is called the risk profile of the plan. An expected value alone does not show it.`,
      answer,
      errors: keyed(rng, [
        err(tidy((p * h) / 100), 'Forgot the path with a poor first year.', `It can also end with ${signed(y - c)}.`),
        err(p, 'Took a good first year for the aim.', 'After it, the market can still be weak.'),
        err(tidy((h + l) / 2), 'Averaged the two chances of a strong market.', 'Good and poor first years are not equally likely here.'),
        err(h, `Took ${h}% for all cases.`, `After a poor first year the chance is ${l}%.`),
        err(tidy(100 - answer), 'Gave the chance of missing the aim.', 'The question asks for reaching it.'),
        err(tidy((((100 - p) * h + p * l)) / 100), 'Exchanged good and poor first year.', `${p}% belongs to a good first year.`),
      ].filter((e) => e.value > 0 && e.value < 100), 4),
    };
  },
  check(q) {
    const [c = NaN, c2 = NaN, aim = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    const [g, l] = rowsOf(q).map((r) => ({ p: Number((r[1] ?? '').replace('%', '')) / 100, hi: readNumber(r[2]), lo: readNumber(r[3]) }));
    if (!g || !l) return NaN;
    const all = outcomes(circle([p, circle([g.p, g.hi - c - c2], [1 - g.p, g.lo - c - c2])], [1 - p, circle([l.p, l.hi - c], [1 - l.p, l.lo - c])]));
    return tidy(100 * sum(all.filter((o) => o.result >= aim).map((o) => o.p)));
  },
});

const bearable = computedTextTemplate({
  id: 'K20.best-plan-whose-worst-end-can-be-borne',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const firm = rng.pick(['Aranya Lodges', 'Bodhi Tools', 'Chaitra Dyes', 'Deepam Oils', 'Eklavya Sports', 'Garuda Freight'] as const);
    const own = rng.int(6, 14);
    const plans = ['Plan 1', 'Plan 2', 'Plan 3', 'Plan 4'].map((name) => {
      const ps = rng.pick([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1], [0.3, 0.5, 0.2]] as const);
      const xs = [rng.int(14, 40), rng.int(4, 14), -rng.int(1, 22)] as const;
      return { name, ps, xs, mean: tidy(sum(ps.map((p, i) => p * (xs[i] as number)))) };
    });
    const ok = plans.filter((x) => -x.xs[2] <= own).sort((a, b) => b.mean - a.mean);
    const by = [...plans].sort((a, b) => b.mean - a.mean);
    const best = ok[0];
    if (!best || ok.length < 2 || by[0] === best || at(ok, 0).mean - at(ok, 1).mean < 0.5 || plans.some((x) => -x.xs[2] === own || x.mean <= 0) || new Set(plans.map((x) => x.mean)).size < 4) return null;
    const safest = [...plans].sort((a, b) => b.xs[2] - a.xs[2])[0]!;
    if (safest === best) return null;
    const errors = by.filter((x) => x !== best).map((x) => (-x.xs[2] > own
      ? err(x.name, x === by[0] ? 'Took the highest expected value and left the worst end out.' : 'Left the worst end out.', `It can end with a loss of ₹ ${-x.xs[2]} lakh. The firm can bear only ₹ ${own} lakh.`)
      : err(x.name, x === safest ? 'Took the plan with the mildest worst end.' : 'Took a plan that can be borne, but not the best one.', `Its worst end can be borne, but its expected value of ₹ ${dec(x.mean, 1)} lakh is below ₹ ${dec(best.mean, 1)} lakh.`)));
    return {
      text: `${firm} has worked back four trees. The table shows the ends of each plan in ₹ lakh, with all costs paid and the best branch taken at each later square. The firm would be ruined by a loss of more than ₹ ${own} lakh. Within this limit it goes by expected value. Which plan should it choose?`,
      tables: [table(['Plan', 'Best end', 'Middle end', 'Worst end', 'Chances (best, middle, worst)'], plans.map((x) => [x.name, String(x.xs[0]), String(x.xs[1]), `−${-x.xs[2]}`, x.ps.join('; ')]))],
      hints: ['Strike out the plans that could ruin the firm.', 'Then find the expected values of the others.'],
      working: plans.map((x) => ({ title: x.name, text: `${x.ps.map((p, i) => `${p} × ${(x.xs[i] as number) < 0 ? `(−${-(x.xs[i] as number)})` : x.xs[i]}`).join(' + ')} = ${dec(x.mean, 1)}. Worst end −${-x.xs[2]}: ${-x.xs[2] > own ? 'ruin' : 'can be borne'}` })),
      explanation: `${best.name} has the highest expected value, ₹ ${dec(best.mean, 1)} lakh, of the plans that the firm would survive. ${at(by, 0).name} is better on average, but no average helps a firm that is ruined on the way.`,
      correct: best.name,
      errors: errors.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }, 20),
  check(q) {
    const own = grab(q, /more than ₹ (\d+) lakh/);
    let [name, top] = ['', -Infinity];
    for (const r of rowsOf(q)) {
      const xs = r.slice(1, 4).map((x) => (x.startsWith('−') ? -1 : 1) * Number(x.replace('−', '')));
      const ps = (r[4] ?? '').split('; ').map(Number);
      const mean = sum(xs.map((x, i) => x * at(ps, i)));
      if (Math.min(...xs) >= -own && mean > top) [name, top] = [r[0] ?? '', mean];
    }
    return name;
  },
});

// ---------------------------------------------------------------- c7

const pilot = figureTemplate({
  id: 'K20.chance-at-which-a-pilot-pays',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const s = pickStage(rng);
    const [pilotC, g] = [rng.int(2, 6) * LAKH, rng.pick([60, 70, 75, 80])];
    const [win, lose] = [rng.int(16, 36) * LAKH, rng.int(6, 16) * LAKH];
    const launch = (g * win - (100 - g) * lose) / 100;
    const sale = rng.int(0, 1) * LAKH;
    if (launch <= sale + pilotC) return null;
    const x = (100 * (pilotC - sale)) / (launch - sale);
    if (x < 10 || x > 80) return null;
    return {
      text: `${s.firm} thinks of a pilot for ${rupees(pilotC)}. If the pilot goes well, the firm will build ${s.large}, which then brings a profit of ${rupees(win)} with a chance of ${g}% and otherwise a loss of ${rupees(lose)}. If the pilot goes badly, the firm gives up${sale ? ` and sells its plans for ${rupees(sale)}` : ' and has nothing left'}. Without a pilot it would do nothing. From which chance of a good pilot on is the pilot worth its cost?`,
      conventions: [NEUTRAL, NO_TIME, 'The percentage is rounded to two decimal places. Profit and loss are before the cost of the pilot.'],
      hints: ['What is the later square worth after a good pilot?', 'At which chance does the circle just bring back the cost of the pilot?'],
      working: [
        { title: 'After a good pilot', text: `${g / 100} × ${rupees(win)} − ${(100 - g) / 100} × ${rupees(lose)} = ${rupees(launch)}` },
        { title: 'Let x be the chance', text: sale ? `x × ${rupees(launch)} + (1 − x) × ${rupees(sale)} = ${rupees(pilotC)}` : `x × ${rupees(launch)} = ${rupees(pilotC)}` },
        { title: 'Solve', text: `x = ${sale ? `(${rupees(pilotC)} − ${rupees(sale)}) ÷ (${rupees(launch)} − ${rupees(sale)})` : `${rupees(pilotC)} ÷ ${rupees(launch)}`} = ${dec(x)}%` },
      ],
      explanation: `The pilot pays from a chance of ${dec(x)}% on. If the firm believes that a good pilot is clearly likelier, it need not argue about the exact figure.`,
      answer: x,
      errors: keyed(rng, [
        err((100 * pilotC) / win, 'Took success after a good pilot for certain.', `Even then it fails with a chance of ${100 - g}%.`),
        err((100 * pilotC) / ((g * win) / 100), 'Left out the loss after a good pilot.', `With a chance of ${100 - g}%, ${rupees(lose)} is lost.`),
        err((100 * (pilotC + lose)) / (win + lose), 'Went on after a bad pilot as well.', 'After a bad pilot the firm gives up and does not lose the large sum.'),
        sale ? err((100 * pilotC) / launch, 'Left out the sale of the plans.', `After a bad pilot they still bring ${rupees(sale)}.`) : err(100 - x, 'Gave the chance of a bad pilot.', 'The question asks for a good one.'),
        err((100 * (pilotC + sale)) / (launch + sale), 'Added the sale on the wrong side.', 'It makes a bad pilot cheaper.'),
        err(((100 * pilotC) / launch) * (g / 100), 'Weighed the result once more.', `The ${g}% are already in the value after a good pilot.`),
      ].filter((e) => e.value > 0 && e.value < 100), 4),
    };
  },
  check(q) {
    const [c = NaN, win = NaN, lose = NaN, sale = 0] = amounts(q);
    const g = at(percents(q), 0) / 100;
    const launch = valueOf(circle([g, win], [1 - g, -lose]));
    return tidy((100 * (c - sale)) / (launch - sale));
  },
});

const giveUp = figureTemplate({
  id: 'K20.offer-at-which-giving-up-is-right',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = pickStage(rng);
    const p = rng.pick([20, 30, 40]);
    const [hi, lo] = [rng.int(10, 24) * LAKH, -rng.int(1, 6) * LAKH];
    const built = rng.int(12, 30) * LAKH;
    const repair = rng.int(1, 3) * LAKH;
    const answer = (p * hi + (100 - p) * lo) / 100 - repair;
    if (!whole(answer) || answer < 0.4 * LAKH) return null;
    return {
      text: `${s.firm} built ${s.small} a year ago for ${rupees(built)}. The first year was poor. If the firm goes on, it must first spend ${rupees(repair)} on repairs. After that it will receive ${rupees(hi)} net with a chance of ${p}%, or lose ${rupees(-lo)}. A buyer makes an offer for the site. From which price on should the firm sell?`,
      conventions: [NEUTRAL, NO_TIME],
      hints: ['What is going on worth from today’s point of view?', 'Which of the sums is already spent?'],
      working: [
        { title: 'Going on', text: `${p / 100} × ${rupees(hi)} − ${(100 - p) / 100} × ${rupees(-lo)} = ${rupees(tidy(answer + repair))}` },
        { title: 'Less repairs', text: `${rupees(tidy(answer + repair))} − ${rupees(repair)} = ${rupees(answer)}` },
      ],
      explanation: `Going on is worth ${rupees(answer)}, so any higher offer is better. The ${rupees(built)} spent a year ago does not belong on the tree any more. It is gone whatever the firm does.`,
      answer,
      errors: keyed(rng, [
        err(tidy(answer + repair), 'Left out the repairs.', 'They have to be paid if the firm goes on.'),
        err(tidy((p * hi) / 100 + lo - repair), 'Took off the loss in full.', `It comes with a chance of ${100 - p}% only.`),
        err(tidy(answer - repair), 'Took off the repairs once for each outcome.', 'They are paid once, before anybody knows the outcome.'),
        err(built, 'Asked for the sum once spent.', 'It is gone in both cases and says nothing about what the site can still earn.'),
        err(tidy((p * hi) / 100 - repair), 'Left out the possible loss.', `With a chance of ${100 - p}%, ${rupees(-lo)} is lost.`),
        err(tidy((p * hi) / 100), 'Left out repairs and possible loss.', 'Both belong to going on.'),
        err(tidy(built - answer), 'Took what the site can still earn off its cost.', 'The past cost plays no part.'),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check(q) {
    const [, repair = NaN, hi = NaN, loss = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    return tidy(valueOf(circle([p, hi - repair], [1 - p, -loss - repair])));
  },
});

export const treeTemplates: Template[] = [branchToday, twoTries, secondTry, order, firstStep, expand, waiting, ends, bearable, pilot, giveUp].map((t) => twoMarks(t as Template));

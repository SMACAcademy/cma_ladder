/** V02 templates on rival plans: the extra outlay (c2), the crossover rate (c3), several rates or none (c4), and size against rate (c1). */
import { extraFlows, npvAt, ratesOfReturn, signChanges, yearlyRate } from '@/engine/investment/rates';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  PERCENT_0, PERCENT_1, TODAY, amounts, at, computedTextTemplate, dec, err, figureTemplate, flowsIn, flowsTable, grab,
  keyed, near, percents, pickLaunch, pickRivals, rupees, share, signedRupees, sum, sumIn, tidy, twoMarks,
} from './V02.shared';

const p1 = (x: number): string => `${dec(x, 1)}%`;

// ---------------------------------------------------------------- c4

type Shape = 'plain' | 'late' | 'advance' | 'closing' | 'repair';
const SHAPES: Record<Shape, { of: readonly number[]; mistake: string; why: string }> = {
  plain: { of: [-100, 35, 45, 40, 20], mistake: 'Chose a plain project.', why: 'It pays once and then only receives. The sign changes once.' },
  late: { of: [-60, -40, 30, 65, 50], mistake: 'Took two years of outlay for two changes.', why: 'Both outlays come first. The sign changes only once, between year 1 and year 2.' },
  advance: { of: [80, 20, -30, -45, -40], mistake: 'Took an advance for a change too many.', why: 'The firm receives first and pays later. That is unusual, but the sign changes only once.' },
  closing: { of: [-100, 70, 65, 40, -55], mistake: '', why: '' },
  repair: { of: [-90, 75, -45, 60, 35], mistake: '', why: '' },
};
const counting = computedTextTemplate({
  id: 'V02.which-project-can-have-two-rates',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const odd = rng.pick(['closing', 'repair'] as const);
    const kinds = rng.shuffle(['plain', 'late', 'advance', odd] as Shape[]);
    const names = kinds.map((_, i) => `Project ${'PQRS'[i]}`);
    const flows = kinds.map((k) => {
      const size = rng.step(4, 20, 1) * 1000;
      return SHAPES[k].of.map((x) => Math.round((x * size * rng.pick([0.9, 1, 1.1])) / 10_000) * 10_000);
    });
    const good = kinds.indexOf(odd);
    return {
      text: 'The table shows the cash flows of four projects. Going by the changes of sign alone, which of them **can** have more than one internal rate of return?',
      tables: [flowsTable(names.map((n, i) => [n, flows[i] as number[]] as const))],
      conventions: [TODAY],
      hints: ['Go down each column and count how often plus turns to minus or back.'],
      working: [...kinds.keys()].map((i) => ({ title: names[i] as string, text: `Signs: ${(flows[i] as number[]).map((x) => (x < 0 ? '−' : '+')).join(' ')}. Changes: ${signChanges(flows[i] as number[])}` })),
      explanation: `The number of rates can be no higher than the number of changes of sign. Only ${names[good]} has more than one change: ${odd === 'closing' ? 'it ends with a payment, as when land has to be cleaned up' : 'it needs a large payment in the middle of its life'}. Such a project may have several rates, but it need not, and one of them may lie below nil.`,
      correct: names[good] as string,
      errors: kinds.flatMap((k, i) => (i === good ? [] : [err(names[i] as string, SHAPES[k].mistake, SHAPES[k].why, (k === 'late') || undefined)])),
    };
  },
  check: (q) => ['P', 'Q', 'R', 'S'].map((x) => `Project ${x}`).filter((x) => signChanges(flowsIn(q, x)) > 1).join(),
});

const lending = computedTextTemplate({
  id: 'V02.money-first-and-costs-later',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const c = rng.pick([
      { firm: 'Bhairavi Hotels', what: 'sell stays for the year after next to a travel firm, which pays now' },
      { firm: 'Taranga Audio', what: 'sell a repair promise with its speakers. Buyers pay now, and the repairs fall due in two years' },
      { firm: 'Devgiri Cinemas', what: 'sell passes for a festival in two years, paid for today' },
      { firm: 'Alaknanda Freight', what: 'take an advance for a large transport that it carries out in two years' },
      { firm: 'Himalaya Springs', what: 'take money now for water that it delivers in two years' },
    ]);
    const i = rng.pick([6, 8, 10, 12, 15, 20]);
    const k = rng.pick([7, 9, 11, 13, 16, 18].filter((x) => Math.abs(x - i) >= 2 && Math.abs(x - i) <= 6));
    const get = rng.step(4, 40, 2) * 1_00_000;
    const pay = tidy(get * (1 + i / 100) ** 2);
    const both = dec(((pay / get) - 1) * 100, 1);
    const good = i < k;
    const say = (yes: boolean, r: string, rate: number) => `${yes ? 'Accept' : 'Reject'}, as ${r}% is ${rate < k ? 'below' : 'above'} the cost of capital`;
    return {
      text: `${c.firm} can ${c.what}. It would receive ${rupees(get)} today and pay costs of ${rupees(pay)} at the end of year 2. The cost of capital is ${k}%. Which advice, with the IRR of the plan, is right?`,
      hints: ['Compare the plan with a loan. Is a high rate good news here?'],
      working: [
        { title: 'IRR', text: `${rupees(pay)} ÷ ${rupees(get)} = ${dec(pay / get, 4)}, and the square root is ${dec(1 + i / 100, 2)}: ${i}%` },
        { title: 'Rule', text: 'The firm receives first and pays later, as with a loan. The rate is what this money costs' },
        { title: 'Check with NPV', text: `${rupees(get)} − ${rupees(pay)} ÷ ${dec((1 + k / 100) ** 2, 4)} = ${signedRupees(near(npvAt([get, 0, -pay], k)))}` },
      ],
      explanation: `The plan works like a loan at ${i}%. The firm’s money costs ${k}% elsewhere, so this loan is ${good ? 'cheap' : 'dear'}. For flows of this kind, the rule for the IRR turns round. NPV needs no such care.`,
      correct: say(good, String(i), i),
      errors: [
        err(say(!good, String(i), i), 'Used the rule for a plain project.', `Here ${i}% is the price of money received, and not a return on money spent.`, true),
        err(say(!good, both, Number(both)), `Took ${both}% for the rate of a year.`, 'That is the rate for two years together.'),
        err(say(good, both, Number(both)), `Took ${both}% for the rate of a year.`, 'That is the rate for two years together. Take the square root of the growth.'),
      ],
    };
  },
  check(q) {
    const [get = NaN, pay = NaN] = amounts(q);
    const k = at(percents(q), 0);
    const i = Math.round(yearlyRate(get, pay, 2));
    return `${npvAt([get, 0, -pay], k) > 0 ? 'Accept' : 'Reject'}, as ${i}% is ${i < k ? 'below' : 'above'} the cost of capital`;
  },
});

const range = computedTextTemplate({
  id: 'V02.when-does-a-project-with-two-rates-pay',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [low, high] = [rng.pick([5, 8, 10, 12]), rng.pick([25, 30, 40, 50, 60])];
    const turned = rng.bool();
    const base = rng.step(10, 60, 2) * 1_00_000;
    const [mid, end] = [tidy((base * (200 + low + high)) / 100), tidy((base * (100 + low) * (100 + high)) / 10_000)];
    const s = turned ? 1 : -1;
    const flows = [s * base, -s * mid, s * end];
    const firm = pickRivals(rng).firm;
    const between = `Only if it lies between ${low}% and ${high}%`;
    const outside = `Only if it is below ${low}% or above ${high}%`;
    const story = turned
      ? `${firm} may let a film company use its land. It receives ${rupees(base)} today, spends ${rupees(mid)} in a year on building, and receives ${rupees(end)} in two years.`
      : `${firm} may open a quarry. It pays ${rupees(base)} today, earns ${rupees(mid)} in a year, and has to spend ${rupees(end)} in two years on restoring the land.`;
    const nil = sum(flows);
    return {
      text: `${story} The net present value is nil at ${low}% and again at ${high}%. For which cost of capital does the plan pay?`,
      hints: ['Test one rate that is easy to work with, such as 0%.'],
      working: [
        { title: 'At 0%', text: `${signedRupees(at(flows, 0))} ${turned ? '−' : '+'} ${rupees(mid)} ${turned ? '+' : '−'} ${rupees(end)} = ${signedRupees(nil)}` },
        { title: 'What follows', text: `NPV is ${turned ? 'positive' : 'negative'} below ${low}%, changes at ${low}%, and changes again at ${high}%` },
      ],
      explanation: `NPV is ${turned ? 'positive up to' : 'negative up to'} ${low}%, ${turned ? 'negative' : 'positive'} from there to ${high}%, and ${turned ? 'positive' : 'negative'} again above. No rule of thumb on the IRR gives this. ${turned ? 'The plan gives money first, so a high rate can suit it.' : 'At a low rate the late payment weighs heavily, and at a high rate the early outlay does.'}`,
      correct: turned ? outside : between,
      errors: [
        err(turned ? between : outside, 'Took the range the wrong way round.', `At 0% the NPV is ${signedRupees(nil)}, so the plan ${turned ? 'pays' : 'does not pay'} at low rates.`),
        err(`Only if it is below ${low}%`, 'Used the lower rate like the IRR of a plain project.', turned ? `This is half of the answer. Above ${high}% it pays as well.` : `Below ${low}% the late payment makes the NPV negative.`, !turned || undefined),
        err(`Only if it is below ${high}%`, 'Used the higher rate like the IRR of a plain project.', turned ? `Between ${low}% and ${high}% the NPV is negative.` : `Below ${low}% the NPV is negative too.`, turned || undefined),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    const s = /receives ₹ [\d,]+ today/.test(q.prompt.text) ? 1 : -1;
    const [low, high] = ratesOfReturn([s * a, -s * b, s * c]).map((x) => Math.round(x)) as [number, number];
    return npvAt([s * a, -s * b, s * c], (low + high) / 2) > 0 ? `Only if it lies between ${low}% and ${high}%` : `Only if it is below ${low}% or above ${high}%`;
  },
});

// ---------------------------------------------------------------- c3

const TRIALS = [0, 5, 10, 15, 20, 25];
const profile = computedTextTemplate({
  id: 'V02.where-two-profiles-cross',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const cost = rng.step(20, 60, 5) * 1_00_000;
    const early = [-cost, share(cost, rng.pick([70, 75, 80])), share(cost, rng.pick([35, 40, 45])), share(cost, rng.pick([15, 20]))];
    const late = [-cost, share(cost, rng.pick([5, 10, 15])), share(cost, rng.pick([30, 40, 50])), share(cost, rng.pick([110, 120, 130]))];
    const [x, y] = [early, late].map((f) => TRIALS.map((t) => near(npvAt(f, t)))) as [number[], number[]];
    const turn = (of: (i: number) => number) => TRIALS.findIndex((_, i) => i > 0 && of(i - 1) > 0 && of(i) <= 0);
    const [good, irrA, irrB] = [turn((i) => at(y, i) - at(x, i)), turn((i) => at(x, i)), turn((i) => at(y, i))];
    const text = (i: number) => (i < 1 ? 'Above 25%' : `Between ${TRIALS[i - 1]}% and ${TRIALS[i]}%`);
    const spare = good === 1 ? 2 : good - 1;
    const texts = new Set([text(good), text(irrA), text(irrB), text(spare)]);
    if (good < 1 || irrB < 1 || texts.size < 4) return null;
    return {
      text: `${r.firm} can use ${r.aim} in two ways that exclude each other. The table shows the net present value of both at several rates. Where does the crossover rate lie?`,
      tables: [{ head: ['Cost of capital', r.a, r.b], rows: TRIALS.map((t, i) => [`${t}%`, signedRupees(at(x, i)), signedRupees(at(y, i))]) }],
      hints: ['Go down the table. Which plan is ahead in each line?'],
      working: [
        { title: `At ${TRIALS[good - 1]}%`, text: `${r.b} is ahead by ${rupees(at(y, good - 1) - at(x, good - 1))}` },
        { title: `At ${TRIALS[good]}%`, text: `${r.a} is ahead by ${rupees(at(x, good) - at(y, good))}` },
      ],
      explanation: `Below the crossover rate ${r.b} is worth more, above it ${r.a}. So the choice depends on the cost of capital, though the IRR ranks the two plans in the same way at every rate.`,
      correct: text(good),
      errors: [
        err(text(irrA), `Took the IRR of ${r.a}.`, 'There its own NPV turns negative. That says nothing on the other plan.'),
        err(text(irrB), `Took the IRR of ${r.b}.`, 'There its own NPV turns negative. The question asks where both plans are worth the same.', true),
        err(text(spare), 'Read the wrong line.', `At both of these rates the same plan is ahead.`),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const i = rows.findIndex((r, k) => k > 0 && (sumIn(r[1]) - sumIn(r[2])) * (sumIn(rows[k - 1]?.[1]) - sumIn(rows[k - 1]?.[2])) < 0);
    return `Between ${rows[i - 1]?.[0]} and ${rows[i]?.[0]}`;
  },
});

const crossover = figureTemplate({
  id: 'V02.crossover-of-uneven-flows',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT_0,
  build(rng) {
    const r = pickRivals(rng);
    const x = rng.pick([8, 10, 12, 15, 16, 18]);
    const top = x + rng.pick([8, 10, 12, 14]);
    const k = rng.pick([x - 5, x - 3, x + 3, x + 5]);
    const unit = rng.pick([1, 2, 3, 4]) * 1_00_000;
    const make = (p: number, q: number, rate: number) => [-(p + q) * unit, tidy((p * unit * (100 + rate)) / 100), tidy((q * unit * (100 + rate) ** 2) / 10_000)];
    const a = make(rng.pick([6, 7, 8]), rng.pick([3, 4]), top);
    const step = make(-rng.pick([2, 3]), rng.pick([5, 6, 8]), x);
    const b = a.map((v, i) => tidy(v + at(step, i)));
    const [first] = ratesOfReturn(b);
    if (first === undefined || b.slice(1).some((v) => v <= 0)) return null;
    const plain = ((sum(step) / -at(step, 0)) * 100) / 2;
    return {
      text: `${r.firm} has two plans for ${r.aim} and can carry out only one. At which cost of capital are both worth the same?`,
      tables: [flowsTable([[r.a, a], [r.b, b]])],
      conventions: [TODAY, `The firm’s own cost of capital is ${k}%.`],
      hints: ['Take the flows of one plan from those of the other, year by year.', 'Try the rates in the options on the difference.'],
      working: [
        { title: `${r.b} less ${r.a}`, text: step.map((v) => signedRupees(v)).join(', ') },
        { title: `At ${x}%`, text: `${signedRupees(at(step, 0))} ${at(step, 1) < 0 ? '−' : '+'} ${rupees(Math.abs(at(step, 1)))} ÷ ${dec(1 + x / 100, 2)} + ${rupees(at(step, 2))} ÷ ${dec((1 + x / 100) ** 2, 4)} = 0` },
      ],
      explanation: `The crossover rate is the IRR of the difference: ${x}%. Below it, the later and larger flow of ${r.b} wins. Above it, ${r.a} wins. At the firm’s cost of capital of ${k}%, the better plan is ${k < x ? r.b : r.a}.`,
      answer: x,
      errors: keyed(rng, [
        err(roundTo(first, 0), `Took the IRR of ${r.b}.`, 'At this rate its own NPV is nil, not the difference between the plans.'),
        err(top, `Took the IRR of ${r.a}.`, 'At this rate its own NPV is nil, not the difference between the plans.'),
        err(k, 'Took the firm’s cost of capital.', 'The crossover depends on the flows alone.'),
        err(roundTo(plain, 0), 'Divided the plain gain on the extra outlay by two years.', 'This leaves out interest on interest and the year in which the cash comes.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = (q.prompt.tables?.[0]?.head.slice(1) ?? []).map((h) => flowsIn(q, h)) as [number[], number[]];
    return roundTo(at(ratesOfReturn(extraFlows(a, b)), 0), 0);
  },
});

// ---------------------------------------------------------------- c2

const extra = figureTemplate({
  id: 'V02.what-the-extra-outlay-earns',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const r = pickRivals(rng);
    const n = rng.pick([2, 3]);
    const small = rng.step(10, 40, 2) * 1_00_000;
    const large = small + rng.step(10, 40, 2) * 1_00_000;
    const [i, j] = [rng.pick([24, 28, 32, 36]), rng.pick([10, 12, 14, 16, 18])];
    const back = (c: number, rate: number) => Math.round((c * (1 + rate / 100) ** n) / 50_000) * 50_000;
    const one = back(small, i);
    const two = one + back(large - small, j);
    const [gain, more] = [two - one, large - small];
    const answer = yearlyRate(more, gain, n);
    const [irrA, irrB] = [yearlyRate(small, one, n), yearlyRate(large, two, n)];
    return {
      text: `${r.firm} can carry out one of two plans for ${r.aim}. ${r.a} costs ${rupees(small)} today and brings ${rupees(one)} at the end of year ${n}. ${r.b} costs ${rupees(large)} and brings ${rupees(two)} on the same day. Nothing comes in between. What rate of return does the **extra** outlay for ${r.b} earn a year?`,
      hints: ['Which extra sum goes in today, and which extra sum comes back?', `The growth covers ${n} years.`],
      working: [
        { title: 'Extra outlay and extra inflow', text: `${rupees(more)} today, ${rupees(gain)} in year ${n}` },
        { title: 'Growth', text: `${rupees(gain)} ÷ ${rupees(more)} = ${dec(gain / more, 4)} over ${n} years` },
        { title: 'A year', text: `${n === 2 ? 'Square root' : 'Third root'}: ${dec(1 + answer / 100, 4)}, or ${p1(answer)}` },
      ],
      explanation: `${r.a} earns ${p1(irrA)} and ${r.b} ${p1(irrB)}. This makes ${r.a} look better. But ${r.b} is ${r.a} with one more investment on top, and that one earns ${p1(answer)}. It should be made if money costs less than this.`,
      answer,
      errors: keyed(rng, [
        err(irrB, `Gave the IRR of the whole of ${r.b}.`, `A part of it is no better than ${r.a}. The question asks for the extra part.`),
        err(irrA - irrB, 'Took one IRR from the other.', 'Rates on different sums cannot be subtracted.'),
        err((gain / more - 1) * (100 / n), `Divided the growth by ${n} years.`, 'Interest earns interest, so a root is needed.'),
        err(irrA, `Gave the IRR of ${r.a}.`, 'That is the rate on the first part of the money.'),
      ], 3),
    };
  },
  check(q) {
    const [c1 = NaN, b1 = NaN, c2 = NaN, b2 = NaN] = amounts(q);
    return yearlyRate(c2 - c1, b2 - b1, grab(q, /end of year (\d)/));
  },
});

const SIZES = ['Small', 'Medium', 'Large'] as const;
const three = computedTextTemplate({
  id: 'V02.three-sizes-step-by-step',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const c = pickLaunch(rng);
    const k = rng.pick([10, 12, 14]);
    const unit = rng.pick([5, 10, 20]) * 1_00_000;
    const cost = [2, 2 + rng.pick([2, 3]), 0].map((x) => x * unit);
    cost[2] = at(cost, 1) + rng.pick([2, 3, 4]) * unit;
    const first = rng.pick([26, 28, 30, 32]);
    const s1 = k + rng.pick([-4, -3, 4, 5, 7]);
    const s2 = s1 > k ? k + rng.pick([-4, -3, 2, 3]) : s1 - rng.pick([1, 2]);
    const steps = [first, s1, s2];
    if (s1 >= first || s2 >= s1) return null;
    const flow = steps.map((s, i) => ((at(cost, i) - (at(cost, i - 1) || 0)) * s) / 100).map((_, i, xs) => sum(xs.slice(0, i + 1)));
    const own = flow.map((y, i) => (y / at(cost, i)) * 100);
    const best = s1 < k ? 0 : s2 < k ? 1 : 2;
    const name = (i: number) => SIZES[i] as string;
    const high = `Small, as its IRR of ${first}% is the highest`;
    const whole = `Large, as its IRR of ${p1(at(own, 2))} is above ${k}%`;
    const most = 'Large, as it brings the most cash each year';
    const right = best === 2 ? `Large, as the step from Medium to Large earns ${s2}%` : `${name(best)}, as the step from ${name(best)} to ${name(best + 1)} earns only ${at(steps, best + 1)}%`;
    if (at(own, 2) <= k + 0.3) return null;
    return {
      text: `${c.firm} can build a plant for ${c.make} in one of three sizes. Each would bring the same cash every year without end. Money costs ${k}%. Which size should it build, and why?`,
      tables: [{ head: ['Size', 'Outlay today', 'Cash each year'], rows: SIZES.map((s, i) => [s, rupees(at(cost, i)), rupees(at(flow, i))]) }],
      conventions: ['For a flow without end, the IRR is the yearly cash divided by the outlay.'],
      hints: ['Start with the smallest size. What does each further step cost, and what does it bring?'],
      working: [
        { title: 'Small', text: `${rupees(at(flow, 0))} ÷ ${rupees(at(cost, 0))} = ${first}%, above ${k}%` },
        ...[1, 2].map((i) => ({ title: `${name(i - 1)} to ${name(i)}`, text: `${rupees(at(flow, i) - at(flow, i - 1))} ÷ ${rupees(at(cost, i) - at(cost, i - 1))} = ${at(steps, i)}%, ${at(steps, i) > k ? 'above' : 'below'} ${k}%` })),
      ],
      explanation: `Go on to the next size as long as the step earns more than ${k}%. NPV says the same: ${SIZES.map((s, i) => `${s} ${signedRupees(near((at(flow, i) * 100) / k - at(cost, i)))}`).join(', ')}.`,
      correct: right,
      errors: best === 0
        ? [
            err(`Medium, as its IRR of ${p1(at(own, 1))} is above ${k}%`, 'Tested Medium as a whole.', `The good first step hides a second one that earns only ${s1}%.`, true),
            err(whole, 'Tested the largest size as a whole.', 'The good first step hides later steps that lose money.'),
            err(most, 'Went by cash and forgot the outlay.', `The cash of the later steps does not pay for the money in them at ${k}%.`),
          ]
        : [
            err(high, 'Went by the highest IRR.', `The step to Medium earns ${s1}%, which is more than money costs.`, true),
            ...(best === 1
              ? [
                  err(whole, 'Tested the largest size as a whole.', `The good first steps hide a last one that earns only ${s2}%.`),
                  err(most, 'Went by cash and forgot the outlay.', `The cash of the last step does not pay for the money in it at ${k}%.`),
                ]
              : [
                  err(`Medium, as its IRR of ${p1(at(own, 1))} is above that of Large`, 'Compared the IRRs of two sizes.', `The step to Large earns ${s2}%, which is more than money costs.`),
                  err('Small, as each later step earns less than the one before', 'Stopped when the rate of the steps fell.', `A step may earn less than the one before. It must only earn more than ${k}%.`),
                ]),
          ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const k = at(percents(q), 0);
    const [c, y] = [rows.map((r) => sumIn(r[1])), rows.map((r) => sumIn(r[2]))];
    const npv = c.map((x, i) => (at(y, i) * 100) / k - x);
    const best = npv.indexOf(Math.max(...npv));
    const step = (i: number) => tidy(((at(y, i) - at(y, i - 1)) / (at(c, i) - at(c, i - 1))) * 100);
    return best === 2 ? `Large, as the step from Medium to Large earns ${step(2)}%` : `${SIZES[best]}, as the step from ${SIZES[best]} to ${SIZES[best + 1]} earns only ${step(best + 1)}%`;
  },
});

export const conflictTemplates: Template[] = [counting, lending, range, profile, crossover, extra, three].map((t) => twoMarks(t as Template));

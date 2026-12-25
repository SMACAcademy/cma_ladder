/** K31.d2: a plan that misses the profit goal, three measures, and two pairs of them worked out together. */
import { costAtEfficiency, planProfit, type Plan } from '@/engine/strategic/profitPlan';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, clean, grab, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor } from './K27.kit';

const unitOf = unitsFor('K31');

const GOODS = ['water filters', 'study tables', 'mixer grinders', 'travel bags', 'wall fans', 'baby prams'] as const;
/** Wages a unit, the present efficiency ratio and the one after the training, with whole savings. */
const PACE = [[40, 80, 100], [48, 90, 96], [60, 85, 102], [50, 90, 100], [36, 80, 90], [54, 80, 90], [45, 80, 90], [76, 90, 95], [60, 88, 96], [72, 88, 96], [80, 75, 100], [90, 80, 96]] as const;

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [wages, from, to] = rng.pick(PACE);
  const saved = wages - costAtEfficiency(wages, from, to);
  const material = rng.step(60, 220, 10);
  const variable = material + wages;
  const contribution = rng.step(70, 160, 10);
  const plan: Plan = { units: rng.step(8000, 20_000, 1000), price: variable + contribution, variable, fixed: 0 };
  plan.fixed = Math.round((plan.units * contribution * rng.pick([0.55, 0.6, 0.65])) / 10_000) * 10_000;
  const [rise, lost] = [rng.pick([10, 12, 15, 20, 25]), rng.pick([4, 5, 6, 8, 10])];
  const [more, advertising] = [rng.pick([10, 12, 15, 20]), rng.step(30_000, 1_20_000, 10_000)];
  const limit = Math.round((plan.units * (100 + more / 2)) / 100 / 500) * 500;
  const hire = rng.step(10_000, 60_000, 5000);
  const training = rng.step(10_000, 60_000, 5000);
  const [fewer, many] = [(plan.units * (100 - lost)) / 100, (plan.units * (100 + more)) / 100];
  const planned = planProfit(plan);
  const a = planProfit({ ...plan, units: fewer, price: plan.price + rise }) - planned;
  const b = planProfit({ ...plan, units: many }) - planned - advertising - hire;
  const c = plan.units * saved - training;
  const ac = planProfit({ ...plan, units: fewer, price: plan.price + rise, variable: variable - saved }) - training;
  const bc = planProfit({ ...plan, units: many, variable: variable - saved }) - training - advertising - hire;
  const high = Math.max(ac, bc);
  const low = Math.min(ac, bc);
  const pct = rng.pick([12, 15, 16, 20]);
  const goal = Math.floor((low + rng.pick([0.3, 0.5, 0.7]) * (high - low)) / (pct * 1000)) * pct * 1000;
  const capital = (goal * 100) / pct;
  if (!clean(saved, fewer, many, a, b, c, limit - plan.units, many - limit) || goal <= low || goal >= high || high - low < 15_000) return null;
  if ([a, b, c].some((x) => planned + x >= goal || x < 5000) || goal - planned < 40_000) return null;
  const pair = ac > bc ? 'A and C' : 'B and C';
  const [unitsThen, each] = ac > bc ? [fewer, contribution + rise + saved] : [many, contribution + saved];
  const spare = Math.floor((high - goal) / each);
  if (spare < 20) return null;
  const least = unitsThen - spare;

  return {
    prompt: {
      text: `The owners of ${pickFirm(rng)}, a maker of ${goods}, want ${pct}% a year before tax on their capital of ${inr(capital)}. The draft plan for next year is below. It misses this goal. Three measures are on the table:\n- **A.** Raise the price by ${inr(rise)}. The sales office expects to lose ${lost}% of the units.\n- **B.** Spend ${inr(advertising)} on advertising. It should bring ${more}% more units at the present price. Above ${num(limit)} units a year a further machine must be hired for ${inr(hire)}.\n- **C.** Train the operators for ${inr(training)}. This should raise the efficiency ratio from ${from}% to ${to}%. The operators are paid by the hour.\n\nA and B are not to be tried in the same year, as nobody could then tell what each of them did.\n\n(a) Find the goal, the planned profit and the gap.\n(b) What does each measure bring by itself?\n(c) Work out the profit with A and C together, and with B and C together.\n(d) Recommend what to do, and say what has to be watched.`,
      tables: [
        {
          head: ['Draft plan', 'Amount'],
          rows: [['Units to be made and sold', num(plan.units)], ['Price', inr(plan.price)], ['Material a unit', inr(material)], [`Wages a unit, at an efficiency ratio of ${from}%`, inr(wages)], ['Fixed cost of the year', inr(plan.fixed)]],
        },
      ],
    },
    conventions: ['All other costs stay as planned. Training and advertising are charged to next year in full.'],
    checkpoints: [
      rupeeCheck('gap', 'Gap between the goal and the planned profit', goal - planned, 'The return on the capital less the contribution of all units after fixed cost.'),
      rupeeCheck('a', 'Gain from A alone', a, 'The units that are left × the new contribution, against the plan.'),
      rupeeCheck('b', 'Gain from B alone', b, 'Further units × contribution, less all that is spent for them.'),
      rupeeCheck('c', 'Gain from C alone', c, 'Wages a unit × old ratio ÷ new ratio gives the new wages. Then take off the training.'),
      rupeeCheck('ac', 'Profit with A and C together', ac, 'The saving in wages arises only on the units that are still made.', (own) => goal - (own.gap ?? 0) + (own.a ?? 0) + (((own.c ?? 0) + training) * fewer) / plan.units - training),
      rupeeCheck('bc', 'Profit with B and C together', bc, 'The saving in wages arises on the further units as well.', (own) => goal - (own.gap ?? 0) + (own.b ?? 0) + (((own.c ?? 0) + training) * many) / plan.units - training),
    ],
    answer: [
      {
        text: `**(a) Goal and gap**\nGoal: ${pct}% of ${inr(capital)} = ${inr(goal)}.\nPlan: contribution ${inr(plan.price)} − ${inr(material)} − ${inr(wages)} = ${inr(contribution)} a unit. ${num(plan.units)} × ${inr(contribution)} − ${inr(plan.fixed)} = ${inr(planned)}.\nGap: ${inr(goal - planned)}.`,
      },
      {
        text: [
          '**(b) Each measure alone**',
          `**A.** ${num(fewer)} units × ${inr(contribution + rise)} = ${inr(fewer * (contribution + rise))}, against ${inr(plan.units * contribution)}: a gain of ${inr(a)}.`,
          `**B.** ${num(many - plan.units)} further units × ${inr(contribution)} = ${inr((many - plan.units) * contribution)}, less advertising ${inr(advertising)}. The ${num(many)} units are above ${num(limit)}, so the hire of ${inr(hire)} is needed too: a gain of ${inr(b)}.`,
          `**C.** Wages a unit: ${inr(wages)} × ${from} ÷ ${to} = ${inr(wages - saved)}, so ${inr(saved)} less. ${num(plan.units)} × ${inr(saved)} − ${inr(training)}: a gain of ${inr(c)}.`,
          'None of them closes the gap alone.',
        ].join('\n'),
      },
      {
        text: '**(c) Two measures together**',
        tables: [
          statement('Profit of the plan with two measures (₹)', ['A and C', 'B and C'], [
            ['Units', fewer, many],
            ['Contribution a unit', contribution + rise + saved, contribution + saved],
            ['Contribution in all', fewer * (contribution + rise + saved), many * (contribution + saved)],
            ['Less: fixed cost of the plan', plan.fixed, plan.fixed],
            ['Less: training', training, training],
            ['Less: advertising and hire', 0, advertising + hire],
            ['**Profit**', ac, bc],
          ]),
        ],
      },
      { text: `The gains of (b) cannot just be added. C saves ${inr(saved)} on each unit. In all it saves ${lost}% less in wages if A has cut the units, and ${more}% more on the units of B.` },
      {
        text: [
          '**(d) Recommendation**',
          `**Take up ${pair}.** This gives ${inr(high)}, which is ${inr(high - goal)} above the goal. The other pair ends at ${inr(low)} and stays ${inr(goal - low)} short.`,
          ac > bc
            ? `- **Watch the units.** The sales office expects to lose ${lost}%. The goal still holds with ${num(least)} units, ${num(spare)} fewer than the ${num(fewer)} in this plan. If more are lost, it is missed. A test of the new price in one area would show it early.`
            : `- **Watch the units.** The goal still holds with ${num(least)} units, ${num(spare)} fewer than the ${num(many)} that the advertising should bring. If fewer come, it is missed. So hire the further machine only when the orders are there.`,
          `- **Watch the training.** The saving is real only if the efficiency ratio reaches ${to}%. Look at the ratio each month. ${to >= 100 ? `A pace of ${to}% ${to === 100 ? 'is the full standard' : 'is above the standard'}, so ask the works first whether the operators can keep it up.` : 'It would still lie below the standard, so the target looks fair.'}`,
          '- **Pay.** The operators earn less if they need fewer hours at the same pay by the hour. Agree on this with them before the training starts, or they will have no reason to work faster.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Goal of ${inr(goal)}`),
      step(0.5, `Planned profit of ${inr(planned)} and a gap of ${inr(goal - planned)}`),
      step(1, `A: a gain of ${inr(a)} on fewer units`),
      step(1, `B: a gain of ${inr(b)} after advertising and hire`),
      step(1, `C: wages of ${inr(wages - saved)} a unit and a gain of ${inr(c)}`),
      step(1, `A and C together: ${inr(ac)}`),
      step(1, `B and C together: ${inr(bc)}`),
      step(0.5, `The choice of ${pair}, with the comparison to the goal`),
      step(0.5, 'What to watch: units, efficiency ratio, or the pay of the operators'),
    ],
    watch: [
      `Wages do not fall by ${to - from}% when the ratio rises from ${from}% to ${to}%. The hours are multiplied by ${from} ÷ ${to}.`,
      'Look at the limit of the machines before you count the gain of B.',
      'Work out each pair anew from its own units. Do not add the single gains.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [units, price, material, wages, fixed] = [0, 1, 2, 3, 4].map((i) => at(s, 0, i, 1)) as [number, number, number, number, number];
  const [from, to] = [grab(s, /ratio from (\d+)%/), grab(s, /to (\d+)%\. The operators/)];
  const goal = (grab(s, /want (\d+)% a year/) * grab(s, /capital of ₹ ([\d,]+)\./)) / 100;
  const [rise, lost, adv, more] = [grab(s, /price by ₹ ([\d,]+)\./), grab(s, /lose (\d+)% of/), grab(s, /Spend ₹ ([\d,]+) on/), grab(s, /bring (\d+)% more/)];
  const [limit, hire, train] = [grab(s, /Above ([\d,]+) units/), grab(s, /hired for ₹ ([\d,]+)\./), grab(s, /operators for ₹ ([\d,]+)\./)];
  // The whole account of the year, for any set of measures.
  const year = (useA: boolean, useB: boolean, useC: boolean) => {
    const sold = units * (1 - (useA ? lost / 100 : 0) + (useB ? more / 100 : 0));
    const pay = useC ? (wages * from) / to : wages;
    return sold * (price + (useA ? rise : 0)) - sold * material - sold * pay - fixed - (useB ? adv : 0) - (sold > limit ? hire : 0) - (useC ? train : 0);
  };
  const plan = year(false, false, false);
  const round = (x: number) => Math.round(x * 100) / 100;
  return agrees(s, { gap: round(goal - plan), a: round(year(true, false, false) - plan), b: round(year(false, true, false) - plan), c: round(year(false, false, true) - plan), ac: round(year(true, false, true)), bc: round(year(false, true, true)) });
}
export const planUnit = unitOf(2, 'A plan that misses the goal', 'The gap, three measures alone, two pairs together, and a recommendation with its weak points', { build, verify });

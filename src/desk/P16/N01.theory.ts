/** N01.d5: theory. The four assumptions of linear programming tested on a case, and what to do where they fail. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { guidePart, listPart, sevenPoints, type Part } from '../P09/T16.kit';

interface Scene {
  firm: string;
  story: string;
  /** What the case says about each assumption. */
  proportion: string;
  sum: string;
  parts: string;
  known: string;
  /** What to do in the case about each of three weak points. */
  cureCost: string;
  cureWhole: string;
  cureKnown: string;
}
const SCENES: Scene[] = [
  {
    firm: 'Sarathi Buses',
    story: 'Sarathi Buses builds city buses and school vans. It wants a linear programme for the next quarter. A bus takes 300 hours of welding, whether five or fifteen are built. Steel costs less per tonne once more than 200 tonnes are ordered. Buses and vans share one paint shop, and each change of colour costs half a day. The firm can build about eight buses in a quarter. The price of steel is agreed for the year, but nobody knows yet what the new brakes will cost.',
    proportion: 'the welding hours fit, as each bus takes 300 hours. The steel does not, as a tonne gets cheaper above 200 tonnes',
    sum: 'the paint shop breaks this rule. If both kinds are built, the changes of colour take time that neither kind would need alone',
    parts: 'a plan of 7.4 buses cannot be carried out',
    known: 'the price of steel is agreed, but the cost of the new brakes is not known',
    cureCost: 'solve the programme twice, once with each price of steel, and check which answer fits its own price',
    cureWhole: 'with only eight buses, a rounded plan may be far from the best. Test the whole plans near the corner, or use integer programming',
    cureKnown: 'solve again with a low and a high cost of the brakes. If the plan stays the same, the doubt does not matter',
  },
  {
    firm: 'Madhurima Sweets',
    story: 'Madhurima Sweets plans its boxes of laddus and barfis for a festival week with a linear programme. A box of laddus takes 400 g of sugar in any batch. New helpers are slow at first, and a box takes less time after some days. Both sweets are cooked on the same stoves. If barfi follows laddu, the pans are still hot, and gas is saved. The kitchen makes some 9,000 boxes. Sugar is already in the store at a known cost. The number of guests in the festival week depends on the weather.',
    proportion: 'the sugar fits, at 400 g a box. The time of the new helpers does not, as a box takes less time after some days',
    sum: 'the stoves break this rule. The gas for both sweets together is less than the sum of what each needs alone',
    parts: 'boxes are whole, but among 9,000 boxes a fraction hardly matters',
    known: 'the cost of sugar is known, but the demand depends on the weather',
    cureCost: 'use the average time of the whole week for a box, or plan the first days apart from the rest',
    cureWhole: 'round the plan down to whole boxes. With 9,000 boxes, the loss is tiny',
    cureKnown: 'solve again for a wet and for a dry week, and see how far the plan changes',
  },
  {
    firm: 'Drishti Media',
    story: 'Drishti Media plans how many notices to place in a newspaper and how many spots to buy on the radio. It wants a linear programme that reaches the most people. Each radio spot costs ₹ 9,000, however many are bought. The tenth notice in the same paper reaches few people who have not seen the first nine. Many readers of the paper also hear the radio. The client can pay for about twelve notices. The rates are printed in a list, but the number of listeners is a guess.',
    proportion: 'the cost of the spots fits, at ₹ 9,000 each. The reach does not, as the tenth notice finds few new readers',
    sum: 'the two media overlap. Many people are reached by both, so the total is less than the sum',
    parts: 'nobody can place 11.6 notices',
    known: 'the rates are printed, but the number of listeners is a guess',
    cureCost: 'set a ceiling on the notices in one paper, so that the reach per notice stays about the same up to it',
    cureWhole: 'with twelve notices at most, one more or less counts. Test the whole plans near the corner, or use integer programming',
    cureKnown: 'solve again with fewer listeners. If the plan changes soon, ask for a survey before the money is spent',
  },
  {
    firm: 'Vanashree Orchards',
    story: 'Vanashree Orchards has 60 hectares for mangoes and guavas and wants a linear programme for its planting. A hectare of mangoes needs 100 saplings, on any area. Water from the well costs more per litre once the pump runs at night as well. Bees from the mango trees also raise the crop of guava trees next to them. Land can be split between the two in any way. The number of saplings is known, but the price of guavas in five years is not.',
    proportion: 'the saplings fit, at 100 for each hectare. The water does not, as a litre costs more once the pump runs at night',
    sum: 'the bees break this rule. Guavas next to mangoes bear more than guavas alone',
    parts: 'the rule holds here, as a plan of 22.5 hectares can be carried out',
    known: 'the saplings are known, but the price of guavas in five years is not',
    cureCost: 'split the water into two variables, one at the day cost with a ceiling and one at the night cost',
    cureWhole: 'land needs no cure. Fractions of a hectare are fine, and the corner can be used as it stands',
    cureKnown: 'find the price of guavas at which the best plan would change, and ask how likely that price is',
  },
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const rules = (x: Scene): Part => ({
  ask: '(a) Name the four assumptions of linear programming, and test each on the facts of the case. (4 marks)',
  title: '(a) Four assumptions, tested',
  points: [
    `**Proportionality.** Use and worth grow in step with the quantity. ${cap(x.proportion)}.`,
    `**Additivity.** The total is the sum of what each product uses or earns by itself. ${cap(x.sum)}.`,
    `**Divisibility.** A plan may hold fractions. ${cap(x.parts)}.`,
    `**Certainty.** All figures are known and stay the same for the period. ${cap(x.known)}.`,
  ],
  guide: ['Proportionality explained, with one fact that fits and one that does not', 'Additivity explained, with the fact where two products affect each other', 'Divisibility explained and judged for this case', 'Certainty explained, with the known and the unknown figure'],
});
const cures = (x: Scene): Part => ({
  ask: `(b) Advise ${x.firm} how it can still use the method, with one step for costs or times that change, one for whole units and one for doubtful figures. (3 marks)`,
  title: '(b) How the method can still be used',
  points: [`**Figures that change with the quantity:** ${x.cureCost}.`, `**Whole units:** ${x.cureWhole}.`, `**Doubtful figures:** ${x.cureKnown}.`],
  guide: ['A workable step for the figure that changes with the quantity', 'A step for whole units that suits the size of the plan', 'The plan tested with other values of the doubtful figure'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [rules(x), cures(x)];
  return {
    prompt: { text: `${x.story}\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences. No calculation is needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Each assumption needs a fact of the case. A bare list earns half at the most.',
      'Proportionality is about one product, additivity about two together. Do not mix them up.',
      'Do not write that the method cannot be used. Say what must be changed or tested first.',
    ],
  };
}
const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const answer = s.answer.map((p) => p.text).join('\n').toLowerCase();
  return x !== undefined && sevenPoints(s) && [x.proportion, x.sum, x.parts, x.known, x.cureCost, x.cureWhole, x.cureKnown].every((t) => answer.includes(t.toLowerCase()));
};
export const theoryUnit = unitsFor('N01')(5, 'Theory: do the assumptions hold?', 'Four assumptions tested on a case, and three ways to use the method all the same', { build, verify });

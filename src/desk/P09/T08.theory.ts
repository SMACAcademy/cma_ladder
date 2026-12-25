/** T08.d1 and T08.d2: theory. Design thinking applied to a given problem, and the stage of a product's life with what fits it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Problem {
  firm: string;
  text: string;
  watch: string;
  define: string;
  ideas: string;
  model: string;
}
const PROBLEMS: Problem[] = [
  { firm: 'Setu Bank', text: 'Many small shopkeepers have opened an account but never use the app for payments.', watch: 'the team stands beside the counter for a day. It sees that hands are wet or full, and that a queue is waiting', define: '“A shopkeeper must be able to see that the money has come, without touching the phone.”', ideas: 'a voice that calls out the amount, a light, a bell, a printed slip', model: 'a phone in a box plays a recorded voice, which a team member starts by hand' },
  { firm: 'Arogya Clinic', text: 'One patient in four does not come on the agreed date.', watch: 'the team talks with those who stayed away. Many had lost the slip, and some could not leave work in the morning', define: '“A patient needs a date that fits the working day, and a reminder that cannot be lost.”', ideas: 'evening hours, a call the day before, a sticker for the calendar, choosing the date oneself', model: 'for two weeks, one nurse calls 40 patients on the day before, with a simple list' },
  { firm: 'Pankhi Tiffins', text: 'Schools report that children bring back half of the lunch.', watch: 'the team eats with the children. Break is 15 minutes, the lids are hard to open, and the food is cold', define: '“A child needs a warm meal that can be opened and eaten in ten minutes.”', ideas: 'finger food, one lid instead of three, smaller portions, warm trolleys', model: 'three kinds of paper boxes are filled with rolls and rice balls for one class' },
  { firm: 'Nagar Library', text: 'Fewer young people come each year, although the stock of books has grown.', watch: 'the team spends afternoons with students. They study in noisy tea stalls, as the library closes at five', define: '“A student needs a quiet place with light and power in the evening.”', ideas: 'evening hours, a self-service room, study desks to book, tea at the entrance', model: 'for one month, one room stays open until 9 p.m. with borrowed lamps' },
  { firm: 'Kisan Pumps', text: 'Farmers buy the new solar pump but go back to diesel after a few weeks.', watch: 'the team stays in a village. Dust covers the panels, water becomes scarce by noon, and nobody dares to clean the glass', define: '“A farmer must be able to keep the panel clean alone, without fear of breaking it.”', ideas: 'a brush on a pole, a panel that tilts, a picture on the frame, a cleaning day in the village', model: 'five farmers get a brush on a bamboo pole and a sheet with three pictures' },
];

const applied = (x: Problem): Part => ({
  ask: '(a) Show how the first four stages of design thinking could be carried out here. (4 marks)',
  title: '(a) Four stages',
  points: [
    `**Empathise.** The team learns from the users and sets its own assumptions aside. For example, ${x.watch}.`,
    `**Define.** The findings are sorted, and the problem is stated from the view of the user. For example: ${x.define}`,
    `**Ideate.** Many ideas are collected without judging them. For example: ${x.ideas}.`,
    `**Prototype.** The best ideas become cheap, quick models. For example, ${x.model}.`,
  ],
  guide: ['Empathise: learning from users, with an example that fits the case', 'Define: a problem statement from the user’s view, without a solution in it', 'Ideate: many ideas without judging, with examples', 'Prototype: a cheap and quick model, with an example'],
});

const DESIGN_ENDS: Record<'test' | 'marks' | 'cost', (x: Problem) => Part> = {
  test: () => ({
    ask: '(b) Explain the stage of testing, and why the five stages are not a straight line. For which problems is design thinking not needed? (3 marks)',
    title: '(b) Testing, loops and limits',
    points: [
      '**Testing.** Users try the model while the team looks on and listens. The aim is to find faults while they cost little, and not to be praised.',
      '**Loops.** A test may show that the idea is wrong, or that the problem was stated wrongly. Then the team goes back to an earlier stage. Stages may also overlap.',
      '**Limits.** Where the problem and its solution are known, as with a wrong figure in a bill, the fault is simply mended. Design thinking suits problems that are unclear.',
    ],
    guide: ['Testing: users try the model, and faults are found cheaply', 'Going back to earlier stages, with a reason', 'Not needed for known problems with known solutions'],
  }),
  marks: () => ({
    ask: '(b) Name three marks of a good product design, and say for each how it could be checked before the launch. (3 marks)',
    title: '(b) Marks of a good design',
    points: [
      '**Easy to use.** Ten people who have never seen the product try it without help, and it is noted where they stop.',
      '**Reliable and durable.** The product is used in a test as often as in several years, and failures are counted.',
      '**Safe.** The team looks for ways in which it could be used wrongly, and tries whether anybody can be hurt. Easy repair, a pleasing look and a fair cost would be other good answers.',
    ],
    guide: ['One mark with a check that fits it', 'A second mark with a check that fits it', 'A third mark with a check that fits it'],
  }),
  cost: () => ({
    ask: '(b) The finance head asks how good design can lower cost. Explain simplification, standardisation and value analysis. (3 marks)',
    title: '(b) Three tools against needless cost',
    points: [
      '**Simplification.** Fewer parts, steps and kinds mean less buying, storing, fitting and fewer faults. Hinge and lid can be made in one piece.',
      '**Standardisation.** One agreed size or part serves many products. It is bought in larger lots at a lower price, and less stock is needed.',
      '**Value analysis.** For each part, the team asks what it does and whether the same function can be had for less. A cheaper part that does the job less well is no gain.',
    ],
    guide: ['Simplification with its effect on cost', 'Standardisation with its effect on cost', 'Value analysis: function against cost, with the function kept'],
  }),
};

function buildDesign(rng: Rng): DeskSheet {
  const x = rng.pick(PROBLEMS);
  const a = applied(x);
  const b = DESIGN_ENDS[rng.pick(['test', 'marks', 'cost'] as const)](x);
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text} The head wants to use design thinking.\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other examples that fit the case earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Begin with the users, and not with an idea of your own.',
      'A problem statement must not contain the solution.',
      'Give an example from the case for each stage. The names alone earn little.',
    ],
  };
}

interface Life {
  firm: string;
  text: string;
  stage: string;
  signs: string;
  market: string;
  production: string;
  next: string;
}
const LIVES: Life[] = [
  { firm: 'Vidyut Cycles', text: 'Its electric cycle came out eight months ago. Some 90 are sold a month, mostly to people who like new things. The launch cost more than sales have brought in, and dealers still have to be won.', stage: 'introduction', signs: 'the product is new, sales are small, and spending on the launch is higher than the income', market: 'make the cycle known, let people try it, win first dealers, and set the price with a view to rivals who may follow', production: 'make small lots on general machines and keep the drawing open for changes', next: 'growth, if first buyers are pleased. Capacity and parts for it should be planned now, but bought only when sales confirm the plan' },
  { firm: 'Hawa Fryers', text: 'Orders for its air fryer have risen by 70% a year. Three rivals have appeared, and customers wait five weeks.', stage: 'growth', signs: 'sales climb quickly, rivals enter, and output lags behind demand', market: 'win new buyers and dealers quickly, before rivals get them, and shorten the wait', production: 'add shifts and machines, move from general machines to a line, and secure the supply of parts', next: 'maturity, when the rate of growth falls. The last step of capacity should then be weighed with care' },
  { firm: 'Shanti Fans', text: 'Its ceiling fan is found in nearly every home. Sales have been level for five years, and eleven makers fight with discounts.', stage: 'maturity', signs: 'sales are high but level, the market is saturated, and margins are under pressure', market: 'stand out, for example with a fan that uses half the power, keep old customers, and look for new uses and groups', production: 'use a steady, large volume for low cost, with special machines and fewer kinds of parts', next: 'decline, sooner or later. A better variant can stretch this stage, and new products must be on the way' },
  { firm: 'Smriti Films', text: 'Sales of its film rolls have fallen by a sixth in each of the last six years. Two of four rivals have left the market.', stage: 'decline', signs: 'sales fall year after year, because digital cameras meet the need, and rivals leave', market: 'stop costly advertising, serve the remaining buyers at a price that pays, or sell the line to a small specialist', production: 'free capacity for other goods, make the rest in few large lots or have it made outside', next: 'the end. It should be planned: a last date for orders, enough stock for loyal customers, and work for the people of the line' },
  { firm: 'Zenith Phones', text: 'Its new phone sold 80,000 in the second month. Now, in month 14, sales are level at 60,000, and a rival has announced a model with a far better camera.', stage: 'maturity, and near to decline', signs: 'sales have passed their peak and are level, and a better technique is about to replace the product', market: 'use price and offers to sell while there is still demand, and prepare buyers for the next model', production: 'buy no more special parts than will surely be used, and get the line ready for the next model', next: 'a steep decline, as is usual with high-tech goods. All cost must be earned back within a few months' },
];

const stagePart = (x: Life): Part => ({
  ask: '(a) In which stage of its life cycle is this product, and why? What should the firm do in the market and in production, and what comes next? (4 marks)',
  title: '(a) The stage and what fits it',
  points: [
    `**Stage.** The product is in ${x.stage}: ${x.signs}.`,
    `**In the market.** The firm should ${x.market}.`,
    `**In production.** It should ${x.production}.`,
    `**What comes next.** The next stage is ${x.next}.`,
  ],
  guide: ['The right stage, with signs from the case', 'Steps in the market that fit the stage', 'Steps in production that fit the stage', 'A look at the next stage and how to prepare for it'],
});

const LIFE_ENDS: Record<'curve' | 'ages' | 'season', (x: Life) => Part> = {
  curve: () => ({
    ask: '(b) Compare the life cycle of an everyday product such as soap with that of a high-tech product such as a phone. Give three points. (3 marks)',
    title: '(b) Two curves',
    points: [
      '**Length.** Soap may stay in maturity for decades. A phone passes all stages within one or two years.',
      '**Shape.** The curve of soap rises slowly and has a long level top. That of a phone rises steeply, has a sharp peak and falls just as steeply.',
      '**What follows.** The maker of phones must launch in time with full capacity, earn its cost back in months and have the next model ready. The maker of soap can rely on small changes and low cost.',
    ],
    guide: ['Length of life compared', 'Shape of the curves compared', 'What the difference means for the firms'],
  }),
  ages: () => ({
    ask: '(b) Why should a firm have products in different stages of the life cycle? Give three points. (3 marks)',
    title: '(b) Products of different ages',
    points: [
      '**Money.** Mature products bring in more than they need. New ones need more than they bring in. The first pay for the second.',
      '**The future.** Each product declines one day. If nothing is growing up behind it, the income of the firm falls with it.',
      '**Risk and use of the plant.** If one product fails, others carry the firm. And capacity that a declining product sets free can be used by a growing one.',
    ],
    guide: ['Mature products pay for new ones', 'New products replace those that decline', 'Spread of risk, or use of capacity set free'],
  }),
  season: () => ({
    ask: '(b) A trainee says: “Sales fell in the last two months, so the product is in decline. And after a decline, nothing can be done.” Give your view in three points. (3 marks)',
    title: '(b) Two months, and the end?',
    points: [
      '**Two months are too short.** They may show a season, a strike or a missing part. The months should be compared with the same months of last year, and over several years.',
      '**The curve is no law.** It shows the usual path. Products can stay mature for decades, or fail at the launch.',
      '**Something can be done.** New uses, new groups of buyers or a better variant can stretch the life of a product. If the need has really gone, a planned way out is better than costly advertising.',
    ],
    guide: ['A short fall may be a season or an accident', 'The life cycle is a usual path and not a law', 'Ways to stretch the life, or a planned end'],
  }),
};

function buildLife(rng: Rng): DeskSheet {
  const x = rng.pick(LIVES);
  const a = stagePart(x);
  const b = LIFE_ENDS[rng.pick(['curve', 'ages', 'season'] as const)](x);
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other steps that fit the stage earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Give the reason for the stage from the case, and not only its name.',
      'Look at how sales move, not only at how large they are.',
      'Speak about the market and about production. The question asks for both.',
    ],
  };
}

const knows = (texts: readonly { firm: string; text: string }[], has: (i: number) => string) => (s: DeskSheet): boolean => {
  const i = texts.findIndex((v) => s.prompt.text.startsWith(`Read this about ${v.firm}. ${v.text}`));
  return i >= 0 && sevenPoints(s) && s.answer[0]?.text.includes(has(i)) === true;
};

const unit = unitsFor('T08');
export const thinkingUnit = unit(1, 'Theory: design thinking for a given problem', 'Four stages applied to a case, then three points on testing, on a good design or on cost', { build: buildDesign, verify: knows(PROBLEMS, (i) => PROBLEMS[i]?.define ?? '?') });
export const lifeUnit = unit(2, 'Theory: a product and its stage of life', 'The stage of a product with its reasons and what fits it, then three points on the life cycle', { build: buildLife, verify: knows(LIVES, (i) => LIVES[i]?.signs ?? '?') });

/** T12.d4: theory. The parts of a linear programme and what the method takes for granted, on a firm's own case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  who: string;
  choice: string;
  aim: string;
  limit: string;
  /** Where proportion, whole units and certainty fail here. */
  curve: string;
  pieces: string;
  doubt: string;
}
const CASES: Case[] = [
  { firm: 'Himgiri Juices', who: 'the works manager', choice: 'litres of apple juice and of plum juice to press in a week', aim: 'the highest contribution', limit: 'pressing hours, and the plums that the orchards can deliver', curve: 'a second press run needs far less cleaning time than the first', pieces: 'juice leaves the works in full tankers only', doubt: 'the harvest of plums depends on the weather' },
  { firm: 'Pushkar Buses', who: 'the traffic manager', choice: 'trips by large and by small buses on a fair day', aim: 'the lowest cost for carrying the pilgrims', limit: 'drivers on duty, and the seats that are needed', curve: 'fuel per trip rises once the road is crowded', pieces: 'half a trip has no meaning', doubt: 'nobody knows how many pilgrims will come' },
  { firm: 'Lakshadeep Coir', who: 'the owner', choice: 'mats and ropes to make in a month', aim: 'the highest contribution', limit: 'loom hours, and the bales of fibre in store', curve: 'weavers work faster after the first hundred mats', pieces: 'a large mat for a temple cannot be left half made', doubt: 'the price of rope changes from week to week' },
  { firm: 'Kaveri Kitchens', who: 'the dietician', choice: 'kg of rice and of lentils in a hostel meal', aim: 'the lowest cost', limit: 'the protein and the energy that a meal must give', curve: 'the dealer gives a discount on large lots of rice', pieces: 'rice is sold in full sacks', doubt: 'the price of lentils may double before the month ends' },
  { firm: 'Deccan Prints', who: 'the press foreman', choice: 'school books and calendars to print in a week', aim: 'the highest contribution', limit: 'press hours, and the reams of paper there are', curve: 'long runs of one job save hours of setting up', pieces: 'a customer wants a full order of calendars or none', doubt: 'the press may stand still for repairs' },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const parts = [
    `**Decision variables.** They are the quantities the firm is free to choose. Here: ${x.choice}.`,
    `**Objective.** One figure is to be made as high or as low as possible. Here it is ${x.aim}, written as a sum over the variables.`,
    `**Constraints.** They are the limits that every plan must keep, written with ≤, ≥ or =. Here: ${x.limit}. No quantity may fall below nil.`,
  ];
  const doubts = [
    `**Proportion.** Each unit is taken to use and to earn as much as the last. Here ${x.curve}, so the relation is not a straight line.`,
    `**Fractions.** The best plan may have parts of units in it. Here ${x.pieces}, so the plan has to be moved to whole figures and tested again.`,
    `**Certainty.** Every figure is taken as known and fixed for the period. Here ${x.doubt}. The manager should see how far the figures may move before the plan changes.`,
    '**One objective, and two axes.** The method makes one aim the best. Others have to be written as limits. A graph also serves two variables only, and with more the simplex method is needed.',
  ];
  return {
    prompt: { text: `${x.firm} wants to plan with linear programming. ${x.who.charAt(0).toUpperCase()}${x.who.slice(1)} has to choose the ${x.choice}.\n\n(a) Explain the three parts of a linear programme with the help of this case. (3 marks)\n(b) A colleague points out that ${x.curve}, that ${x.pieces}, and that ${x.doubt}. Explain which assumptions of the method these facts touch, and name one more limit of the graph method. (4 marks)` },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The parts of the model**', ...parts.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
      { text: ['**(b) What the method takes for granted**', ...doubts.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): decision variables, with those of the case'),
      step(1, 'Part (a): objective, with the aim of the case'),
      step(1, 'Part (a): constraints with their signs, with those of the case, and no quantity below nil'),
      step(1, 'Part (b): proportion, tied to the first fact'),
      step(1, 'Part (b): quantities that can be divided, tied to the second fact'),
      step(1, 'Part (b): known and fixed figures, tied to the third fact'),
      step(1, 'Part (b): one more limit, such as a single objective or two variables only'),
    ],
    watch: [
      'Tie each assumption to the fact given in the question. A bare list earns fewer marks.',
      'Do not say that the method is useless. Say what has to be checked after the plan is found.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.curve, x.pieces, x.doubt].every((f) => s.prompt.text.includes(f));
}

export const theoryUnit = unitsFor('T12')(4, 'Theory: the model and what it takes for granted', 'Three parts of a linear programme, then four points on its assumptions and limits', { build, verify });

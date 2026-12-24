/** N13.d5: a case without figures. Four plans that forget learning, then people who leave, a machine, or a price below cost to win a market. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  /** 'builds dental chairs by hand.' */
  story: string;
  one: string;
  many: string;
  /** Hand work that takes most of the time. */
  hand: string;
  /** What each one needs, however skilled the people are. */
  material: string;
  /** Who leaves, and why. */
  leave: string;
  machine: string;
  rival: string;
}
const CASES: Case[] = [
  { firm: 'Neelkanth Carriages', story: 'builds open carriages for weddings.', one: 'carriage', many: 'carriages', hand: 'bending and joining the wooden frame', material: 'four wheels and a set of springs', leave: 'joiners go home to their villages for the harvest, and many do not return', machine: 'a steam press that bends the wood by itself', rival: 'a workshop in the next town' },
  { firm: 'Sagarika Sails', story: 'makes sailing boats for clubs.', one: 'boat', many: 'boats', hand: 'laying and smoothing the hull', material: 'a mast and two sails', leave: 'boat builders are drawn away by a large shipyard that pays more', machine: 'a spraying robot that lays the hull', rival: 'a yard on the other coast' },
  { firm: 'Alaknanda Observatories', story: 'builds large telescopes for schools and colleges.', one: 'telescope', many: 'telescopes', hand: 'grinding and testing the mirror', material: 'a block of glass and a steel mount', leave: 'mirror grinders retire, as most of them began together thirty years ago', machine: 'a grinding machine that is steered by a program', rival: 'a maker who has sold only field glasses so far' },
  { firm: 'Raagini Instruments', story: 'has begun to build concert harps.', one: 'harp', many: 'harps', hand: 'carving the neck and fitting the strings', material: 'a set of strings and seasoned wood', leave: 'young carvers leave after a year to open shops of their own', machine: 'a cutter that carves the neck from a drawing', rival: 'a maker of guitars' },
  { firm: 'Dhruva Rescue', story: 'fits out vans as mobile clinics.', one: 'clinic', many: 'clinics', hand: 'laying pipes and cables behind the walls', material: 'a van and an oxygen unit', leave: 'electricians are hired for one season at a time', machine: 'a machine that cuts and bundles all pipes and cables beforehand', rival: 'a firm that fits out buses' },
  { firm: 'Mandakini Stages', story: 'makes moving stages for theatres.', one: 'stage', many: 'stages', hand: 'setting the rails and the ropes', material: 'two motors and forty metres of rail', leave: 'riggers travel on with theatre groups after a few months', machine: 'a laser rig that sets the rails by itself', rival: 'a maker of lifts for goods' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const plans = (x: Case): Part => ({
  ask: '(a) Take the four plans of the accountant one by one. Say how the learning effect touches each of them, and what should be done. (4 marks)',
  title: '(a) Four plans and the learning effect',
  points: [
    `**The standard time.** The first ${x.one} is the slowest of all. Against its time every later one looks like a success, and large favourable variances will appear without any merit. The standard should fall along the expected curve, and become fixed only when the hours stop falling.`,
    `**The delivery dates.** The same people finish more ${x.many} a month as they get quicker at ${x.hand}. Equal numbers for each month promise too much for the start and too little for the end. The dates should follow the curve, with few at first and more later.`,
    `**The cash plan.** Wages for each ${x.one} are highest at the beginning, while the customers have paid for hardly anything. Equal wages for each one hide this gap. The firm should plan for a loan, or ask for an advance on the first orders.`,
    `**The material.** Each ${x.one} needs ${x.material}, whoever builds it. This part of the cost does not fall along the curve. It must be planned by the number that is built each month, and so it rises when output rises.`,
  ],
  guide: ['Standard time: not from the first unit, but falling along the curve', 'Delivery dates: few at first, more later', 'Cash: wages are highest at the start', 'Material: no learning, but it follows output'],
});

const SECOND: Record<'people' | 'machine' | 'price', (x: Case) => Part> = {
  people: (x) => ({
    ask: '(b) The manager expects that people will not stay. Discuss in three points what this does to the curve, and how the firm can limit the harm. (3 marks)',
    title: '(b) People who do not stay',
    points: [
      `**What is lost.** Skill sits in people. In this trade, ${x.leave}. Each newcomer starts high up on the curve, so the hours of the firm fall more slowly than those of a steady team.`,
      '**What to plan with.** The rate of a steady team would promise too few hours. The firm should take a flatter curve, or plan old hands and newcomers apart, and compare with its records after the first few.',
      `**What helps.** Newcomers work beside an old hand and not in a team of their own. Drawings and photographs of ${x.hand} keep a part of the skill in the firm. A bonus for staying may cost less than learning everything anew.`,
    ],
    guide: ['Skill leaves with the people, newcomers start high up', 'Plan with a flatter curve, or with old and new people apart', 'Mixed teams, written steps, reasons to stay'],
  }),
  machine: (x) => ({
    ask: '(b) The owner thinks of buying a machine next year. Discuss in three points what this does to the curve and to the plans built on it. (3 marks)',
    title: '(b) A machine in place of hand work',
    points: [
      `**The old curve ends.** The offer is for ${x.machine}. The curve was found for ${x.hand}. A machine works at its own speed from the first day. Where it takes over, little is left that people could learn.`,
      '**Do not mix the records.** The hours will drop at once when the machine comes. This is a gain from the new method and not from practice. Records from before and after must not be put on one curve, or the rate would look far too good.',
      '**What follows for the decision.** The machine should be compared with the hours that trained people will need, and not with those of the first ones. A part of the saving would have come through learning anyway, without any machine.',
    ],
    guide: ['Machine sets the pace, the old curve ends', 'Records before and after kept apart', 'Compare with the hours of a trained team'],
  }),
  price: (x) => ({
    ask: '(b) The sales manager wants to sell below the cost of the first ones, so that hours fall quickly and rivals stay away. Discuss this in three points. (3 marks)',
    title: '(b) A low price to win the market',
    points: [
      `**The thought behind it.** A low price brings orders, and orders bring practice. The firm would move down the curve faster than ${x.rival}, and could then earn at a price that a beginner cannot meet.`,
      `**What must be true.** Enough ${x.many} have to be sold to bring back the loss on the first ones. The learning must last long enough, and the skill must stay in the firm. If hours stop falling early, each further sale at this price adds to the loss.`,
      '**A careful way.** Work out from the curve how many must be sold before the first losses are earned back. Set this beside the orders that can be expected, and name a point at which the firm stops. A large firm in its market should also ask a lawyer, as prices below cost that are meant to drive out rivals can break the law.',
    ],
    guide: ['More orders, faster learning, a lead over rivals', 'Needs enough sales, lasting learning and skill that stays', 'Count the units needed, set a point to stop, look at the law'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const kind = rng.pick(['people', 'machine', 'price'] as const);
  const [a, b] = [plans(x), SECOND[kind](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const extra = {
    people: `In this trade people come and go: ${x.leave}.`,
    machine: `A dealer has offered the firm ${x.machine}.`,
    price: `So far there is no rival. But ${x.rival} is thinking of making ${x.many} too.`,
  }[kind];
  return {
    prompt: {
      text: `${x.firm} ${x.story} The first ${x.one} has just been finished, and it took far longer than expected. Most of the time went into ${x.hand}. Orders for many more have come in, and they will be built by one team. Each ${x.one} also needs ${x.material}.\n\nThe accountant has drawn up four plans:\n- The time of the first ${x.one} becomes the standard time for all.\n- Customers are promised the same number of ${x.many} each month.\n- The cash plan shows the same wages for each ${x.one}.\n- The cost of material for each ${x.one} is planned to fall just as the hours do.\n\n${extra}\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)), ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`))],
    watch: [
      'Say in each point what goes wrong and what to do.',
      'Only work done by people is learned. Material and machine time are not.',
      'Take the facts of the case for each point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.hand, x.material].every((y) => text.includes(y)) && [x.leave, x.machine, x.rival].filter((y) => text.includes(y) && s.prompt.text.includes(y)).length === 1;
}

export const theoryUnit = unitsFor('N13')(5, 'Case: the first one took too long', 'Standard time, delivery dates, cash and material under learning, then people who leave, a machine, or a price below cost', { build, verify });

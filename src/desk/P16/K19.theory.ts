/** K19.d4: a case without figures. Four ways to show the board how unsure a plan is, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** 'a hotel on an island' */
  plan: string;
  /** Two figures nobody knows for sure. */
  a: string;
  b: string;
  /** How they hang together, a sentence. */
  bond: string;
  /** A small test before the plan. */
  trial: string;
  /** Who bears the risk. */
  owner: string;
  /** What the worst case would be. */
  worst: string;
}
const CASES: Case[] = [
  { firm: 'Neelkanth Stays', plan: 'a hotel on an island', a: 'the number of guests', b: 'the price of a room', bond: 'In a weak season both fall together.', trial: 'letting ten huts for one season', owner: 'a family whose whole money would be in the hotel', worst: 'a storm in the main season' },
  { firm: 'Arogya Pharma', plan: 'a syrup against cough', a: 'the length of the tests', b: 'the number of buyers', bond: 'If the tests take long, rivals come first and take buyers away.', trial: 'a small study in one hospital', owner: 'a large firm with forty other products', worst: 'a side effect that shows only after the launch' },
  { firm: 'Pankhi Airways', plan: 'flights to a hill town', a: 'the price of fuel', b: 'the number of passengers', bond: 'If fuel gets dear, tickets do too, and fewer people fly.', trial: 'three flights a week with a hired plane', owner: 'a young firm with a large loan', worst: 'fog that closes the airport for weeks' },
  { firm: 'Haldi Farms', plan: 'a plant that dries turmeric', a: 'the harvest', b: 'the price of turmeric', bond: 'After a large harvest the price falls.', trial: 'drying one harvest in a hired hall', owner: 'four hundred farmers who own the firm together', worst: 'two poor harvests in a row' },
  { firm: 'Tez Metro Works', plan: 'a tunnel for a city', a: 'the kind of rock', b: 'the time needed', bond: 'Hard rock also means a longer time.', trial: 'boring twenty test holes', owner: 'a building firm that lives from two large orders', worst: 'water breaking into the tunnel' },
  { firm: 'Kalakriti Studios', plan: 'a film with a new director', a: 'the number of cinemas that show it', b: 'the length of the run', bond: 'A film that few cinemas show is also taken off sooner.', trial: 'showing a rough cut to a test audience', owner: 'a studio that makes twelve films a year', worst: 'a rival film on the same day' },
  { firm: 'Bijli Motors', plan: 'an electric rickshaw', a: 'the price of batteries', b: 'the number of charging points', bond: 'Cheaper batteries bring more vehicles, and these bring more charging points.', trial: 'fifty rickshaws in one town', owner: 'three engineers with their savings', worst: 'a change of the rules for such vehicles' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
/** Owners with many plans, so that one failure can be borne. */
const SPREAD = /large firm|twelve films/;
const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

const ways = (x: Case): Part => ({
  ask: '(a) Describe four ways in which the board could be shown how unsure the result is. Use the case. (4 marks)',
  title: '(a) Four ways to show the doubt',
  points: [
    `**Sensitivity test.** One estimate is changed and the others stay. The board sees, for example, how far ${x.a} may move before the profit is gone. The figure with the least room needs the most care.`,
    `**Scenarios.** Several estimates are changed together, as they would be in real life. ${x.bond} A sensitivity test would miss this. The board gets a good, a middle and a bad case.`,
    `**Probabilities and expected value.** Each value of ${x.a} and of ${x.b} gets a chance. The joint cases show the average profit, and also how likely a loss is. If the two hang together, the second needs its own chances for each case of the first.`,
    `**Simulation.** A computer draws all uncertain figures thousands of times and works out the profit each time. The board sees the whole spread of results. The picture is only as good as the estimates that go in.`,
  ],
  guide: [`Sensitivity test: one estimate at a time, such as ${x.a}`, 'Scenarios: several estimates together, as they hang together in the case', 'Probabilities: expected value and chance of a loss from joint cases', 'Simulation: many draws show the whole spread, but estimates remain estimates'],
});

const SECOND: Record<'average' | 'attitude' | 'less', (x: Case) => Part> = {
  average: (x) => ({
    ask: '(b) Someone proposes to decide by the expected value alone. Give three objections. (3 marks)',
    title: '(b) Objections to the expected value',
    points: [
      `**The average never happens.** The plan is carried out once. It ends well or badly, never with the average. ${SPREAD.test(x.owner) ? 'Over many plans of this owner, good and bad results may balance. So this objection weighs less here, but the board should not expect the average from this plan.' : 'Good and bad results cannot balance as they would over many such plans.'}`,
      `**It hides the worst case.** Think of ${x.worst}. The average holds it with a small weight only. The question is whether ${x.owner} could bear it.`,
      `**The chances are judgements.** Nobody has counted them in many equal cases. The board should be told whether the choice changes if they are a little different.`,
    ],
    guide: ['A single plan does not end with the average', `The worst case, here ${x.worst}, must be bearable for the owner`, 'The probabilities are judgements and should be varied'],
  }),
  attitude: (x) => ({
    ask: '(b) Two board members see the same figures and vote differently. Explain this with the attitude to risk, and say which attitude fits the owner here. (3 marks)',
    title: '(b) Attitude to risk',
    points: [
      '**Averse or neutral.** A risk-averse person gives up some average profit for a smaller spread. A risk-neutral one looks at the average alone. Some even seek risk for the sake of a large prize. None of these is an error in the sums.',
      `**Which fits here?** The risk is borne by ${x.owner}. ${SPREAD.test(x.owner) ? 'One failure can be balanced by the other plans, so the average is a fair guide and little needs to be paid for safety.' : 'One failure could be the end, so a careful attitude fits, even if it costs some average profit.'}`,
      '**What follows for the board.** It should settle beforehand how much loss it is ready to bear, or which chance of a loss it accepts. Then members argue about facts and not about their nerves.',
    ],
    guide: ['Risk-averse, risk-neutral and risk-seeking explained', `Attitude that fits the owner, here ${x.owner}`, 'A limit for the risk, agreed beforehand'],
  }),
  less: (x) => ({
    ask: '(b) Suggest three ways in which the firm could make the risk smaller without giving the plan up. (3 marks)',
    title: '(b) Making the risk smaller',
    points: [
      `**Learn first.** A small test, such as ${x.trial}, costs little beside the whole plan. The board should fix beforehand which result would stop the plan.`,
      `**Share or pass on.** A partner takes a part of the loss and of the profit. An insurance or a fixed-price contract can cover a single danger, for example ${x.worst}, if somebody offers this at a fair price.`,
      '**Stay flexible.** The firm can build in stages, hire and not buy, or agree on a right to end contracts. Each of these costs something, but it cuts off the worst results.',
    ],
    guide: [`Learning from a small test, such as ${x.trial}`, 'Partner, insurance or fixed-price contract', 'Stages, hiring and rights to stop'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [ways(x), SECOND[rng.pick(['average', 'attitude', 'less'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: { text: `${x.firm} plans ${x.plan}. The paper for the board shows a single line: “Yearly profit as planned.” Nothing is said about how sure this is. Yet nobody knows ${x.a} or ${x.b}. ${x.bond} The risk is borne by ${x.owner}. ${cap(x.worst)} would be the worst that could happen.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'A sensitivity test changes one figure, a scenario several. Keep them apart.',
      'Use what the case says about figures that move together.',
      'Look at who bears the risk before you write about attitude or worst case.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && text.includes(x.a) && text.includes(x.bond);
}

export const theoryUnit = unitsFor('K19')(4, 'Case: a plan with one figure', 'Four ways to show a doubt, then the limits of an average, the attitude to risk, or ways to make a risk smaller', { build, verify });

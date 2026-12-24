/** C50.d4: theory. Four rules described and matched with people, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** What has to be decided: "how large to build its new store". */
  what: string;
  sure: string;
  risk: string;
  unsure: string;
}

const SCENES: Scene[] = [
  { firm: 'Pampa Cold Chain', what: 'how large to build its new store', sure: 'which of two quoted building firms is cheaper', risk: 'how many spare motors to keep, when the failures of ten years are on file', unsure: 'whether a fruit never grown in the district will find farmers' },
  { firm: 'Nilgiri Tea Rooms', what: 'which of four towns to enter first', sure: 'which of two shops with fixed rents costs less', risk: 'how many cakes to bake, when the sales of 300 days are known', unsure: 'whether guests will like a drink that nobody has sold before' },
  { firm: 'Vindhya Robotics', what: 'which of four machines to develop', sure: 'which supplier asks less for a part of fixed design', risk: 'how long a guarantee to give, when the failure rate is known', unsure: 'whether farms will accept machines that pick fruit' },
  { firm: 'Konark Puppet Theatre', what: 'which new show to bring on tour', sure: 'which of two printers makes the posters for less', risk: 'how many chairs to hire, when the visitors of 200 evenings were counted', unsure: 'how a town that has never seen puppets will receive them' },
  { firm: 'Satluj Cycles', what: 'which electric model to launch', sure: 'which of two loans with fixed interest is cheaper', risk: 'how many tyres to stock, when the weekly demand has been noted for years', unsure: 'what the state will demand of electric cycles in five years' },
  { firm: 'Chilika Ferries', what: 'which new route to open', sure: 'which of two fuel contracts at fixed prices to sign', risk: 'how many life jackets to replace a year, when their wear is on record', unsure: 'whether a planned bridge will ever be built' },
  { firm: 'Aravalli Stone Works', what: 'whether and how to sell abroad', sure: 'which of two saws costs less for an order of known size', risk: 'how much stone to allow for breakage, when past breakage is known', unsure: 'whether architects abroad will take to a stone they do not know' },
  { firm: 'Majuli Mask Makers', what: 'how to use its new workshop', sure: 'which of two carriers charges less for a given parcel', risk: 'how many masks to make for a fair with well-kept records', unsure: 'whether a film about the island will bring visitors' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const RULES: Part = {
  ask: '(a) Describe how the maximin, maximax, Laplace and Hurwicz rules choose from a table of profits, and say for each what kind of person it suits. (4 marks)',
  title: '(a) Four rules',
  points: [
    '**Maximin.** Note the lowest profit of each choice and take the choice where it is highest. It suits careful people, and firms that a loss would ruin.',
    '**Maximax.** Note the highest profit of each choice and take the highest of all. It suits bold people who can bear a loss, as losses are not looked at.',
    '**Laplace.** Take every event as equally likely and choose the highest plain average. It suits people who have no reason to expect one event more than another.',
    '**Hurwicz.** Weigh the best profit with a coefficient of optimism a, and the worst with 1 − a, and take the highest result. It suits people between hope and fear who can put a figure on their hope.',
  ],
  guide: ['Maximin: best of the worst profits, for careful people', 'Maximax: best of the best profits, for bold people', 'Laplace: highest plain average, for people who treat all events alike', 'Hurwicz: weighed best and worst profit, for people who can state their hope as a figure'],
};

const ENDS: Record<'states' | 'regret' | 'limits', (x: Scene) => Part> = {
  states: (x) => ({
    ask: '(b) Distinguish decisions under certainty, under risk and under uncertainty, with an example of each from this firm. (3 marks)',
    title: '(b) Certainty, risk and uncertainty',
    points: [
      `**Certainty.** Each choice has one outcome, and it is known. The best one is found by working out all of them. Example: ${x.sure}.`,
      `**Risk.** Several outcomes are possible, and their probabilities are known from records or reasoning. Expected values can be compared. Example: ${x.risk}.`,
      `**Uncertainty.** The outcomes can be listed, but nobody can state their probabilities. A rule must be chosen that fits the attitude of the firm. Example: ${x.unsure}.`,
    ],
    guide: ['Certainty: one known outcome, with an example', 'Risk: several outcomes with known probabilities, with an example', 'Uncertainty: probabilities not known, with an example'],
  }),
  regret: (x) => ({
    ask: '(b) What is meant by regret in a decision, how does the minimax regret rule use it, and what is a weakness of the rule? (3 marks)',
    title: '(b) Regret',
    points: [
      '**Meaning.** Regret, or opportunity loss, is the best profit possible in an event less the profit of the choice that was made. For the best choice of the event it is nil.',
      '**Rule.** For each choice the greatest regret over all events is noted. The choice with the smallest of these is taken, so the most that can be missed is kept low.',
      `**Weakness.** The regrets depend on which choices are on the list. If ${x.firm} drops one that it did not want anyway, the best profit of an event may change, and with it the ranking of the others.`,
    ],
    guide: ['Regret: best profit of the event less the profit received', 'Rule: smallest of the greatest regrets', 'Weakness: the result can change when another choice is added or dropped'],
  }),
  limits: (x) => ({
    ask: '(b) The rules lead to different choices here. Explain in three points why this is no mistake, and how the directors should go on. (3 marks)',
    title: '(b) When the rules disagree',
    points: [
      '**No mistake.** Each rule looks at other figures: the worst, the best, the average or a mixture. So they may well end at different choices, though every working is right.',
      `**Choice of the rule.** The directors should first ask how large a loss ${x.firm} could bear and what its owners expect. That tells them which rule fits, before they look at its result.`,
      '**Better knowledge.** They can strike out choices that are worse in every event, and try to get probabilities by a test market or a survey. Then expected values can be used in place of a rule for uncertainty.',
    ],
    guide: ['The rules use different figures of the same table', 'The rule must fit the reserves and the attitude of the owners, and is chosen first', 'Strike out dominated choices, or gather facts that give probabilities'],
  }),
};

const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const b = ENDS[rng.pick(['states', 'regret', 'limits'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: { text: `The directors of ${x.firm} have to decide ${x.what}. A table shows the profit of each choice for every event they can think of. Nobody can say how likely the events are.\n\n${RULES.ask}\n${b.ask}` },
    conventions: ['Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [list(RULES), list(b)],
    guide: [...RULES.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Give both things for each rule: **how** it chooses and **whom** it suits.',
      'Laplace looks at all profits of a choice, Hurwicz only at the best and the worst.',
      'Do not call one rule the right one. Say under which circumstances it fits.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.includes(` ${v.firm} `));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && s.prompt.text.includes(x.what);
}

export const theoryUnit = unitsFor('C50')(4, 'Theory: rules for the unknown', 'Four rules and whom they suit, then three points on a second question', { build, verify });

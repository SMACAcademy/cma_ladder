/** D07.d2: theory. Data mining, its four steps applied to one firm, a fitting technique with its idea, and the limits of a finding. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

interface Case { firm: string; problem: string; steps: [string, string, string, string]; technique: string; idea: string; how: string; limits: [string, string] }
const CASES: Case[] = [
  {
    firm: 'A bank', problem: 'has too many loans that are not repaid',
    steps: ['agree with the credit head to find out, before a loan is given, who may not repay', 'take loans of the last years whose outcome is known, clean them, and keep features such as income, job and past payments', 'let a program learn from these loans which features go with trouble', 'test it on loans that it has not seen, and let officers use it beside their own judgement'],
    technique: 'A decision tree', idea: 'It leads by a chain of questions to a class.', how: 'Questions on income, late payments and years in the job lead to “approve”, “look closer” or “refuse”. The reason can be told to the applicant.',
    limits: ['The old loans may carry old unfairness, for example against one district.', 'In a crisis, people pay otherwise than in the years from which the model learnt.'],
  },
  {
    firm: 'A supermarket', problem: 'wants customers to buy more goods on each visit',
    steps: ['agree with the shop heads to find goods that are bought together', 'fetch the bills of some months, take out errors, and keep the goods on each bill', 'search the bills for pairs of goods that occur together', 'pick rules that are new and useful, try them in one shop, and rearrange the shelves'],
    technique: 'Association rules', idea: 'They tell which things occur together.', how: 'Support, confidence and lift show which pairs are more than chance. Such goods can be placed side by side.',
    limits: ['A pair may turn up by chance if thousands of pairs are searched.', 'A rule tells that goods go together, but not why.'],
  },
  {
    firm: 'An estate agent', problem: 'values flats too high or too low',
    steps: ['agree that flats are to be valued within 5% of the price later paid', 'gather past sales with size, age, floor and distance to the station, and bring these to a like scale', 'for each flat, look for the past sales that are most like it', 'compare the values with prices really paid, and use the method for new flats'],
    technique: 'K-nearest neighbour', idea: 'It treats a new case like the known cases closest to it.', how: 'The five most similar flats are found by their distance, and their average price is the value.',
    limits: ['For an unusual flat, even the closest ones are far away.', 'Old prices mislead when the market has moved.'],
  },
  {
    firm: 'A card company', problem: 'loses money by the misuse of cards',
    steps: ['agree with the security head to stop misuse without troubling honest customers', 'collect payments that are known to be honest or false, and keep place, time, amount and kind of shop', 'train a program on these payments', 'measure how many false payments it finds and how many honest ones it stops, and let people check its alarms'],
    technique: 'A neural network', idea: 'It passes weighted inputs through layers of nodes, and learns the weights from known cases.', how: 'Place, time and amount go in, and a figure for suspicion comes out. After each mistake the weights are shifted.',
    limits: ['It is hard to tell a customer why a payment was stopped.', 'An alarm is a sign and not a proof.'],
  },
];
const WHAT = '**Data mining**, also called knowledge discovery in data, is the search for patterns in large sets of data. It can describe the data at hand, or predict new cases.';
const STEPS = ['Set the business objective', 'Prepare the data', 'Build the model and mine for patterns', 'Evaluate the results and use them'] as const;
const GOOD = 'A finding should be **valid** (it holds on other data too), **new**, **useful** (somebody can act on it) and **easy to understand**.';
const FIRST = 'The objective comes first because it decides which data are needed and which findings matter.';

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: { text: `${x.firm} ${x.problem}. It thinks of using data mining.\n\n(a) What is data mining? (1 mark)\n(b) Explain the four steps of data mining, and apply each of them to this case. Why does the objective come first? (2.5 marks)\n(c) Name a technique that suits the case, give its idea, and say how it would be used here. (1.5 marks)\n(d) When is a finding a good one? Name two limits of the method in this case. (2 marks)` },
    conventions: ['Make reasonable assumptions about the case. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Data mining**\n${WHAT}` },
      { text: `**(b) Four steps**\n${numbered(STEPS.map((s, i) => `${s}: ${x.steps[i as 0]}.`))}\n${FIRST}` },
      { text: `**(c) A technique that suits**\n**${x.technique}**. ${x.idea} ${x.how}` },
      { text: `**(d) A good finding, and the limits**\n${GOOD}\n${numbered(x.limits)}` },
    ],
    guide: [
      ...halves(['Part (a): a search for patterns in large sets of data', 'Part (a): to describe, or to predict new cases']),
      ...halves(STEPS.map((s) => `Part (b): ${s.charAt(0).toLowerCase()}${s.slice(1)}, applied to the case`)),
      step(0.5, 'Part (b): why the objective comes first'),
      ...halves(['Part (c): a technique that suits', 'Part (c): its idea', 'Part (c): its use in this case']),
      step(1, 'Part (d): valid, new, useful and easy to understand'),
      ...halves(['Part (d): the first limit', 'Part (d): the second limit']),
    ],
    watch: [
      'More than one technique can suit a case. Yours earns the marks if its idea is right and it answers the question of the firm.',
      'Do not mix up the steps of mining with those of cleaning. Cleaning is a part of the second step.',
      'Clustering needs no known results. Learning to sort new cases does.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} ${c.problem}`));
  return x !== undefined && answers(s, [WHAT, FIRST, GOOD, `**${x.technique}**. ${x.idea} ${x.how}`, ...x.limits, ...STEPS.map((t, i) => `${t}: ${x.steps[i as 0]}.`)]);
}

export const miningUnit = unitsFor('D07')(2, 'Theory: data mining for one firm', 'The idea, four steps applied to a case, a fitting technique, good findings, and limits', { build, verify });

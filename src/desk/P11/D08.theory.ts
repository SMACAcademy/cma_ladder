/** D08.d2: theory. The four kinds of analytics applied to one event, the strong and weak sides of two of them, and better models against better data. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, numbered } from './D01.kit';
import { unitsFor } from './kit';

type Four = [string, string, string, string];
interface Case { firm: string; event: string; four: Four }
const CASES: Case[] = [
  { firm: 'a chain of chemists', event: 'sales of cough syrup in the last quarter', four: ['Sales rose by 30%, most of all in the north.', 'The rise is split by shop and week, and set against the weather and a wave of colds.', 'From past winters and the weather, the demand of the next weeks is estimated.', 'For each shop, the order that costs least without running out is proposed.'] },
  { firm: 'a bus company', event: 'the delays of its buses', four: ['On average buses were 9 minutes late, against 6 last year.', 'Delays are split by route and hour, which points to road works on two routes.', 'The delays of the next month are estimated from the plan of road works.', 'Other routes and departure times are compared, and the best timetable is proposed.'] },
  { firm: 'a bank', event: 'late repayment of small loans', four: ['The share of late instalments went from 4% to 7%.', 'The rise is split by branch, amount and job, and it is checked which of them it goes with.', 'For each borrower, the chance of paying late is estimated.', 'It is proposed whom to call first, and which new limit brings the lowest loss.'] },
  { firm: 'a maker of fans', event: 'the number of faulty fans', four: ['Of each 1,000 fans, 18 were faulty, twice as many as in the year before.', 'Faults are split by line, shift and supplier, which points to a new kind of wire.', 'It is estimated how many fans will come back within the year of warranty.', 'Ways to act are compared by cost, and a change of supplier with an extra test is proposed.'] },
];
const KINDS = [['Descriptive', 'What has happened?'], ['Diagnostic', 'Why did it happen?'], ['Predictive', 'What may happen?'], ['Prescriptive', 'What should be done?']] as const;
const SIDES: { kind: string; good: [string, string]; bad: [string, string] }[] = [
  { kind: 'descriptive', good: ['It needs only simple calculations.', 'Many people can use and understand it.'], bad: ['It gives no reasons.', 'It makes no forecast.'] },
  { kind: 'predictive', good: ['It helps to plan ahead.', 'It can warn of risks, such as fraud or late payment.'], bad: ['It rests on probabilities and can be wrong.', 'It needs past data, often in large amounts.'] },
  { kind: 'prescriptive', good: ['It leads straight to an action.', 'It can compare far more options than a person could.'], bad: ['It is the most demanding kind, and needs much data and skill.', 'It cannot take into account what is not in the data, such as a sudden strike.'] },
];
const MODEL = '**Model-driven** work tries to improve results by a better method, with the data as they are. **Data-driven** work improves the data: fewer errors, missing groups added, clear rules on who looks after them.';
const BOTH = 'Both should go hand in hand. Yet no method makes up for bad data, so the data come first.';

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const y = rng.pick(SIDES);
  return {
    prompt: { text: `The managers of ${x.firm} study ${x.event}.\n\n(a) Name the four kinds of analytics, and the question that each of them answers. (2 marks)\n(b) Show for each kind what it could do in this case. (2 marks)\n(c) Give two advantages and two disadvantages of ${y.kind} analytics. (2 marks)\n(d) What is the difference between model-driven and data-driven work? Which should come first? (1 mark)` },
    conventions: ['Make up examples that fit the case. No calculation is needed.'],
    checkpoints: [],
    answer: [
      { text: '**(a) and (b) Four kinds, and what each can do**', tables: [{ caption: `Analytics for ${x.firm}`, head: ['Kind', 'Question', 'In this case'], rows: KINDS.map(([k, q], i) => [k, q, x.four[i as 0]]) }] },
      { text: `**(c) The two sides of ${y.kind} analytics**\nAdvantages:\n${numbered(y.good)}\nDisadvantages:\n${numbered(y.bad)}` },
      { text: `**(d) Better models or better data**\n${MODEL} ${BOTH}` },
    ],
    guide: [
      ...halves(KINDS.map(([k, q]) => `Part (a): ${k.toLowerCase()}, “${q}”`)),
      ...halves(KINDS.map(([k]) => `Part (b): a fitting example of ${k.toLowerCase()} analytics`)),
      ...halves(['Part (c): the first advantage', 'Part (c): the second advantage', 'Part (c): the first disadvantage', 'Part (c): the second disadvantage']),
      ...halves(['Part (d): the method against the data', 'Part (d): why the data come first']),
    ],
    watch: [
      'An example has to answer the question of its kind. A figure for next month is predictive, not prescriptive.',
      'Diagnostic work ends with a reason, or with a likely one. A link alone is not yet a cause.',
      'Your examples may differ. They earn the marks if they fit the case and the kind.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.includes(`of ${c.firm} study ${c.event}.`));
  const y = SIDES.find((k) => s.prompt.text.includes(`disadvantages of ${k.kind} analytics`));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  return x !== undefined && y !== undefined && rows.length === 4 && rows.every((r, i) => r[0] === KINDS[i]?.[0] && r[2] === x.four[i as 0]) && answers(s, [...y.good, ...y.bad, MODEL, BOTH]);
}

export const kindsUnit = unitsFor('D08')(2, 'Theory: four kinds of analytics on one case', 'The four questions, an example of each, two sides of one kind, and models against data', { build, verify });

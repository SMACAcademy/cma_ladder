/** N09.d5: theory. A trainee's simulation with four mistakes in it, and three things that even a sound one does not tell. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { guidePart, listPart, sevenPoints, type Part } from './N09.kit';

interface Scene {
  firm: string;
  story: string;
  /** Four mistakes: one number for two events, other numbers for each plan, few runs, no test. */
  wrong: [one: string, other: string, few: string, untested: string];
  /** What goes wrong through the first mistake here. */
  harm: string;
  /** Three points for the report: only the average, old chances, only two plans. */
  gaps: [average: string, old: string, plans: string];
  third: string;
}
const SCENES: Scene[] = [
  {
    firm: 'Shantiban Resorts',
    story: 'Shantiban Resorts wants to know whether to run its laundry with one machine or two. A trainee has simulated the laundry. For each day, one random number decided both the bed sheets and the hours of power failure. For the plan with two machines, a fresh list of random numbers was used. Each plan was played through for 12 days. The model shows that about 5 sheets are late on a day with one machine, but the laundry book shows 30. The trainee did not mention this. The report says that two machines are cheaper by ₹ 800 a day on average. The chances come from the year before the new wing was opened. Sending part of the washing out was not looked at.',
    wrong: ['one random number decided both the bed sheets and the hours of power failure', 'for the plan with two machines, a fresh list of random numbers was used', 'each plan was played through for 12 days', 'the laundry book shows 30'],
    harm: 'Days with many sheets would always have the same kind of power supply, although one has nothing to do with the other.',
    gaps: ['two machines are cheaper by ₹ 800 a day on average', 'the chances come from the year before the new wing was opened', 'sending part of the washing out was not looked at'],
    third: 'one machine plus an outside laundry on busy days',
  },
  {
    firm: 'Gatiman Couriers',
    story: 'Gatiman Couriers wants to know whether to use six or eight vans. A trainee has simulated the mornings. For each morning, one random number decided both the parcels and the time lost in traffic. For the plan with eight vans, new random numbers were drawn. Each plan was played through for 15 mornings. The model shows that 3 parcels in 100 come late with six vans, but the complaints desk counts 14. The trainee left this out. The report says that eight vans save ₹ 1,200 a day on average. The chances come from the time before the ring road was closed. Hired bikes for the old town were not looked at.',
    wrong: ['one random number decided both the parcels and the time lost in traffic', 'for the plan with eight vans, new random numbers were drawn', 'each plan was played through for 15 mornings', 'the complaints desk counts 14'],
    harm: 'Mornings with many parcels would always meet the same traffic, although nothing in the records says so.',
    gaps: ['eight vans save ₹ 1,200 a day on average', 'the chances come from the time before the ring road was closed', 'hired bikes for the old town were not looked at'],
    third: 'six vans and some hired bikes',
  },
  {
    firm: 'Amrutdhara Blood Bank',
    story: 'Amrutdhara Blood Bank wants to know whether to hold donor camps every week or every second week. A trainee has simulated the stock. For each week, one random number decided both the donors and the units that hospitals ask for. For the plan with a camp every second week, another page of random numbers was used. Each plan was played through for 10 weeks. The model shows a shortage in 1 week of 50, but the register shows 6 in the last year. The trainee thought that the register was unlucky. The report says that camps every second week cost ₹ 9,000 less a month on average. The chances come from the years before two new hospitals opened. Exchange with the blood bank of the next town was not looked at.',
    wrong: ['one random number decided both the donors and the units that hospitals ask for', 'for the plan with a camp every second week, another page of random numbers was used', 'each plan was played through for 10 weeks', 'the register shows 6 in the last year'],
    harm: 'Weeks with a high demand would always have many donors as well, so that shortages hardly show.',
    gaps: ['camps every second week cost ₹ 9,000 less a month on average', 'the chances come from the years before two new hospitals opened', 'exchange with the blood bank of the next town was not looked at'],
    third: 'fewer camps together with an exchange of units',
  },
  {
    firm: 'Rangoli Paints',
    story: 'Rangoli Paints wants to know whether to buy a second mixer. A trainee has simulated the plant. For each day, one random number decided both the orders and the time for cleaning. For the plan with the second mixer, the computer drew its own new numbers. Each plan was played through for 20 days. The model shows an average delay of 1 day with one mixer, but the dispatch records show 4 days. The trainee noted this in a footnote only. The report says that the second mixer earns ₹ 2,500 a day on average. The chances come from the years before the online shop was opened. A night shift on the old mixer was not looked at.',
    wrong: ['one random number decided both the orders and the time for cleaning', 'for the plan with the second mixer, the computer drew its own new numbers', 'each plan was played through for 20 days', 'the dispatch records show 4 days'],
    harm: 'Days with many orders would always have the same cleaning time, although the two are not linked.',
    gaps: ['the second mixer earns ₹ 2,500 a day on average', 'the chances come from the years before the online shop was opened', 'a night shift on the old mixer was not looked at'],
    third: 'one mixer with a night shift',
  },
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const mistakes = (x: Scene): Part => ({
  ask: '(a) Find four mistakes in the way the simulation was made. Say for each what harm it does and how to put it right. (4 marks)',
  title: '(a) Four mistakes',
  points: [
    `**One number for two events.** ${cap(x.wrong[0])}. ${x.harm} Each event needs its own random numbers. Only if one event really causes the other may they be tied together, and then by a rule from the records.`,
    `**Different numbers for each plan.** ${cap(x.wrong[1])}. One plan may simply have met easier days, so luck and plan cannot be told apart. Both plans must be run on the same numbers.`,
    `**Far too few runs.** ${cap(x.wrong[2])}. The average of so few cases depends on luck. Some hundred or thousand are needed. The error falls only with the square root of their number, so four times the runs halve it.`,
    `**No validation.** ${cap(x.wrong[3])}, far more than the model gives. A model that cannot repeat the present state will not foretell a new one. The rules and chances must be mended until the present plan comes out about right.`,
  ],
  guide: ['One number used for two events, with harm and cure', 'Other random numbers for the second plan, with harm and cure', 'Too few runs, with harm and cure', 'Gap between model and records ignored, with harm and cure'],
});
const silent = (x: Scene): Part => ({
  ask: '(b) Suppose the mistakes are put right. Name three points on which the manager should still ask questions before the report is used. (3 marks)',
  title: '(b) Three questions that remain',
  points: [
    `**How often does it go badly?** The report says that ${x.gaps[0]}. The average hides the bad cases. The manager should ask for the spread of the results and the share of days or weeks in which the plan fails.`,
    `**Do the chances still hold?** ${cap(x.gaps[1])}. More runs do not help against old data. The records of the latest months must be used, and the model run again with somewhat higher and lower chances.`,
    `**Is there a better plan?** ${cap(x.gaps[2])}. A simulation compares only what is put into it and finds no best plan by itself. A third plan should be tested, such as ${x.third}.`,
  ],
  guide: ['The average hides the spread and the bad cases', 'Old chances, which more runs cannot mend', 'Only the plans that were put in are compared, with a further plan'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [mistakes(x), silent(x)];
  return {
    prompt: { text: `${x.story}\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences. No calculation is needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Name the fact of the case each time. General rules alone earn half at the most.',
      'Part (a) is about how the simulation was made, part (b) about how it is used.',
      'Do not ask for more runs in part (b). They mend neither old chances nor a missing plan.',
    ],
  };
}
const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  if (!x || !sevenPoints(s)) return false;
  const [answer, story] = [s.answer.map((p) => p.text).join('\n').toLowerCase(), x.story.toLowerCase()];
  return [...x.wrong, ...x.gaps].every((t) => answer.includes(t.toLowerCase()) && story.includes(t.toLowerCase()));
};
export const theoryUnit = unitsFor('N09')(5, 'Theory: what is wrong with this simulation?', 'Four mistakes in a trainee’s work, and three questions that remain, each with a fact of the case', { build, verify });

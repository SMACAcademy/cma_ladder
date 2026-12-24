/** K22.d4: a case without figures. A budget built from activities for one firm, then responsibility, customers, or goals that move. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  story: string;
  /** What will change next year, and the activity that it moves. */
  change: string;
  activity: string;
  driver: string;
  fromPlan: string;
  waste: string;
  people: string;
  /** Two offices in conflict. */
  clash: string;
  causer: string;
  doer: string;
  customer: string;
  mend: string;
  time: string;
  quality: string;
}
const CASES: Case[] = [
  { firm: 'Shravan Pharma Trade', story: 'supplies medicines to chemists.', change: 'Next year it will deliver to small chemists every day and not twice a week', activity: 'packing and sending orders', driver: 'the number of orders', fromPlan: 'the number of chemists and of delivery days', waste: 'typing orders that chemists have already typed themselves', people: 'packers', clash: 'The packers are blamed for overtime, although the sales office promised delivery on the same day', causer: 'the sales office', doer: 'the packing team', customer: 'a chain of chemists that orders five times a day', mend: 'one joint order in the evening', time: 'hours from order to delivery', quality: 'orders sent without an error' },
  { firm: 'Ujjwal Lamps', story: 'makes lamps for shops and for builders.', change: 'Next year it will offer 60 designs and not 25', activity: 'setting up the presses', driver: 'the number of lots', fromPlan: 'the sales plan of each design and its lot size', waste: 'a second test of parts that the supplier has already tested', people: 'setters', clash: 'The setters are blamed for high cost, although the sales office accepts orders for ten lamps', causer: 'the sales office', doer: 'the set-up team', customer: 'a builder who wants each floor in another shade', mend: 'a charge for lots below 100 lamps', time: 'days from order to finished lot', quality: 'first pieces that are right after a set-up' },
  { firm: 'Gokul Dairy Foods', story: 'makes yoghurt, butter and sweets.', change: 'Next year it will buy milk from 400 farms and not from four large dairies', activity: 'testing milk on arrival', driver: 'the number of deliveries', fromPlan: 'the litres needed and the size of a farm’s delivery', waste: 'writing each result into two books', people: 'testers', clash: 'The testers are blamed for spending too much, although the purchase office chose the small farms for their price', causer: 'the purchase office', doer: 'the test team', customer: 'a hotel group that sends back opened boxes', mend: 'smaller boxes that fit its need', time: 'minutes from the tanker to the tank', quality: 'bad deliveries that were found in time' },
  { firm: 'Pushkar Furniture', story: 'builds office furniture.', change: 'Next year it will also fit the furniture in the rooms of the customer', activity: 'fitting visits', driver: 'the number of visits', fromPlan: 'the number of orders and of rooms in each', waste: 'second visits because a part was missing', people: 'fitters', clash: 'The fitters are blamed for long hours, although the store sends boxes with missing screws', causer: 'the store', doer: 'the fitting team', customer: 'a bank that changes its plans on the day of the visit', mend: 'a fee for changes after an agreed day', time: 'days from delivery to finished room', quality: 'rooms finished at the first visit' },
  { firm: 'Navodaya Labs', story: 'tests water and soil for farms and towns.', change: 'Next year it will take samples by post from single farmers', activity: 'opening and labelling samples', driver: 'the number of samples', fromPlan: 'the number of farmers and of samples from each', waste: 'phone calls about samples that arrived without a name', people: 'helpers', clash: 'The helpers are blamed for slow work, although the new web page lets farmers send samples without a form', causer: 'the web team', doer: 'the sample desk', customer: 'a town that asks for each result by phone, post and mail', mend: 'one report on a web page', time: 'days from sample to report', quality: 'reports that need no correction' },
  { firm: 'Sanchar Repairs', story: 'repairs lifts and pumps in tall houses.', change: 'Next year it will promise to come within four hours, day and night', activity: 'repair visits', driver: 'the number of calls', fromPlan: 'the number of contracts and of calls from each', waste: 'trips back to the store for a part that was not in the van', people: 'mechanics', clash: 'The mechanics are blamed for the cost of night work, although the sales office sold the promise without an extra price', causer: 'the sales office', doer: 'the repair team', customer: 'a housing society that calls for each burnt-out lamp', mend: 'a number of free calls, and a price for each further one', time: 'hours from the call to the running lift', quality: 'repairs that hold for a month' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const big = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

const budget = (x: Case): Part => ({
  ask: '(a) The budget has so far been last year’s cost plus 7%. Explain to the board how a budget built from activities would work here, and what it does better. (4 marks)',
  title: '(a) A budget built from activities',
  points: [
    `**Name the drivers.** The change of plan adds most to one activity: ${x.activity}. This work follows ${x.driver}, not sales in rupees. Each other activity gets a driver of its own.`,
    `**Estimate their number.** It is worked out from next year’s plan: here from ${x.fromPlan}. Last year’s cost cannot show it, since the work was different.`,
    `**Estimate the cost of each and the people.** Time for each job × number gives the hours. Hours are turned into ${x.people} as whole posts. The budget names the spare hours, or it plans overtime if only a few hours are missing.`,
    `**What it does better.** An addition of 7% carries old waste along, such as ${x.waste}. Here needless work gets no money. Each team knows for how much work its money is meant, and the aim of the firm reaches the daily work.`,
  ],
  guide: [`Drivers named, above all ${x.driver}`, `Number estimated from ${x.fromPlan}`, `Hours, whole posts of ${x.people}, and spare hours`, 'Better than an addition of 7%: waste is taken out, and money is tied to work'],
});

const SECOND: Record<'answer' | 'rank' | 'goals', (x: Case) => Part> = {
  answer: (x) => ({
    ask: '(b) Use the quarrel in the case to show how responsibility should be divided. Give three points. (3 marks)',
    title: '(b) Who answers for what',
    points: [
      `**The number of jobs.** ${big(x.causer)} causes more of this work, so it should see the additional jobs in its own report, at the budgeted rate, beside what its choice brought in.`,
      `**The cost of each job.** ${big(x.doer)} decides how the work is done. It answers for the difference between the budgeted and the actual cost of a job, for the number that it really did.`,
      '**Measures and rewards.** A bonus should follow only what a team can influence. Teams that share a process should also share one goal for it, so that nobody gains by moving cost to another.',
    ],
    guide: [`Number of jobs: ${x.causer}`, `Cost of each job: ${x.doer}`, 'Measures and rewards that fit, with a shared goal for the process'],
  }),
  rank: (x) => ({
    ask: '(b) The firm wants to rank its customers by profit after the cost to serve them. State three things that the board should keep in mind before it acts on the ranking. Use the customer named in the case. (3 marks)',
    title: '(b) Before acting on the ranking',
    points: [
      `**A loss in the ranking is not a saving.** The cost charged to ${x.customer} holds pay that goes on. Only whole posts and cost for each job end with a customer, and the contribution is lost.`,
      `**Mend before you part.** What costs money here is a habit that can be changed. The firm could agree on ${x.mend}. Often the customer does not know what the habit costs.`,
      '**Some value is not in the figures.** A new customer has still to pay back the cost of winning it, and another brings a good name or new ideas. The reason for keeping such a customer should be written down.',
    ],
    guide: ['Which cost would end, and which would go on', `Better terms first, here ${x.mend}`, 'Value outside the figures: new customers, good name, ideas'],
  }),
  goals: (x) => ({
    ask: '(b) The firm wants its teams to improve all the time. Propose measures and goals for the activity in the case, and state how they should be used. Give three points. (3 marks)',
    title: '(b) Measures and goals',
    points: [
      `**Cost, time and quality together.** Beside the cost of each job, the team follows ${x.time} and ${x.quality}. One measure alone could be met at the expense of the others.`,
      '**Goals that move, set with the team.** A small step in each quarter is built into the budget. The team helps to set it, as goals that nobody can reach make people hide problems.',
      '**Trend before single months.** The figures are shown to the team often and as a line over time. A single bad month is a reason to ask, and not to punish.',
    ],
    guide: [`Measures of cost, time and quality, such as ${x.quality}`, 'Goals that move step by step, set with the team', 'Trends are followed, and used to learn'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [budget(x), SECOND[rng.pick(['answer', 'rank', 'goals'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} ${x.story} ${x.change}. This means much more work in one activity: ${x.activity}. A study has also found some needless work, such as ${x.waste}.\n\n${x.clash}. The accounts office adds that much time goes to ${x.customer}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Follow the way of the budget: plan, drivers, hours, people, money.',
      'Name the driver of this case. “Activity” alone says nothing.',
      'Take the facts of the case for each point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.driver, x.fromPlan, x.people, x.waste].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K22')(4, 'Case: last year’s cost plus seven per cent', 'A budget built from activities for one firm, then who answers for a cost, the ranking of customers, or goals for a team', { build, verify });

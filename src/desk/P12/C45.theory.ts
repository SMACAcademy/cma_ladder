/** C45.d5: theory. Which way of budgeting suits each of three cases, and one longer question on one or two ways. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { text: string; way: string; why: string; guide: string }
const CASES: readonly Case[] = [
  { text: 'A firm examined every activity from the ground up last year. Next year it expects about 3% more orders and no other change.', way: 'Incremental budgeting', why: 'The base has just been tested, so an adjustment for 3% more orders is enough. A second full review would cost much time and find little.', guide: 'incremental, as the base has just been tested' },
  { text: 'A charity has lost a third of its income and has to decide which of its twelve services it can keep.', way: 'Zero-based budgeting', why: 'Each service has to show its cost and its use. The services are then ranked, and the money goes to the first ones on the list.', guide: 'zero-based, as services have to be ranked for scarce money' },
  { text: 'A dealer in electronic parts finds that prices and demand have changed so much by July that nobody looks at the yearly budget any more.', way: 'A rolling budget', why: 'The plan is renewed every month or quarter, and a new period is added at the end. Targets stay realistic, and the firm always sees a year ahead.', guide: 'rolling, as the yearly plan is soon out of date' },
  { text: 'A mail-order house has overheads of 45% of its costs. They depend on the number of parcels, returns and calls, but are budgeted as a percentage of sales.', way: 'An activity-based budget', why: 'Parcels, returns and calls drive the cost. A plan by activities shows what each of them costs, and which work could be saved.', guide: 'activity-based, as parcels, returns and calls drive the cost' },
  { text: 'A state wants fewer deaths on the road. Its police, its schools and its road office all spend money on this, each from a budget of its own.', way: 'A programme budget', why: 'The costs of one aim are brought together across departments and over several years, so that different ways to the aim can be compared.', guide: 'programme budget, as several departments serve one aim' },
  { text: 'A town pays ₹ 40 lakh a year for mending its roads, listed as wages, stores and fuel. The council wants the budget to say how many kilometres are to be mended for the money, so that this can be checked.', way: 'A performance budget', why: 'It joins the money for an activity with the work to be done, here kilometres mended. At the end of the year the work and its cost are compared with the target.', guide: 'performance budget, as money is to be joined with work that can be counted' },
  { text: 'A ministry can prove that it spent every rupee for new health centres, but not that people are healthier.', way: 'An outcome budget', why: 'It joins the money given with the centres opened and with the change in people’s health. The last of these is what the money was for.', guide: 'outcome budget, as the effect on people is not shown' },
];

interface Long { ask: string; title: string; points: readonly [string, string, string, string]; guide: readonly [string, string, string, string] }
const LONGS: readonly Long[] = [
  {
    ask: '(b) Describe the steps of zero-based budgeting, and state one gain and one drawback. (4 marks)',
    title: '(b) Zero-based budgeting',
    points: [
      '**Describe.** Each activity is written up as a decision package: its purpose, its cost, what it brings, other ways to do it, and what would happen without it.',
      '**Rank and give.** The packages are valued and put in order of their worth. Money is given from the top of the list until it is used up.',
      '**Gain.** Old activities do not go on by habit. Money moves to where it does most good, and managers have to know their own work.',
      '**Drawback.** It takes much time and paper, and the ranking rests partly on opinion. Many bodies therefore review only a part of their activities each year.',
    ],
    guide: ['Decision packages with purpose, cost, gains and other ways', 'Ranking, and money given from the top of the list', 'One gain, such as an end to spending by habit', 'One drawback, such as time, paper or opinion in the ranking'],
  },
  {
    ask: '(b) Explain how a rolling budget works, and state two gains and one drawback. (4 marks)',
    title: '(b) Rolling budget',
    points: [
      '**Method.** When a month or quarter has passed, it drops out, and a new one is added at the far end. The periods in between are revised. The next quarter is planned by months and the later ones in less detail.',
      '**Gain: realistic targets.** Results are compared with a recent plan and not with one that was made long ago.',
      '**Gain: constant planning.** Managers look ahead all the time, and there is always a plan for the same length of time.',
      '**Drawback.** It takes more work, and targets that keep moving may unsettle managers.',
    ],
    guide: ['One period drops out, one is added, and the rest are revised', 'A gain, such as realistic targets', 'A second gain, such as constant planning or the same view ahead', 'One drawback, such as more work or moving targets'],
  },
  {
    ask: '(b) What does a master budget contain, how is it built up, and what are two uses of it before the year begins? (4 marks)',
    title: '(b) Master budget',
    points: [
      '**Contents.** It is made up of a budgeted income statement and a budgeted balance sheet, and sums up all the functional budgets.',
      '**Building up.** The budget of the key factor comes first, often sales. Production, purchases, labour, overheads, capital spending and cash follow. The committee fits them together, and the board approves the whole.',
      '**Use: a test of the plan.** It shows whether the profit is high enough, and whether cash, stocks and debts stay within limits, while the plan can still be changed.',
      '**Use: agreement of the parts.** If the balance sheet does not balance, or does not agree with the cash budget, there is a slip in one of the budgets.',
    ],
    guide: ['Budgeted income statement and balance sheet', 'Order from the key factor to cash, with approval at the end', 'A use, such as a test of profit and cash before the year begins', 'A second use, such as finding budgets that do not agree, or one plan known to all'],
  },
  {
    ask: '(b) How is a performance budget prepared and used, and how does an outcome budget go beyond it? (4 marks)',
    title: '(b) Performance budget and outcome budget',
    points: [
      '**Centres and targets.** The work is divided into activities, each with a person in charge. For each one a target is set in units of work, such as children to be taught or kilometres to be mended.',
      '**Money.** The cost of reaching these targets is estimated, so that the budget shows work and money side by side.',
      '**Review.** Results are compared with both during the year and at its end, and the programme is changed where that is needed.',
      '**Outcome budget.** It does not stop at the work done. It asks what has changed for people, for example whether more children can read, and joins outlay, output and outcome.',
    ],
    guide: ['Activities with a person in charge and targets in units of work', 'Cost of reaching the targets, with work and money side by side', 'Comparison of results with the targets, and a review', 'Outcome budget: the effect on people, beyond the work done'],
  },
];

function build(rng: Rng): DeskSheet {
  const cases = rng.shuffle([...CASES]).slice(0, 3);
  const long = rng.pick(LONGS.filter((l) => !cases.some((c) => l.title.toLowerCase().includes(c.way.toLowerCase().replace(/^an? /, '')))));
  return {
    prompt: {
      text: `(a) Name the way of budgeting that suits each of these cases best, and give the reason. (3 marks)\n${cases.map((c, i) => `${i + 1}. ${c.text}`).join('\n')}\n\n${long.ask}`,
    },
    conventions: ['Choose in (a) from: incremental, zero-based, activity-based, rolling, performance, programme and outcome budgets.', 'Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The three cases**', ...cases.map((c, i) => `${i + 1}. **${c.way}.** ${c.why}`)].join('\n') },
      { text: [`**${long.title}**`, ...long.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...cases.map((c, i) => step(1, `Part (a), case ${i + 1}: ${c.guide}`)),
      ...long.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
    ],
    watch: [
      'In (a), the name alone earns half the mark. The reason must use a fact of the case.',
      'Keep to the marks: four points for four marks.',
      'If a drawback is asked for, do not leave it out. No way of budgeting is best everywhere.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = s.answer.map((a) => a.text ?? '').join('\n');
  const cases = CASES.filter((c) => s.prompt.text.includes(c.text));
  const long = LONGS.find((l) => s.prompt.text.includes(l.ask));
  return s.checkpoints.length === 0 && cases.length === 3 && long !== undefined && cases.every((c) => all.includes(`**${c.way}.** ${c.why}`)) && long.points.every((p) => all.includes(p));
}

export const theoryUnit = unitsFor('C45')(5, 'Choosing a way of budgeting', 'Three cases with reasons, and one way of budgeting in full', { build, verify });

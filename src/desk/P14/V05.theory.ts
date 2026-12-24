/** V05.d4: a case without figures. Why a ranking fails for one firm, and how a 0-1 programme helps; then reasons for limits, dual prices or limits of the method. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; list: string; either: string; needs: string; pair: string; limit: string }
const CASES: Case[] = [
  { firm: 'Nandi Dairy', list: 'nine projects', either: 'the cheese hall and the ghee hall want the same plot', needs: 'the cold vans are of use only with the new chilling centre', pair: 'two chilling centres built together would share one access road', limit: 'The founder’s family does not want to borrow more' },
  { firm: 'Shanti Hospitals', list: 'eight projects', either: 'the heart unit and the eye unit want the same floor', needs: 'the training school makes sense only with the new teaching ward', pair: 'the scanner and the laboratory ordered together would get one service contract at a lower price', limit: 'The trustees have fixed the sum for each of the next two years' },
  { firm: 'Ujjwal Power', list: 'ten projects', either: 'two makes of turbine are on offer for one dam', needs: 'the battery store works only beside the solar park', pair: 'two wind farms side by side would share one line to the grid', limit: 'The banks have refused to go beyond their present loans' },
  { firm: 'Kohinoor Stores', list: 'eleven projects', either: 'two sites lie in the same street, and only one shop would live there', needs: 'the home delivery service needs the new central store', pair: 'three shops in one city would share a van and a manager', limit: 'The board wants to open no more than its managers can look after' },
  { firm: 'Sangam Shipyard', list: 'seven projects', either: 'the dry dock can be made longer or deeper, but not both', needs: 'the paint hall is reached only over the new slipway', pair: 'the crane and the slipway need the same piling machine, which would come once', limit: 'The parent company has set a ceiling for each year, although its banks would lend more' },
  { firm: 'Prerna Schools', list: 'eight projects', either: 'the sports hall and the science block want the same ground', needs: 'the swimming classes need the new pool', pair: 'the hostel and the kitchen built together would save one set of drains', limit: 'The trust may not raise its fees, and lenders ask for security that it does not have' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const first = (x: Case): Part => ({
  ask: '(a) Explain why this order can miss the best choice here, and how the wishes and ties of this case enter a 0-1 programme. (4 marks)',
  title: '(a) From the list to the programme',
  points: [
    '**Whole projects and two budgets.** The order by profitability index is right if one budget is short and projects can be split. Here each project is done or not done, and there are two years with a limit. A project that looks good by its first outlay may need too much in the second year.',
    `**Only one of two.** In this firm ${x.either}. With x = 1 for “done” and 0 for “not done”, the line is x₁ + x₂ ≤ 1. The list knows nothing of this.`,
    `**Only together with another.** Here ${x.needs}. If y stands for the first and x for the second, the line is y ≤ x.`,
    `**Cheaper together.** Here ${x.pair}. The package is written down as a proposal of its own, with the lower outlay and the higher net present value. A line sees to it that no project is taken twice, alone and in the package. The aim of the programme is the highest total net present value, with one line for the budget of each year.`,
  ],
  guide: ['the conditions of the index: one budget, projects that can be split', 'a line of the form x₁ + x₂ ≤ 1, with the case', 'a line of the form y ≤ x, with the case', 'the package as a proposal of its own; aim and budget lines named'],
});

const SECOND: Record<'reasons' | 'prices' | 'limits', (x: Case) => Part> = {
  reasons: (x) => {
    const hard = /banks have refused|lenders ask/.test(x.limit);
    return {
      ask: '(b) Is this hard or soft capital rationing? Give your reason, and say what the board should do about the limit. (3 marks)',
      title: '(b) The kind of limit',
      points: [
        `**${hard ? 'Hard' : 'Soft'} rationing.** ${x.limit}. ${hard ? 'The limit comes from outside, as the market does not supply more money.' : 'The limit is a decision from inside the group. The market has not refused anything.'}`,
        '**Its price.** The programme can be solved with the limit and without it. The difference in net present value is what the limit costs. Those who set it should see this figure.',
        hard
          ? '**Ways round it.** The firm can bring in a partner for one project, lease instead of buying, sell assets that it does not need, or put off projects that lose little by waiting.'
          : '**Is it worth it?** There can be good reasons for such a limit, such as control, few managers or fear of debt. If the price is higher than these reasons are worth, the limit should be raised.',
      ],
      guide: [`${hard ? 'hard' : 'soft'} rationing, with the reason from the case`, 'the price of the limit as a difference of two totals', hard ? 'ways round the limit, such as a partner or a lease' : 'the reasons for the limit weighed against its price'],
    };
  },
  prices: () => ({
    ask: '(b) A consultant gives the board “dual prices” from a linear programme for the same projects. What do they mean, how can they be used, and what must the board be careful about? (3 marks)',
    title: '(b) Dual prices',
    points: [
      '**Meaning.** The dual price of a budget is the net present value that one more rupee of this budget would add. It is nil for a budget that is not used up.',
      '**Use.** It gives the highest price for a small loan, shows in which year more money helps most, and tests a new project: this must add more than its outlays would earn at the dual prices.',
      '**Care.** The prices hold for small changes only. And they come from a programme in which projects can be split. Here projects are whole, so the total moves in steps. For a real offer of money, the 0-1 programme has to be solved again.',
    ],
    guide: ['net present value of one more rupee, nil for a budget that is not used up', 'use for loans, for the choice of the year or for new projects', 'valid for small changes and divisible projects only'],
  }),
  limits: (x) => ({
    ask: '(b) The programme gives one best set. State three reasons why the board should not simply sign it. (3 marks)',
    title: '(b) Limits of the programme',
    points: [
      '**The estimates are not sure.** The second-best set may be only a little behind, and a small error can change the order. The board should see the best few sets, and not one alone.',
      '**Risk is not in the aim.** Two sets with the same net present value may differ widely in what can go wrong. One large project is not the same as four small ones.',
      `**Limits can move.** ${x.limit}. A small rise of one budget, or a later start of one project, may open a much better set. The programme should be solved for such cases too.`,
    ],
    guide: ['estimates are uncertain, so the next-best sets should be shown', 'risk is missing in the aim', 'the limits themselves should be varied, with a link to the case'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [first(x), SECOND[rng.pick(['reasons', 'prices', 'limits'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `${x.firm} has ${x.list} with a net present value above nil, but not enough money for all of them this year and next year. ${x.limit}. The accountant has put the projects in the order of their profitability index and wants to go down the list until the money is gone.\n\nThe managers remind the accountant of some facts: ${x.either}; ${x.needs}; and ${x.pair}. Each project is carried out as a whole or not at all.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Name the condition of a rule before you say that it fails.',
      'Write the lines of the programme down. Words such as “they are linked” earn little.',
      'Use the projects of the case as examples in both parts.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.either, x.needs, x.pair].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('V05')(4, 'Case: a list that ran out of money', 'Why a ranking fails and how ties become lines; then the kind of limit, dual prices, or the limits of the method', { build, verify });

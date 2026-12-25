/** V06.d4: a case without figures. Why the private result is not enough here; then the two approaches, the stages of one of them, or the social rate. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; plan: string; transfer: string; labour: string; exchange: string; harm: string; traded: string; home: string; late: string }
const CASES: Case[] = [
  { firm: 'Surya Tea Estates', plan: 'a tea factory in a hill district', transfer: 'pays income tax and gets a subsidy for its boiler', labour: 'most of its workers would come from small farms that have too many hands', exchange: 'the tea would be sold abroad for dollars', harm: 'smoke from the dryers would drift over a school', traded: 'tea', home: 'lorry transport', late: 'new tea bushes bear leaves only after some years, and then for decades' },
  { firm: 'Meghna Fisheries', plan: 'a harbour for deep-sea boats', transfer: 'pays customs duty on engines and gets a grant from the State', labour: 'its deck hands are without work for half of the year', exchange: 'the frozen fish would be shipped to Japan', harm: 'oil from the boats would harm the oyster beds of others', traded: 'frozen fish', home: 'building work for the pier', late: 'the pier would serve boats for sixty years' },
  { firm: 'Hemant Cashew Works', plan: 'a shelling plant in a dry district', transfer: 'pays taxes on its profit and gets a yearly grant from the State', labour: 'the people who would shell the nuts now find work only at harvest time', exchange: 'the kernels would replace kernels bought from abroad', harm: 'the oil of the shells would seep into the wells of two villages', traded: 'cashew kernels', home: 'electric power', late: 'the plant comes with new cashew orchards that take years to bear' },
  { firm: 'Alaknanda Hydro', plan: 'a small dam with a power house', transfer: 'pays a water tax and gets a loan from the State at a low rate', labour: 'the building site would hire people who now have no steady work', exchange: 'the turbines come from abroad and are paid in euros', harm: 'the lake would cover the fields of forty families', traded: 'turbines', home: 'building work for the dam', late: 'the dam would give power for eighty years' },
  { firm: 'Rubber Valley Mills', plan: 'a glove factory with its own rubber trees', transfer: 'pays customs duty on its machines and gets a subsidy for each new job', labour: 'its unskilled workers would come from farms where they are hardly missed', exchange: 'the gloves would be sold to hospitals abroad', harm: 'waste water with acid would flow into a stream used for washing', traded: 'gloves', home: 'repair services', late: 'the rubber trees give nothing for seven years and then a yield for twenty-five' },
  { firm: 'Himalaya Herbs', plan: 'a plant for herbal oils', transfer: 'pays income tax and gets a grant for its boiler from the State', labour: 'the pickers now live from odd jobs', exchange: 'the oils would earn euros', harm: 'heavy picking would lay slopes bare, and mud would block the canals below', traded: 'herbal oils', home: 'road transport', late: 'the hedges planted against the mud would hold the slopes for a century' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const first = (x: Case): Part => ({
  ask: '(a) Why is this figure not enough to tell whether the project is good for the country? Use four facts of the case, and say how each enters a social statement. (4 marks)',
  title: '(a) From the private to the social result',
  points: [
    `**Transfers.** The firm ${x.transfer}. These sums move between the firm and the State. Nothing is used up by them, so they are left out of the social statement.`,
    `**Labour.** In this case ${x.labour}. The country gives up less than the wage that is paid. The work enters at a **shadow wage**: the output lost elsewhere and the cost of the move.`,
    `**Foreign exchange.** Here ${x.exchange}. If foreign exchange is scarce, the market rate does not show its full worth. These flows enter at border prices, with a premium or by way of conversion factors.`,
    `**External effect.** In addition, ${x.harm}. The firm does not pay for this, so it is missing in its figures. The social statement gives it a line, valued by what it costs to avoid, to repair or to bear.`,
  ],
  guide: ['transfers of the case named and left out', 'shadow wage, with the reason from the case', 'worth of foreign exchange, tied to the case', 'external effect of the case, with a way to value it'],
});

const SECOND: Record<'compare' | 'stages' | 'rate', (x: Case) => Part> = {
  compare: (x) => ({
    ask: '(b) The planners can choose between the UNIDO and the Little-Mirrlees approach. State three differences, and show one of them with goods of this case. (3 marks)',
    title: '(b) The two approaches',
    points: [
      '**Yardstick.** UNIDO measures in present consumption, in the currency of the country at home prices. Little-Mirrlees measures in uncommitted income of the State, in free foreign exchange at border prices.',
      `**Foreign exchange.** For UNIDO, the border value of ${x.traded} is multiplied by a shadow exchange rate to bring it up to home prices. Little-Mirrlees keeps it at the border price. There, ${x.home} is split into parts and brought down with conversion factors.`,
      '**Savings and income.** UNIDO deals with them in stages of their own, after the result at shadow prices. Little-Mirrlees builds them into the shadow wage and the yardstick. The reader of a UNIDO report can see better what each judgement does. With the same assumptions, both lead to the same choice.',
    ],
    guide: ['consumption at home prices against free income of the State at border prices', 'shadow exchange rate against conversion factors, with goods of the case', 'stages of their own against one combined step'],
  }),
  stages: () => ({
    ask: '(b) The planners use the UNIDO approach. Describe what they do **after** the result at shadow prices, stage by stage. (3 marks)',
    title: '(b) The later stages of the UNIDO approach',
    points: [
      '**Savings and investment.** The planners ask how much of the gains of each group is saved. If the country saves too little, a rupee saved is worth more than a rupee consumed. Only this premium is added.',
      '**Distribution of income.** The gains and losses of each group get a weight. A rupee for poor pickers or farm hands may count more than a rupee for the owners. What goes beyond a weight of 1 is added, and what falls short of it is taken off.',
      '**Merit and demerit goods.** Some goods are worth more to society than buyers pay, such as vaccines, and some less, such as cigarettes. The product of this case is neither, so this stage changes nothing here.',
    ],
    guide: ['premium on savings, with the reason for it', 'weights for income, above and below 1', 'merit and demerit goods, applied to the case'],
  }),
  rate: (x) => ({
    ask: '(b) The firm discounts at 15%. The planners want a lower **social rate of discount**. How can such a rate be set, and why does it matter so much in this case? (3 marks)',
    title: '(b) The social rate of discount',
    points: [
      '**Time preference.** One way adds two parts: the impatience of society, and the growth of consumption per head multiplied by an elasticity. If later people will be richer, one more rupee means less to them.',
      '**Other uses of the money.** The other way asks what the same money would bring to society in other projects. A project should earn at least as much. In both cases the rate is in real terms if the flows are at constant prices.',
      `**This case.** Here ${x.late}. At 15%, benefits after thirty years count for less than two paise in the rupee. At a low rate they weigh far more. The report should show the result for both rates and the rate at which it turns.`,
    ],
    guide: ['impatience and growth × elasticity', 'worth of the money in other public projects', 'late benefits of the case, and a test with more than one rate'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [first(x), SECOND[rng.pick(['compare', 'stages', 'rate'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan} and shows the State a net present value a little above nil, at market prices and after tax. “So the project is good for the country,” says its director.\n\nThe file holds these facts: the firm ${x.transfer}; ${x.labour}; ${x.exchange}; ${x.harm}; and ${x.late}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Say for each fact whether the social figure is higher or lower than the private one, or whether the line falls out.',
      'New jobs are no benefit on top of the output. They enter through the shadow wage.',
      'Do not list the names of the methods only. Say what is done to the figures.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.transfer, x.labour, x.exchange, x.harm].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('V06')(4, 'Case: good for the firm, good for the country?', 'Four facts that a private result misses; then the two approaches, the later stages, or the social rate', { build, verify });

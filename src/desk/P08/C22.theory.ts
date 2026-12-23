/** C22.d4: theory. How marginal costing differs from absorption costing, or what it is used for, and why profits differ. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  makes: string;
  variable: string;
  fixed: string;
  season: string;
}

const SCENES: Scene[] = [
  { firm: 'Kesari Foods', makes: 'mango pickle', variable: 'fruit, oil and jars', fixed: 'the rent of the plant', season: 'the wedding season' },
  { firm: 'Tapti Industries', makes: 'room heaters', variable: 'steel, coils and piece wages', fixed: 'the salaries of the supervisors', season: 'the winter' },
  { firm: 'Malwa Garments', makes: 'raincoats', variable: 'cloth, zips and piece wages', fixed: 'the rent of the cutting hall', season: 'the monsoon' },
  { firm: 'Arunodaya Crackers', makes: 'biscuits in gift tins', variable: 'flour, sugar and tins', fixed: 'the depreciation of the ovens', season: 'the festival months' },
  { firm: 'Narmada Coolers', makes: 'air coolers', variable: 'fans, pumps and plastic parts', fixed: 'the insurance and rent of the works', season: 'the summer' },
  { firm: 'Sahyadri Stationers', makes: 'school notebooks', variable: 'paper, ink and binding', fixed: 'the depreciation of the printing press', season: 'the start of the school year' },
  { firm: 'Vaigai Umbrellas', makes: 'umbrellas', variable: 'cloth, ribs and handles', fixed: 'the salary of the works manager', season: 'the rains' },
  { firm: 'Ganga Woollens', makes: 'shawls', variable: 'wool, dye and piece wages', fixed: 'the rent of the weaving shed', season: 'the cold months' },
];

const differs = (x: Scene) => ({
  ask: '(a) State four ways in which marginal costing differs from absorption costing. (4 marks)',
  title: '(a) How marginal costing differs from absorption costing',
  points: [
    `**Fixed production overhead.** Marginal costing charges a cost such as ${x.fixed} to the period. Absorption costing charges it to units through a rate.`,
    `**Value of stock.** Marginal costing values unsold ${x.makes} at variable production cost, that is, ${x.variable}. Absorption costing adds a share of fixed production overhead.`,
    '**Grouping of costs.** Marginal costing groups costs by behaviour, fixed or variable, and shows contribution. Absorption costing groups them by function, such as production and selling, and shows gross profit.',
    '**Under- and over-absorption.** It arises only under absorption costing, when output or spending is not as planned. Marginal costing uses no absorption rate, so there is nothing to adjust.',
  ],
  guide: [
    'Contrasts fixed production overhead as a cost of the period with its charge to units',
    'Contrasts stock at variable production cost with stock at full production cost',
    'Contrasts grouping by behaviour and contribution with grouping by function and gross profit',
    'Says that under- or over-absorption arises only under absorption costing',
  ],
});

const uses = (x: Scene) => ({
  ask: `(a) State two uses and two limits of marginal costing for a firm like ${x.firm}. (4 marks)`,
  title: '(a) Uses and limits of marginal costing',
  points: [
    `**Use: a special order.** With capacity to spare, ${x.firm} can see that any price above variable cost (${x.variable}, and any extra selling cost) adds to profit.`,
    '**Use: a scarce resource.** When material, labour or machine time is short, contribution per unit of the scarce resource shows which product to make first.',
    `**Limit: prices that do not last.** If every price is set just above marginal cost, nobody may be paying for ${x.fixed}. In the long run all costs must be recovered.`,
    '**Limit: splitting costs.** Many costs are partly fixed, or move in steps. The split into fixed and variable is an estimate, and every figure built on it is an estimate too.',
  ],
  guide: [
    'Use: judging a special order or price against variable cost when capacity is free',
    'Use: ranking products by contribution per unit of a scarce resource',
    'Limit: prices based on marginal cost alone may leave fixed cost unmet in the long run',
    'Limit: costs cannot always be split exactly into fixed and variable parts',
  ],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = rng.pick([differs, uses])(x);
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes}. Its variable production cost is made up of ${x.variable}, and its fixed production overhead includes ${x.fixed}. It builds up stock before ${x.season} and sells most of it then. The manager finds that marginal costing and absorption costing give different profits for the same quarter.\n\n${a.ask}\n(b) Explain which system shows the higher profit in the quarter when stock is built up, which shows the higher profit in the quarter when it is sold, and what happens to the total over both quarters. (3 marks)`,
    },
    conventions: ['Prices, variable cost per unit and the fixed overhead rate do not change between the quarters.', 'Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: [`**${a.title}**`, ...a.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      {
        text: [
          '**(b) Which profit is higher, and when**',
          `1. **When stock is built up.** Absorption costing shows more profit. Part of the quarter’s fixed overhead, such as ${x.fixed}, is held in the unsold ${x.makes} and carried forward. Marginal costing charges all of it at once.`,
          `2. **When the stock is sold in ${x.season}.** Marginal costing shows more profit. Absorption costing charges the overhead of this quarter and also the overhead that came in with the opening stock.`,
          '3. **Over both quarters.** If stock ends where it began, the two totals are the same. The systems differ only about the quarter in which fixed production overhead is charged.',
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
      step(1, 'Part (b): absorption costing is higher when stock rises, because fixed overhead is carried forward in stock'),
      step(1, 'Part (b): marginal costing is higher when stock falls, because absorption costing also charges overhead brought in with stock'),
      step(1, 'Part (b): the totals agree once stock is back where it started, so only the timing differs'),
    ],
    watch: [
      'Name the **fixed overhead in stock** as the cause. “Different methods give different results” earns nothing.',
      'Do not blame under-absorption for the gap: both systems charge that to the quarter.',
      'Give separate points, one for each mark, and tie them to this business.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.fixed, x.variable, x.makes].every((w) => s.prompt.text.includes(w) && text.includes(w));
}

export const theoryUnit = unitsFor('C22')(4, 'Theory: marginal and absorption costing compared', 'Seven separate points in two parts, with reasons', { build, verify });

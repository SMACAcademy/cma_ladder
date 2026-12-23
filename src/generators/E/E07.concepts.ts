/**
 * E07 cost concepts: explicit, implicit and economic costs with normal profit (c1), real, private and social cost
 * with opportunity cost (c2), and fixed and variable
 * costs with the short and long run (c3). The key confusions are stopping at the accounting figure
 * and adding up every rejected alternative.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import {
  NORMAL_RETURN,
  RUPEES,
  answerText,
  categoryTemplate,
  count,
  err,
  firm,
  mcqMeta,
  numericMcq,
  person,
  pickTemplate,
  readNumber,
  shows,
  termTemplate,
  textMcq,
  tfStatementTemplate,
  withRetries,
  type Category,
  type McqBody,
  type Sided,
  type Statement,
  type Term,
} from './E07.shared';

const rs = (n: number) => `₹ ${count(n)}`;

// ---------------------------------------------------------------- c1 easy: explicit or implicit

export const EXPLICIT = 'Explicit cost';
export const IMPLICIT = 'Implicit cost';

export const EXPLICIT_ITEMS: Sided[] = [
  { text: 'Wages paid to the workers on the shop floor', side: EXPLICIT, why: 'Cash goes to people outside the firm, so it is an explicit cost.', mistake: 'Took a cash payment for an implicit cost.' },
  { text: 'Rent paid every month to the landlord of a hired godown', side: EXPLICIT, why: 'The rent is paid to an outsider and recorded in the accounts, so it is an explicit cost.', mistake: 'Took rent paid to an outsider for an implicit cost.', trap: true },
  { text: 'Interest paid each quarter to a bank on a business loan', side: EXPLICIT, why: 'Interest on borrowed money is a cash payment to a lender, so it is an explicit cost.', mistake: 'Took interest paid to a bank for the interest forgone on the owner’s own money.', trap: true },
  { text: 'The bill from a supplier for raw materials bought this month', side: EXPLICIT, why: 'A payment to a supplier is an explicit cost.', mistake: 'Took a supplier’s bill for an implicit cost.' },
  { text: 'Charges paid for fuel and power', side: EXPLICIT, why: 'A payment to a supplier of fuel and power is an explicit cost.', mistake: 'Took a cash payment for an implicit cost.' },
  { text: 'The salary the owner could earn in another firm', side: IMPLICIT, why: 'Nothing is paid out, but the owner gives up that salary, so it is an implicit cost.', mistake: 'Thought a cost needs a cash payment.', trap: true },
  { text: 'The interest the owner’s capital could earn in a bank', side: IMPLICIT, why: 'The owner’s money earns nothing separately in the business, so the interest forgone is an implicit cost.', mistake: 'Took interest forgone for interest paid.', trap: true },
  { text: 'The rent the owner’s building could fetch if let out', side: IMPLICIT, why: 'The firm pays no rent for it, but the rent given up is an implicit cost.', mistake: 'Thought the use of an owned building costs nothing.' },
  { text: 'The hire that the owner’s van could fetch from others', side: IMPLICIT, why: 'Nobody is paid for the van, but the hire given up is an implicit cost.', mistake: 'Thought the use of an owned van costs nothing.' },
];

export const explicitOrImplicitTemplate = pickTemplate({
  name: 'explicit-or-implicit',
  conceptId: 'c1',
  difficulty: 'easy',
  version: 2,
  asks: { [EXPLICIT]: 'Which of these is an explicit cost?', [IMPLICIT]: 'Which of these is an implicit cost?' },
  leads: [
    (rng) => `${person(rng)} is listing the costs of a small business.`,
    (rng) => `${firm(rng)} is owned and run by one person.`,
    () => 'A proprietor sorts the costs of the business into two lists.',
  ],
  items: EXPLICIT_ITEMS,
  hints: ['Explicit costs are payments to outsiders. Implicit costs are what the owner’s own resources could have earned elsewhere.'],
});

// ---------------------------------------------------------------- c2 easy: terms

export const COST_TERMS: Term[] = [
  { term: 'Real cost', definition: 'The effort of all kinds of labour, with the waiting and sacrifice of those who save, that goes into making a good.', confused: 'Explicit cost' },
  { term: 'Explicit cost', definition: 'Money actually paid to others for resources bought or hired, such as wages, materials and rent, and entered in the accounts.', confused: 'Implicit cost' },
  { term: 'Implicit cost', definition: 'The estimated earnings of resources that belong to the owner and are used in the business without any payment.', confused: 'Explicit cost' },
  { term: 'Opportunity cost', definition: 'The value of the next best alternative that is given up when one course of action is chosen.', confused: 'Real cost' },
  { term: 'Private cost', definition: 'The cost of production that falls on the firm itself, leaving out any harm or benefit to others.', confused: 'Social cost' },
  { term: 'Social cost', definition: 'The cost that society as a whole bears for an activity: the firm’s own cost with the harm done to others added.', confused: 'Private cost' },
];

export const costTermTemplate = termTemplate({
  name: 'cost-term',
  conceptId: 'c2',
  difficulty: 'easy',
  version: 2,
  terms: COST_TERMS,
  noun: 'cost concept',
  hint: 'Ask what is being measured: effort, money paid, the owner’s own resources, or an alternative given up. Then ask who bears it.',
});

// ---------------------------------------------------------------- c2 medium: which cost is in the scene?

export const COST_SCENES: Category[] = [
  {
    name: 'Real cost',
    meaning: 'the toil, waiting and sacrifice behind a good, not a sum of money.',
    confused: 'Explicit cost',
    scenes: [
      'A writer on village crafts measures a carpet not in rupees but by the months of toil the weavers put into it.',
      'A student describes the cost of a dam as the hard labour of its builders and the waiting of the families whose savings paid for it.',
    ],
  },
  {
    name: 'Explicit cost',
    meaning: 'money actually paid to outsiders for resources, and entered in the accounts.',
    confused: 'Implicit cost',
    alsoFits: ['Private cost'],
    scenes: [
      'A printing press pays ₹ 60,000 for paper and ₹ 12,000 as interest to a bank, and enters both in its books.',
      'A tea stall pays its two helpers ₹ 18,000 in wages for the month.',
      'A garment unit hires a shed from its neighbour and pays ₹ 35,000 a month as rent.',
    ],
  },
  {
    name: 'Implicit cost',
    meaning: 'the estimated earnings of the owner’s own resources, for which nobody is paid.',
    confused: 'Explicit cost',
    alsoFits: ['Private cost', 'Opportunity cost'],
    scenes: [
      'A baker runs the shop in a building the family owns. No rent is paid, but the usual rent of such a building is counted.',
      'A potter puts personal savings into the kiln. Nobody is paid interest, but the usual interest on that sum is counted.',
      'A tailor works full time in the family’s own unit without a salary, and the usual pay for that work is counted.',
    ],
  },
  {
    name: 'Opportunity cost',
    meaning: 'the value of the next best alternative that was given up.',
    confused: 'Real cost',
    alsoFits: ['Implicit cost'],
    scenes: [
      'A farmer grows turmeric on a plot that could otherwise have earned ₹ 90,000 under sugarcane, the best other crop.',
      'A consultant spends a day on a free workshop and turns down the best paying assignment on offer for that day.',
      'A country moves steel and labour into making tanks, and counts the tractors it could have made with them.',
    ],
  },
  {
    name: 'Private cost',
    meaning: 'the cost that falls on the firm itself.',
    confused: 'Social cost',
    alsoFits: ['Explicit cost', 'Implicit cost'],
    scenes: [
      'A dye works adds up everything it bears itself to make a batch of dye. The harm its waste does to the river is left out.',
      'A brick kiln works out what each brick costs the kiln, and says the smoke over the village is not its concern.',
    ],
  },
  {
    name: 'Social cost',
    meaning: 'the firm’s private cost with the harm done to others added.',
    confused: 'Private cost',
    scenes: [
      'A tannery’s own costs are ₹ 40 lakh a year, and its waste does ₹ 15 lakh of damage to farms downstream. An inspector puts the cost of its output at ₹ 55 lakh.',
      'A cement plant’s spending is added to the harm its dust does to nearby villages, to measure what its output really costs the community.',
    ],
  },
];

export const costSceneTemplate = categoryTemplate({
  name: 'cost-concept-in-a-scene',
  conceptId: 'c2',
  difficulty: 'medium',
  version: 2,
  categories: COST_SCENES,
  ask: 'Which cost concept does this show best?',
  hint: 'Ask whether the case is about effort, a payment, the owner’s own resources, something given up, or harm to others.',
});

// ---------------------------------------------------------------- c3 easy: fixed or variable

export const FIXED = 'Fixed cost';
export const VARIABLE = 'Variable cost';

export const FIXED_VARIABLE_ITEMS: Sided[] = [
  { text: 'Rent of the factory building under a yearly contract', side: FIXED, why: 'The contract rent is the same whatever the output, so it is a fixed cost.', mistake: 'Thought the factory’s rent changes with output.' },
  { text: 'Insurance premium on the plant', side: FIXED, why: 'The premium does not change with output in the short run.', mistake: 'Took a charge for the plant for a charge on output.' },
  { text: 'Salary of the works manager', side: FIXED, why: 'The manager is paid the same at any level of output in the short run.', mistake: 'Took every wage or salary to be variable.', trap: true },
  { text: 'Wages of the watchman', side: FIXED, why: 'The watchman is paid the same whatever the output, so this is a fixed cost even though it is a wage.', mistake: 'Took every wage or salary to be variable.', trap: true },
  { text: 'Interest on a loan taken in earlier years', side: FIXED, why: 'The interest has to be paid at any output, so it is a fixed cost.', mistake: 'Thought interest moves with output.' },
  { text: 'Wages of casual labourers hired by the day', side: VARIABLE, why: 'More output needs more casual labour, so this cost rises with output.', mistake: 'Thought all labour costs are fixed.', trap: true },
  { text: 'Cost of the raw materials used', side: VARIABLE, why: 'Material used rises with output, so this is a variable cost.', mistake: 'Took raw material for a fixed cost.' },
  { text: 'Fuel used in the furnaces', side: VARIABLE, why: 'Fuel used rises with output, so this is a variable cost.', mistake: 'Took fuel for a fixed cost.' },
  { text: 'Freight on the goods dispatched', side: VARIABLE, why: 'More goods sent means more freight, so this is a variable cost.', mistake: 'Took freight for a fixed cost.' },
];

export const fixedOrVariableTemplate = pickTemplate({
  name: 'fixed-or-variable',
  conceptId: 'c3',
  difficulty: 'easy',
  asks: { [FIXED]: 'Which of these is a fixed cost in the short run?', [VARIABLE]: 'Which of these is a variable cost in the short run?' },
  leads: [(rng) => `${firm(rng)} is sorting its monthly costs.`, (rng) => `${person(rng)} is reading the cost statement of a factory.`, () => 'A factory’s monthly costs include the four items below.'],
  items: FIXED_VARIABLE_ITEMS,
  hints: ['Ask what happens to the cost if output doubles next month. A fixed cost stays where it is; a variable cost goes up.'],
});

// ---------------------------------------------------------------- c3 medium: true or false

export const SHORT_LONG_TF: Statement[] = [
  { text: 'In the long run, every cost of the firm is a variable cost.', truth: true, reason: 'All factors can be changed in the long run, so no cost stays fixed.', mistake: 'Thought some factors stay fixed even in the long run.', why: 'The long run is defined as the period in which all factors can be varied.' },
  { text: 'A cost function gives the relation between cost and its determinants, and it is obtained from the production function and the market supply of inputs.', truth: true, reason: 'Output needs inputs, as the production function shows, and input prices turn those inputs into money.', mistake: 'Thought a cost function has no link to production.', why: 'Costs are the money value of the inputs that the production function calls for.' },
  { text: 'A fixed cost has to be borne even if the firm stops production for a short time but stays in business.', truth: true, reason: 'A fixed cost can be avoided only when operations are closed down completely.', mistake: 'Thought stopping work for a while ends fixed costs.', why: 'Contracts for rent, insurance and salaries continue while the firm stays in business.' },
  { text: 'Fixed costs stay the same only within a capacity level; they change with the size of the plant.', truth: true, reason: 'A fixed cost does not vary with output within a capacity, but a larger plant brings larger fixed costs.', mistake: 'Thought a fixed cost can never change.', why: 'Fixed costs are a function of capacity, not of output.' },
  { text: 'The short run is any period of less than one year.', truth: false, reason: 'The short run is defined by at least one fixed factor, not by a length of time on the calendar.', mistake: 'Thought the short run is a set number of months.', why: 'What separates the short run from the long run is whether all factors can be varied.' },
  { text: 'In the short run, a firm can change the size of its plant to suit any output.', truth: false, reason: 'Plant is a fixed factor in the short run, so output changes only through the variable factors.', mistake: 'Mixed up the short run with the long run.', why: 'A plant takes time to build or install, so it can be changed only in the long run.' },
  { text: 'A firm that shuts down for a short period keeps paying its variable costs.', truth: false, reason: 'With no output the firm uses no variable factors, so it has no variable cost; fixed costs continue.', mistake: 'Swapped fixed and variable costs in a shutdown.', why: 'Variable costs are zero at zero output.' },
  { text: 'A cost function shows how inputs turn into physical output.', truth: false, reason: 'That is the production function; a cost function relates cost to output and its other determinants.', mistake: 'Mixed up the cost function with the production function.', why: 'The production function is in physical terms; the cost function is in money terms.' },
];

export const tfShortLongTemplate = tfStatementTemplate({
  name: 'tf-short-and-long-run',
  conceptId: 'c3',
  difficulty: 'medium',
  leads: [(rng) => `${person(rng)} writes this in revision notes on cost.`, () => 'Read this statement about costs.'],
  statements: SHORT_LONG_TF,
  hints: ['Ask which factors can change in the period being talked about, and whether the statement is about money cost or physical output.'],
});

// ---------------------------------------------------------------- c1 medium: economic profit

/** The statement behind both profit templates: revenue, four paid items, and the owner's resources. */
function businessFacts(rng: Parameters<Template['generate']>[0]) {
  const wages = rng.step(240000, 900000, 20000);
  const materials = rng.step(300000, 1200000, 20000);
  const rent = rng.step(60000, 300000, 10000);
  const salary = rng.step(240000, 720000, 20000);
  const capital = rng.step(1000000, 4000000, 200000);
  const rate = rng.pick([6, 7, 8, 9, 10]);
  return { wages, materials, rent, salary, capital, rate, interest: (capital * rate) / 100, explicit: wages + materials + rent };
}

const factsTable = (f: ReturnType<typeof businessFacts>, revenue: number) =>
  table(
    ['Item', 'For the year'],
    [
      ['Sales revenue', rs(revenue)],
      ['Wages paid', rs(f.wages)],
      ['Materials bought and used', rs(f.materials)],
      ['Rent paid', rs(f.rent)],
      ['Salary the owner could earn elsewhere', rs(f.salary)],
      ['Owner’s capital in the business', rs(f.capital)],
    ],
  );

/** Reads the facts back from a printed table: revenue, paid costs, salary and capital. */
function readFacts(q: McqQuestion) {
  const col = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]));
  const [revenue = NaN, w = NaN, m = NaN, r = NaN, salary = NaN, capital = NaN] = col;
  const rate = Number(/(\d+)% a year/.exec(q.prompt.text)?.[1]);
  return { revenue, paid: w + m + r, salary, capital, rate };
}

export const economicProfitTemplate: Template<McqQuestion> = {
  ...mcqMeta('economic-profit', 'c1', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const f = businessFacts(rng);
    const implicit = f.salary + f.interest;
    const profit = rng.step(100000, 900000, 20000);
    const revenue = f.explicit + implicit + profit;
    const name = firm(rng);
    return numericMcq(rng, {
      prompt: rich(`${name} is run by its owner, whose capital could earn ${f.rate}% a year in its next best use. What is the economic profit for the year?`, [factsTable(f, revenue)]),
      conventions: [NORMAL_RETURN],
      hints: ['Economic cost = explicit cost + implicit cost.', 'The implicit costs here are the salary given up and the interest forgone on the capital.'],
      working: [
        { title: 'Explicit cost', text: `${rs(f.wages)} + ${rs(f.materials)} + ${rs(f.rent)} = ${rs(f.explicit)}` },
        { title: 'Implicit cost', text: `${rs(f.salary)} + ${f.rate}% of ${rs(f.capital)} = ${rs(f.salary)} + ${rs(f.interest)} = ${rs(implicit)}` },
        { title: 'Economic profit', text: `${rs(revenue)} − ${rs(f.explicit)} − ${rs(implicit)} = ${rs(profit)}` },
      ],
      explanation: `Revenue less explicit and implicit costs leaves an economic profit of ${rs(profit)}, over and above normal profit.`,
      answer: profit,
      errors: [
        err(revenue - f.explicit, 'Stopped at the accounting profit.', 'Accounting profit deducts only the explicit costs; economic profit deducts the implicit costs as well.', true),
        err(revenue - f.explicit - f.salary, 'Left out the interest forgone on the owner’s capital.', 'The capital could earn interest elsewhere, so that interest is an implicit cost.'),
        err(revenue - f.explicit - f.interest, 'Left out the salary the owner gave up.', 'The owner’s own work has a next best use, so the salary given up is an implicit cost.'),
        err(revenue - f.explicit - f.salary - (revenue * f.rate) / 100, 'Charged the interest rate on sales revenue instead of on the capital.', 'The interest forgone is what the owner’s capital would earn, so the rate applies to the capital.'),
        err(profit - implicit, 'Deducted normal profit on top of the implicit costs.', 'Normal profit is the salary and interest given up; deducting it again counts the implicit costs twice.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const { revenue, paid, salary, capital, rate } = readFacts(q);
    return shows(q, revenue - (paid + salary + capital * (rate / 100)));
  },
};

// ---------------------------------------------------------------- c1 complex: what kind of profit?

const ZERO = 'Zero economic profit: the owner earns just normal profit';
const positive = (n: number) => `Positive economic profit of ${rs(n)}`;
const loss = (n: number) => `An economic loss of ${rs(n)}`;

export const profitVerdictTemplate: Template<McqQuestion> = {
  ...mcqMeta('profit-verdict', 'c1', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const f = businessFacts(rng);
    const implicit = f.salary + f.interest;
    const way = rng.pick(['zero', 'gain', 'loss'] as const);
    const gap = rng.step(60000, 400000, 20000);
    const econ = way === 'zero' ? 0 : way === 'gain' ? gap : -gap;
    const revenue = f.explicit + implicit + econ;
    const accounting = revenue - f.explicit;
    if (accounting <= 0) return null;
    const correct = way === 'zero' ? ZERO : way === 'gain' ? positive(gap) : loss(gap);
    const errors =
      way === 'zero'
        ? [
            err(positive(accounting), 'Called the accounting profit an economic profit.', 'After the implicit costs nothing is left over: the accounting profit only just pays for the owner’s own resources.', true),
            err(positive(accounting + implicit), 'Added the implicit costs instead of deducting them.', 'Implicit costs are costs, so they reduce profit.'),
            err(loss(implicit), 'Deducted the implicit costs twice.', 'Each implicit cost is deducted once from the accounting profit.'),
          ]
        : way === 'gain'
          ? [
              err(positive(accounting), 'Called the accounting profit an economic profit.', 'Economic profit is what remains after the implicit costs too.', true),
              err(ZERO, 'Thought any surplus over the bills is just normal profit.', `The revenue exceeds all costs, implicit ones included, by ${rs(gap)}.`),
              err(loss(gap), 'Subtracted revenue from costs.', 'Revenue is more than explicit and implicit costs together, so this is a gain.'),
            ]
          : [
              err(positive(accounting), 'Called the accounting profit an economic profit.', 'The accounting profit does not cover the implicit costs, so there is an economic loss.', true),
              err(ZERO, 'Thought covering the paid bills is enough for normal profit.', 'Normal profit needs the implicit costs to be covered as well.'),
              err(positive(gap), 'Subtracted revenue from costs.', 'Costs exceed revenue here, so the difference is a loss.'),
            ];
    return textMcq(rng, {
      prompt: rich(`${firm(rng)} has the figures below. The owner’s capital could earn ${f.rate}% a year in its next best use. Which description of the year’s result is right?`, [factsTable(f, revenue)]),
      conventions: [NORMAL_RETURN],
      hints: ['Add the explicit and the implicit costs, then compare the total with revenue.', 'Normal profit is all the owner earns when revenue just equals the total.'],
      working: [
        { title: 'Explicit cost', text: `${rs(f.wages)} + ${rs(f.materials)} + ${rs(f.rent)} = ${rs(f.explicit)}` },
        { title: 'Implicit cost', text: `${rs(f.salary)} + ${rs(f.interest)} = ${rs(implicit)}` },
        { title: 'Compare', text: `Revenue ${rs(revenue)} against economic cost ${rs(f.explicit + implicit)}` },
      ],
      explanation: `Economic cost is ${rs(f.explicit + implicit)} and revenue is ${rs(revenue)}. ${correct}.`,
      correct,
      errors,
    });
  }),
  verify(q) {
    const { revenue, paid, salary, capital, rate } = readFacts(q);
    const econ = revenue - paid - salary - (capital * rate) / 100;
    const want = Math.abs(econ) < 1e-6 ? ZERO : econ > 0 ? positive(econ) : loss(-econ);
    return answerText(q) === want;
  },
};

// ---------------------------------------------------------------- c2 medium: the next best alternative

const USES = ['letting it out as a godown', 'running a coaching class in it', 'leasing it to a clinic', 'opening a tea shop in it', 'using it as a parking lot'];

export const opportunityCostTemplate: Template<McqQuestion> = {
  ...mcqMeta('opportunity-cost-choice', 'c2', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const picks = rng.shuffle(USES).slice(0, 4);
    const returns = rng.shuffle([rng.step(120000, 200000, 10000), rng.step(210000, 300000, 10000), rng.step(310000, 420000, 10000), rng.step(430000, 560000, 10000)]);
    const chosenAt = rng.int(0, 3);
    const rejected = returns.filter((_, i) => i !== chosenAt);
    const best = Math.max(...rejected);
    const who = person(rng);
    const chosen = picks[chosenAt] ?? '';
    return numericMcq(rng, {
      prompt: rich(`${who} owns a hall. The table gives what each use would earn in a year, and only one use is possible at a time. ${who} chooses ${chosen}. What is the opportunity cost of this choice for the year?`, [
        table(['Use of the hall', 'Earnings for the year'], picks.map((u, i) => [`${u.charAt(0).toUpperCase()}${u.slice(1)}`, rs(returns[i] ?? 0)])),
      ]),
      conventions: ['The uses carry equal risk.'],
      hints: ['Opportunity cost is the next best alternative given up, not all of them.'],
      working: [
        { title: 'Alternatives given up', text: rejected.map(rs).join(', ') },
        { title: 'The best of them', text: `The opportunity cost is the highest of these: ${rs(best)}` },
      ],
      explanation: `Only one other use could have been taken up, so the opportunity cost is the best of those given up: ${rs(best)}.`,
      answer: best,
      errors: [
        err(rejected.reduce((a, b) => a + b, 0), 'Added up all the alternatives given up.', 'Only one other use was possible, so only the best of them is given up.', true),
        err(Math.min(...rejected), 'Took the worst alternative.', 'Opportunity cost is the value of the next best alternative.'),
        err(returns[chosenAt] ?? 0, 'Took the earnings of the use chosen.', 'Those earnings are the gain from the choice, not what was given up.'),
        err(Math.max(...returns) - Math.min(...returns), 'Took the gap between the highest and the lowest earnings.', 'Opportunity cost is the value of one alternative, not a difference between two.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const chosen = /chooses (.+?)\. What/.exec(q.prompt.text)?.[1] ?? '';
    const others = rows.filter((r) => (r[0] ?? '').toLowerCase() !== chosen.toLowerCase());
    if (others.length !== 3) return false;
    return shows(q, others.map((r) => readNumber(r[1])).sort((a, b) => b - a)[0] ?? NaN);
  },
};

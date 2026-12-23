/**
 * A02 templates for deferred revenue expenditure (c3): the older idea of spreading the cost, and the present treatment
 * under AS 26, which charges such spending when it is incurred. Verify works from the prompt with its own rules.
 */
import type { McqQuestion, TfQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, withRetries } from '../shared/objective';
import { FY_END, byRules, err, firm, meta, pickMcq, rupees, rupeesIn, tf, tfTemplate, yearEnd, type McqBody, type Wrong } from './A02.shared';

// ---------------------------------------------------------------- tf: deferred revenue expenditure (c3)

const dreItems = [
  tf(
    true,
    (n) => `Expenditure by ${n} on a heavy advertising campaign to launch a product is charged to the Profit and Loss Account of the year in which it is incurred, even if its benefit is expected to last several years.`,
    'Under AS 26, spending on advertising and promotion is recognised as an expense when it is incurred; it does not create an asset the business controls.',
    'Thought a long-lasting benefit allows the cost to be carried forward.',
    'An expected benefit is not enough: the current standards write such spending off in the year it is incurred.',
  ),
  tf(
    false,
    (n) => `Expenditure by ${n} on an advertising campaign expected to benefit three years should be shown as an asset and written off over those three years.`,
    'Under AS 26, advertising and promotional spending is recognised as an expense when incurred, so the whole amount is charged to profit in that year.',
    'Spread the campaign cost over the years it is expected to benefit.',
    'The current standards do not allow such spending to be carried forward as an asset.',
  ),
  tf(
    false,
    (n) => `When ${n} calls spending deferred revenue expenditure, that is only another name for capital expenditure.`,
    'Deferred revenue expenditure is revenue in nature: no asset is bought. Only its benefit lasts longer than a year.',
    'Took a long benefit to be enough to make spending capital.',
    'Capital expenditure buys or improves an asset. A launch campaign does neither, however long it helps.',
  ),
  tf(
    false,
    (n) => `${n} may add the cost of training its staff to run a new machine to the cost of the machine.`,
    'Staff training costs are not part of the cost of an asset; they are recognised as an expense when incurred.',
    'Treated training as a cost of bringing the machine into use.',
    'The machine is ready for use without the training; the training benefits the staff, not the asset.',
  ),
  tf(
    true,
    (n) => `Research costs ${n} incurs in searching for a new product formula are expensed when incurred.`,
    'AS 26 requires research costs to be expensed, because no asset can yet be shown to arise from them.',
    'Treated research like development that meets the recognition conditions.',
    'At the research stage the business cannot show that a future benefit will arise.',
  ),
  tf(
    true,
    (n) => `Before the present standards, a firm like ${n} could write off a launch campaign over a few years and show the rest as an asset meanwhile.`,
    'That was the older treatment: a part was charged each year and the part not yet written off stayed in the Balance Sheet.',
    'Did not know how the older treatment worked.',
    'The word deferred meant exactly this: the charge to profit was put off to later years.',
  ),
  tf(
    false,
    (n) => `Under the current Accounting Standards, any revenue expenditure of ${n} whose benefit lasts more than one year must be carried forward as deferred revenue expenditure.`,
    'The current standards generally require such spending to be written off in the year it is incurred, unless a standard specifically allows an asset.',
    'Applied a carry-forward treatment that the current standards do not allow.',
    'A benefit lasting beyond the year does not, on its own, allow the cost to be carried forward.',
  ),
];

const judgeDre = byRules<boolean>([
  [/heavy advertising campaign .* charged to the Profit and Loss Account of the year/, true],
  [/should be shown as an asset and written off over those three years/, false],
  [/only another name for capital expenditure/, false],
  [/training its staff .* to the cost of the machine/, false],
  [/Research costs .* are expensed when incurred/, true],
  [/Before the present standards, .* show the rest as an asset meanwhile/, true],
  [/must be carried forward as deferred revenue expenditure/, false],
]);

export const tfDeferredRevenueTemplate: Template<TfQuestion> = tfTemplate({
  id: 'A02.tf-deferred-revenue',
  conceptId: 'c3',
  difficulty: 'easy',
  items: dreItems,
  conventions: ['Apply the current Accounting Standards.'],
  hints: ['Such spending buys no asset, even if its benefit lasts.', 'The current standards charge advertising, training and research when incurred.'],
  judge: judgeDre,
  version: 2,
});

// ---------------------------------------------------------------- mcq: asset or expense (c3)

const ASSET_OK = [
  { text: 'Price paid to an inventor for a patent on a packaging process', why: 'A bought patent is an asset the business controls and will use for years.' },
  { text: 'Price paid for a licence to use billing software for five years', why: 'The licence is an asset the business controls for the whole five years.' },
  { text: 'Cost of adding a cold room at the back of the present warehouse', why: 'The cold room is an addition to a building the business owns.' },
] as const;

const EXPENSE: Wrong[] = [
  { text: 'Cost of a large advertising campaign to launch a new product', mistake: 'Carried a launch campaign forward because it helps for years.', why: 'Advertising buys no asset, so the current standards charge it when incurred.', key: true },
  { text: 'Cost of research in search of a formula for a new product', mistake: 'Treated a search as if it had already produced an asset.', why: 'Research may lead nowhere, so the current standards charge it when incurred.', key: true },
  { text: 'Cost of training the staff to use the machines bought this year', mistake: 'Treated training as part of the cost of the machines.', why: 'Trained staff may leave; training is charged when incurred.', key: true },
  { text: 'Cost of a year-long campaign of free samples for new customers', mistake: 'Took sales promotion for an asset.', why: 'Promotion is a selling cost, charged when incurred.' },
];

export const mcqAssetOrExpenseTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-asset-or-expense', 'c3', 'medium', 'mcq', 1, 3),
  generate(rng): McqBody {
    const name = firm(rng);
    const right = rng.pick(ASSET_OK);
    const { options, answer, errors } = pickMcq(rng, right.text, EXPENSE);
    return {
      prompt: rich(`${name} incurred each of the following during the year, and expects each to benefit later years too. Under the current Accounting Standards, which one is recorded as an asset and not charged to profit at once?`),
      conventions: ['Apply the current Accounting Standards.'],
      hints: ['A long benefit is not enough to make an asset.', 'Look for the one that buys or adds to something the business controls.'],
      working: [{ title: 'The asset', text: `${right.text}. ${right.why}` }],
      explanation: `${right.why} The other items are written off in the year they are incurred, however long their benefit is expected to last.`,
      options,
      answer,
      errors,
    };
  },
  verify(q) {
    const assetLike = (t: string) => /for a patent|for a licence|adding a cold room/.test(t);
    return q.options.length === 4 && q.options.every((o) => assetLike(o.text) === (o.id === q.answer));
  },
};

// ---------------------------------------------------------------- mcq: the older treatment in figures (c3)

const OLDER = 'These books follow the older treatment: the cost is written off in equal parts, starting with the year it is incurred.';

export const mcqDeferredAmountTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-deferred-amount', 'c3', 'complex', 'mcq', 1),
  generate: withRetries((rng) => {
    const name = firm(rng);
    const years = rng.int(4, 6);
    const part = rng.step(20000, 90000, 5000);
    const cost = part * years;
    // Before AS 26, which charges such spending at once, came into force on 1 April 2003.
    const y = rng.int(1996, 1999);
    const askBalance = rng.bool();
    const gone = askBalance ? rng.int(2, years - 2) : 1;
    const answer = cost - part * gone;
    const ask = askBalance
      ? `How much of it was still shown as an asset on ${yearEnd(y + gone - 1)}?`
      : `By how much would the profit of that first year have been lower if the whole cost had been charged at once, as the present standards require?`;
    return numericMcq(rng, {
      prompt: rich(`During the year ended ${yearEnd(y)}, ${name} spent ${rupees(cost)} on a launch campaign. It treated the amount as deferred revenue expenditure, to be written off over ${years} years. ${ask}`),
      conventions: [OLDER, FY_END],
      hints: ['Find the part written off each year.', askBalance ? 'Count the first year as well when you count the years written off.' : 'Compare the charge made in the first year with the whole cost.'],
      working: [
        { title: 'Written off each year', text: `${rupees(cost)} ÷ ${years} = ${rupees(part)}` },
        askBalance
          ? { title: 'Still an asset', text: `${rupees(cost)} − ${gone} × ${rupees(part)} = ${rupees(answer)}` }
          : { title: 'Difference in the first year', text: `${rupees(cost)} − ${rupees(part)} = ${rupees(answer)}` },
      ],
      explanation: askBalance
        ? `By then ${gone} yearly parts of ${rupees(part)} had been charged, so ${rupees(answer)} was still carried forward.`
        : `Only ${rupees(part)} was charged in the first year. Charging the whole ${rupees(cost)} would have cut the profit by a further ${rupees(answer)}.`,
      answer,
      errors: askBalance
        ? [
            err(cost - part * (gone - 1), 'Did not count the first year.', 'The first part is written off in the year the money is spent.', true),
            err(part * gone, 'Gave the amount already written off.', 'The question asks for the part still carried forward.'),
            err(cost - part * (gone + 1), 'Counted one year too many.', `Only ${gone} year-ends have passed.`),
            err(part, 'Gave the charge for one year.', 'That is what each year bears, not what is left.'),
          ]
        : [
            err(cost, 'Forgot that the first year had already borne a part.', `${rupees(part)} was charged in the first year, so only the rest would be extra.`, true),
            err(part, 'Gave the charge already made.', 'That part is charged under either treatment.'),
            err(cost - 2 * part, 'Took two parts as already charged.', 'Only one year has passed.'),
          ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [cost] = rupeesIn(q.prompt.text);
    const years = Number(/over (\d) years/.exec(q.prompt.text)?.[1]);
    const ends = [...q.prompt.text.matchAll(/31 March (\d{4})/g)].map((m) => Number(m[1]));
    const charged = ends.length === 2 ? (ends[1] ?? NaN) - (ends[0] ?? NaN) + 1 : 1;
    return cost !== undefined && shows(q, cost * (1 - charged / years));
  },
};

export const deferredTemplates: Template[] = [tfDeferredRevenueTemplate, mcqAssetOrExpenseTemplate, mcqDeferredAmountTemplate] as Template[];

/**
 * F17 Weighted average and marginal cost of capital: the topic pack. One company is averaged at book and at market
 * values, and then raises new money past two break points.
 */
import { toDecimals } from '@/engine/math/round';
import { averageCost, breakPoint } from '@/engine/finance/capital';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F17';

const concepts: Concept[] = [
  { id: 'c1', title: 'The overall cost is an average', oneLiner: 'Each source counts by its size. The result is the hurdle for projects of the usual risk.', links: ['c2', 'c3', 'c7'] },
  { id: 'c2', title: 'Weights at book values', oneLiner: 'Amounts as the accounts show them: easy to find, but old.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Weights at market values', oneLiner: 'Price × number. The price of a share covers its claim on reserves.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Choosing the weights', oneLiner: 'Book, market, target or marginal: each answers a different question.', links: ['c2', 'c3', 'c5'] },
  { id: 'c5', title: 'Marginal cost of capital', oneLiner: 'What the next rupee costs, in the mix in which it is raised.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Break points', oneLiner: 'The total raised when a cheaper part runs out: that part ÷ its share of the mix.', links: ['c5'] },
  { id: 'c7', title: 'Using the average, and what moves it', oneLiner: 'It fits only the usual risk, and it moves with costs, tax and the mix.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Sona Cables Ltd, in lakhs of rupees: book value, market value, cost after tax. */
export const FUNDS = [
  { name: 'Equity share capital', book: 20, market: 60, cost: 15 },
  { name: 'Retained earnings', book: 20, market: 60, cost: 15 },
  { name: '12% preference shares', book: 10, market: 10, cost: 12 },
  { name: '10% debentures', book: 50, market: 50, cost: 7 },
] as const;
export const NEW = { debt: 40, equity: 60, kept: 18, loan: 20, costs: { d1: 7, d2: 8.5, e1: 15, e2: 16 } } as const;
const mix = (d: number, e: number) => (NEW.debt * d + NEW.equity * e) / 100;
export const FIGURES = {
  book: averageCost(FUNDS.map((f) => ({ amount: f.book, cost: f.cost }))),
  market: averageCost(FUNDS.map((f) => ({ amount: f.market, cost: f.cost }))),
  breakKept: breakPoint(NEW.kept, NEW.equity),
  breakLoan: breakPoint(NEW.loan, NEW.debt),
  bands: [mix(NEW.costs.d1, NEW.costs.e1), mix(NEW.costs.d1, NEW.costs.e2), mix(NEW.costs.d2, NEW.costs.e2)],
} as const;
const F = FIGURES;
const two = (x: number) => `${toDecimals(x, 2)}%`;
const total = (k: 'book' | 'market') => FUNDS.reduce((s, f) => s + f[k], 0);
const yearly = (k: 'book' | 'market') => FUNDS.reduce((s, f) => s + (f[k] * f.cost) / 100, 0);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The shares of Sona Cables Ltd rise from ₹ 60 to ₹ 80. Shareholders still ask 15%. What happens to its average cost at market values?',
    conventions: ['The other sources sell at book value, and their costs do not change.'],
    hints: ['Which source gains weight?'],
    working: 'Equity is now worth ₹ 160 lakh, and all funds ₹ 220 lakh. Yearly cost: 24 + 1.2 + 3.5 = ₹ 28.7 lakh. 28.7 ÷ 220 = 13.05%.',
    explanation: 'It goes up from 12.61% to 13.05%. Equity, the dearest source, now has a larger weight.',
    choices: [
      ['It falls, as a higher price makes equity cheaper', 'Changed the cost of equity.', 'The case says that shareholders still ask 15%.', 'key'],
      'It rises, as the dearest source gains weight',
      ['It stays the same, as none of the costs has changed', 'Looked at the costs and not at the weights.', 'The average depends on both.'],
      ['It rises, as the gain is a cost to the company', 'Took a gain of shareholders for a payment.', 'The company pays nothing when its share price goes up.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Suppose Sona Cables Ltd had retained earnings of ₹ 36 lakh this year, and not ₹ 18 lakh. At what total would its marginal cost first rise?',
    conventions: ['New money is 40% debt and 60% equity. The loan at 7% goes up to ₹ 20 lakh.'],
    hints: ['Work out both break points again, and take the lower.'],
    working: 'Retained earnings: ₹ 36 lakh ÷ 60% = ₹ 60 lakh. Loan: ₹ 20 lakh ÷ 40% = ₹ 50 lakh. The loan now runs out first.',
    explanation: 'At ₹ 50 lakh. The order of the two break points has turned round.',
    choices: [
      ['At ₹ 60 lakh, when retained earnings run out', 'Looked at retained earnings only.', 'The cheaper loan runs out before that.', 'key'],
      ['At ₹ 36 lakh, when retained earnings are spent', 'Took one source for the whole sum.', 'Debt is raised along with them.'],
      'At ₹ 50 lakh, when the cheaper loan runs out',
      ['At ₹ 20 lakh, when the cheaper loan is spent', 'Took one source for the whole sum.', 'Equity is raised along with the loan.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One rate for the whole company**',
      'You can now find what each source costs. A project, though, is not paid for by one source. The company draws on all of them, so it needs one rate: the **weighted average cost of capital**, often written WACC.',
      '',
      'Work in four steps:',
      '- Find the cost of each source, **after tax**.',
      '- Find its share of all the funds. This is its **weight**.',
      '- Multiply each cost by its weight.',
      '- Add up.',
      '',
      'It is often quicker to work in rupees. Find what each source costs in a year, add, and divide by all the funds. The answer is the same.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: book weights and market weights',
    md: [
      'Sona Cables Ltd has 2,00,000 equity shares of ₹ 10, and each sells at ₹ 60. Shareholders ask 15%. Preference shares and debentures sell at face value. Tax is 30%, so the 10% debentures cost 7%.',
      '',
      `**At book values:** the funds of ₹ ${total('book')} lakh cost ₹ ${yearly('book')} lakh a year. That is **${two(F.book)}**.`,
      `**At market values:** the shares are worth 2,00,000 × ₹ 60 = ₹ 120 lakh. This covers share capital **and** retained earnings, because a buyer of a share gets a claim on both. So do not add the reserves again. The funds of ₹ ${total('market')} lakh cost ₹ ${yearly('market')} lakh a year: **${two(F.market)}**.`,
      '',
      'If a question wants the two parts shown apart, split the ₹ 120 lakh in the ratio of the book values, 20:20. You need this when retained earnings are given a cost of their own.',
    ].join('\n'),
    table: {
      caption: 'Sona Cables Ltd (₹ lakh)',
      head: ['Source', 'Cost', 'Book value', 'Yearly cost', 'Market value', 'Yearly cost at market'],
      rows: [
        ...FUNDS.map((f) => [f.name, `${f.cost}%`, String(f.book), toDecimals((f.book * f.cost) / 100, 1), String(f.market), toDecimals((f.market * f.cost) / 100, 1)]),
        ['Total', '—', String(total('book')), toDecimals(yearly('book'), 1), String(total('market')), toDecimals(yearly('market'), 1)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
    caption: 'Four kinds of weights',
    head: ['Weights', 'Taken from', 'Strong point', 'Weak point'],
    rows: [
      ['Book', 'The balance sheet', 'Easy to find, steady, and there for unlisted companies too', 'Old amounts, which may be far from what investors have at stake now'],
      ['Market', 'Prices today', 'They fit costs that come from market prices', 'They move daily, and an unlisted company has none'],
      ['Target', 'The mix the board aims at', 'They suit a hurdle for many years', 'The board may never reach its target'],
      ['Marginal', 'The mix of the money now being raised', 'They show the cost of this plan', 'One round may lean on a single cheap source'],
    ],
    },
  },
  {
    type: 'steps',
    title: 'Worked example: the cost of new money',
    steps: [
      { title: 'Fix the mix', md: 'Sona Cables Ltd raises new money as 40% debt and 60% equity. A bank lends up to ₹ 20 lakh at a cost of 7% after tax, and more at 8.5%. Retained earnings of ₹ 18 lakh cost 15%. New shares cost 16%.' },
      { title: 'Find the break points', md: `Retained earnings are 60% of each rupee raised. They last until ₹ 18 lakh ÷ 60% = **₹ ${F.breakKept} lakh** has been raised in all. The cheaper loan lasts until ₹ 20 lakh ÷ 40% = **₹ ${F.breakLoan} lakh**.` },
      { title: 'Cost each band', md: `Up to ₹ 30 lakh: 40% × 7% + 60% × 15% = **${two(F.bands[0] as number)}**. From ₹ 30 lakh to ₹ 50 lakh, equity costs 16%: **${two(F.bands[1] as number)}**. Beyond ₹ 50 lakh, debt costs 8.5% too: **${two(F.bands[2] as number)}**.` },
      { title: 'Set it against the projects', md: 'List the projects from the best return down. P earns 14% and needs ₹ 20 lakh. Q earns 12.8% and needs ₹ 25 lakh. R earns 12.5% and needs ₹ 15 lakh. After P and Q, ₹ 45 lakh is raised, and the last of it costs 12.4%. So both pass. For R, ₹ 5 lakh would cost 12.4% and ₹ 10 lakh would cost 13%, which is 12.8% on average. R earns less than that, so stop before it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When does the average not fit?**',
      '- **Risk.** It fits projects as risky as the company’s present business. A riskier project needs a higher rate, and a safer one a lower rate.',
      '- **Mix.** It fits as long as the company keeps to its mix. If a loan changes the mix, lenders and shareholders change what they ask, and the old average is out of date.',
      '- **New money.** Past a break point, use the marginal cost.',
      '- **Tax.** It is an after-tax rate. Use it only for cash flows after tax.',
      '',
      'You may read that market weights always give a higher average than book weights. That is common, because shares often sell above book value. But if a company does badly and its shares fall below book value, the result can be the other way round.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not use the cost of the source that pays for the project?**',
      'Suppose that a loan at 7% is used this year for a project that earns 9%. Next year the company has borrowed all it can, so it must use equity at 15%, and it turns down a project that earns 14%. It took a poor project and refused a good one, only because of the order in which money was raised.',
      'Every loan uses up some of the company’s power to borrow, and that power rests on its equity. So each project is charged with a fair mix of both. That is what the average does.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Weighted average cost of capital', 'The cost of each source × its share of the funds, added up.', '40% at 7% and 60% at 15%: 2.8% + 9% = 11.8%.', 'Taking the plain average of the costs.'),
  card('c1', 'Cost of equity from the average', '(Average − share of debt × cost of debt) ÷ share of equity.', '(11.8% − 40% × 7%) ÷ 60% = 15%.', 'Using the interest rate before tax.'),
  card('c1', 'Between which figures must the average lie?', 'Between the cheapest and the dearest source.', 'Sources at 7% and 15%: never 16%.', 'Accepting an answer outside the range.'),
  card('c2', 'Book value weights', 'Shares of the total as the balance sheet shows them. Equity is share capital + reserves.', '₹ 40 lakh of ₹ 100 lakh: 40%.', 'Leaving the reserves out.'),
  card('c3', 'Market value of equity', 'Number of shares × market price. It covers the reserves too.', '2,00,000 × ₹ 60 = ₹ 120 lakh.', 'Adding the reserves to it.'),
  card('c3', 'Splitting the market value of equity', 'Divide it between capital and reserves as their book values stand to each other.', '₹ 120 lakh at 20:20 gives ₹ 60 lakh each.', 'Splitting it when both parts have the same cost. That changes nothing.'),
  card('c4', 'Target weights', 'The mix that the company means to keep in the long run.', 'Debt is 22% after a share issue, but the target is 40%: use 40%.', 'Using the mix of an odd day for a ten-year project.'),
  card('c4', 'When are book weights a fair choice?', 'When there are no market prices, as in an unlisted company, or when prices are close to book values.', 'A family company without a share price.', 'Calling them wrong in every case.'),
  card('c5', 'Marginal cost of capital', 'The cost of the next rupee raised, in the mix in which it is raised.', '12.4% after retained earnings run out, against 11.8% before.', 'Averaging it with money raised in the past.'),
  card('c5', 'When is the marginal cost equal to the average cost?', 'When the mix and the cost of every source stay as they were.', 'New money at 40:60, 7% and 15%, just like the old.', 'Taking the two as always different.'),
  card('c6', 'Break point', 'Cheaper amount of a source ÷ its share of the mix.', '₹ 18 lakh ÷ 60% = ₹ 30 lakh.', 'Multiplying by the share.'),
  card('c6', 'Which projects to accept when money gets dearer', 'Rank by return, add up the outlays, and stop where the return falls below the marginal cost.', 'At 12.4%, take 12.8% and stop before 11.9%.', 'Testing all of them against the cost of the first band.'),
  card('c7', 'Hurdle for a project of a different risk', 'The return that investors ask of companies in that kind of business.', 'A soap maker buying a mine uses the rate for mines.', 'Using its own average for everything.'),
  card('c7', 'How a rise in income tax moves the average', 'Down, if the company has debt and taxable profit and investors ask for the same returns.', 'Debt at 10% costs 7% at a tax rate of 30%, and 6% at 40%.', 'Saying that it also lowers the cost of equity by itself.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company has equity that costs 16% and debt that costs 8% after tax. A trainee works out an average cost of 17.2%. Without any other figure, what can be said?',
    hints: ['Between which two figures must an average lie?'],
    working: 'An average of 16% and 8%, with any weights, lies between 8% and 16%.',
    explanation: 'The answer is wrong, because no average can be above its largest figure.',
    choices: [
      ['It is right if the company has very little debt', 'Let a small weight push the average past the top.', 'With no debt at all the average would be 16%, and no more.', 'key'],
      'It must be wrong, as it lies above both costs',
      ['It is right if market values are used as weights', 'Let the kind of weights excuse the result.', 'Weights of any kind add up to 100%.'],
      ['It cannot be judged without the amounts', 'Asked for figures that are not needed.', 'The amounts fix the place between 8% and 16%, but not beyond.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The shares of a company in trouble sell at a third of their book value. Its debentures sell near face value. How does its average cost at market weights compare with that at book weights?',
    conventions: ['The cost of each source is the same in both sums, and equity costs more than debt.'],
    hints: ['Is equity larger or smaller at market values?'],
    working: 'At market values equity shrinks to a third, while debt stays. The cheap source gains weight.',
    explanation: 'It is lower at market weights. The common belief that market weights always give more holds only when shares sell above book value.',
    choices: [
      ['Higher, as market weights always give more', 'Used a rule of thumb without a check.', 'The rule needs shares that sell above book value.', 'key'],
      ['The same, as each cost is the same in both', 'Left out the weights.', 'The weights differ, and so does the average.'],
      'Lower, as equity has a smaller weight',
      ['Higher, as debentures have a smaller weight', 'Turned the change of weights round.', 'Debentures gain weight when equity shrinks.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company’s funds cost 12% on average. It raises ₹ 50 lakh more, and its average on all funds of ₹ 250 lakh becomes 12.4%. What did the new money cost?',
    conventions: ['The cost of the old funds has not changed.'],
    hints: ['Compare the yearly cost in rupees before and after.'],
    working: 'After: 12.4% of ₹ 250 lakh = ₹ 31 lakh. Before: 12% of ₹ 200 lakh = ₹ 24 lakh. The new ₹ 50 lakh costs ₹ 7 lakh a year, which is 14%.',
    explanation: 'It cost 14%. A dear ₹ 50 lakh moves the average of ₹ 250 lakh by only 0.4 points, so the average hides the cost of new money.',
    choices: [
      ['12.4%', 'Took the new average for the marginal cost.', 'The average mixes the new money with the old.', 'key'],
      ['12.8%', 'Added the rise twice to the old average.', 'The new money is a fifth of the whole, and not half of it.'],
      '14.0%',
      ['13.6%', 'Set the rise against the old funds only.', 'The old funds cost what they did. Work out the rupees for all the funds.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company with an average cost of 13% plans to insulate its factory. The saving in fuel is almost certain, and gives a return of 10%. Safe investments give 7%. What is the best advice?',
    hints: ['Whose risk does the rate of 13% reflect?'],
    working: 'The 13% pays investors for the usual risk of the business. This saving is much safer, so it should be tested against a rate nearer 7%.',
    explanation: 'Use a lower hurdle that fits a nearly certain saving. The plan may well be worth doing.',
    choices: [
      ['Refuse it, since 10% is below the average of 13%', 'Used one hurdle for all risks.', 'The average fits the usual risk, and this plan has much less.', 'key'],
      ['Accept it, since 10% is above nil', 'Asked for no return at all.', 'Even safe money could earn 7% elsewhere.'],
      'Test it against a lower rate that fits its low risk',
      ['Test it against 20%, the sum of 13% and 7%', 'Added two hurdles.', 'The average includes the return on safe money already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'New money is 30% debt and 70% equity. Retained earnings of ₹ 21 lakh are followed by new shares. A company needs ₹ 40 lakh in all. How much must it raise by new shares?',
    hints: ['How much equity does ₹ 40 lakh need?'],
    working: 'Equity needed: 70% of ₹ 40 lakh = ₹ 28 lakh. Retained earnings give ₹ 21 lakh. New shares: ₹ 7 lakh.',
    explanation: '₹ 7 lakh. The break point is ₹ 30 lakh, and 70% of the ₹ 10 lakh beyond it comes from new shares.',
    choices: [
      ['₹ 10 lakh, as the break point is ₹ 30 lakh', 'Took all the money past the break point as shares.', 'Debt still gives 30% of it.', 'key'],
      ['₹ 19 lakh, as ₹ 21 lakh is at hand', 'Left out the debt.', '₹ 12 lakh of the ₹ 40 lakh is borrowed.'],
      ['₹ 28 lakh, as this is 70% of the need', 'Left out the retained earnings.', 'They give ₹ 21 lakh of the equity.'],
      '₹ 7 lakh, as ₹ 28 lakh of equity is needed',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one rate for the whole company'),
  cardsLevel(T, 2, 'Cards: weights, averages and break points'),
  questionLevel(T, 3, 'recognition', 'Which weights, which cost?', 10, 0.8, {
    templateIds: ['F17.true-statements-on-the-average', 'F17.which-weights-are-these', 'F17.match-terms', 'F17.tf-marginal-cost'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['F17.average-at-book-values', 'F17.average-at-market-values', 'F17.break-point-of-retained-earnings'] }),
  questionLevel(T, 5, 'guided', 'Tax, and the split of equity', 8, 0.7, {
    templateIds: ['F17.average-with-tax-still-to-take-off', 'F17.market-value-of-equity-split-with-reserves', 'F17.cost-of-equity-behind-the-average'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Moves, mixes and weights', 10, 0.7, {
    templateIds: ['F17.what-moves-the-average', 'F17.three-statements-on-weights', 'F17.share-of-debt-for-a-wanted-average', 'F17.cost-of-new-money-in-a-mix'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Past the break points', 8, 0.7, {
    templateIds: ['F17.break-point-of-retained-earnings', 'F17.where-the-marginal-cost-first-rises', 'F17.marginal-cost-of-the-last-rupee', 'F17.projects-against-a-rising-cost'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Weighted average cost of capital', definition: 'The cost of all long-term funds together, each source counted by its size; also called the overall or composite cost.' },
  { term: 'Weight', definition: 'The share of one source in all the funds.' },
  { term: 'Book value weights', definition: 'Weights worked out from the amounts in the accounts.' },
  { term: 'Market value weights', definition: 'Weights worked out from the present prices of the securities.' },
  { term: 'Target weights', definition: 'Weights that follow the mix a company wants to keep in the long run.' },
  { term: 'Marginal weights', definition: 'Weights that follow the mix of the new funds to be raised.' },
  { term: 'Marginal cost of capital', definition: 'The cost of the next rupee of new funds.' },
  { term: 'Break point', definition: 'The total of new funds at which a cheaper amount of one source runs out and the marginal cost changes.' },
  { term: 'Hurdle rate', definition: 'The least return that a project must promise; also called the cut-off rate.' },
  { term: 'Capital structure', definition: 'The mix of long-term funds of a company: debt, preference shares and equity.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M4',
    unitTitle: 'Sources of finance and cost of capital',
    title: 'Weighted average and marginal cost of capital',
    summary:
      'Bringing the costs of all sources into one rate: weights at book, market and target values, the split of the market value of equity between capital and reserves, the marginal cost of new money and its break points, and the projects for which the average is, or is not, the right hurdle.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});

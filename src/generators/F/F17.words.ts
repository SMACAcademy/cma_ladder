/** F17 word templates: what the average is for, kinds of weights, what moves the average, marginal cost, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const AVERAGE_FACTS: Fact[] = [
  fact('Each source counts in the average in proportion to its size.', 'Each source counts equally in the average.', 'A source that gives most of the money has most of the influence on the cost.'),
  fact('If a company has no debt and no preference shares, its average cost equals its cost of equity.', 'If a company has no debt and no preference shares, its average cost is nil.', 'Equity is then the only source, and it is not free.'),
  fact('The average lies between the cheapest and the dearest source.', 'The average lies above the cost of the dearest source.', 'No weighted average can go outside the figures that it is made of.'),
  fact('The after-tax cost of debt is used, so that the average fits cash flows worked out after tax.', 'The before-tax cost of debt is used, so that the average fits cash flows worked out after tax.', 'The flow and the rate must be on the same footing.'),
  fact('The average is the hurdle for projects with the usual risk of the company.', 'The average is the hurdle for every project, whatever its risk.', 'Investors set their rates by the risk of the business as it is. A riskier project needs a higher return.'),
  fact('Retained earnings are a part of what the shareholders have put in, so they count in the average.', 'Retained earnings were never raised from outside, so they are left out of the average.', 'Shareholders gave them up as dividends and expect a return on them.'),
  fact('A fall in the average cost, with the same cash flows, raises the value of the company.', 'A fall in the average cost, with the same cash flows, lowers the value of the company.', 'The same flows are discounted at a lower rate, and so are worth more.'),
  fact('The average may change because the mix changes, even if each cost stays the same.', 'The average can change only if the cost of some source changes.', 'More weight on a cheap source pulls the average down, and more on a dear one pulls it up.'),
];

const WEIGHT_FACTS: Fact[] = [
  fact('Market values show what investors have at stake today.', 'Book values show what investors have at stake today.', 'Books record what was once paid in or kept. Prices show what the claims are worth now.'),
  fact('At market values, retained earnings are covered by the price of the shares.', 'At market values, retained earnings are added to the value of the shares.', 'A share is a claim on capital and reserves together. Adding the reserves would count them twice.'),
  fact('Book values are easy to find and do not move from day to day.', 'Market values are easy to find for every company and do not move from day to day.', 'Accounts give book values once a year. Prices move daily, and an unlisted company has none.'),
  fact('If shares sell well above book value, market weights usually give a higher average than book weights.', 'If shares sell well above book value, market weights usually give a lower average than book weights.', 'Equity, the dearest source, then has a larger weight.'),
  fact('Target weights follow the mix that a company means to keep in the long run.', 'Target weights follow the mix that a company had in its last balance sheet.', 'The mix on one day may be off the plan, as after a large issue.'),
  fact('Marginal weights follow the mix of the new money that is to be raised.', 'Marginal weights follow the mix of all the money raised in the past.', 'They answer what the next sum will cost, and not what the old sums cost.'),
  fact('Book and market weights give the same average if every source sells at its book value.', 'Book and market weights can never give the same average.', 'The proportions are then the same on both footings.'),
  fact('For a listed company, market values fit better with costs that are worked out from market prices.', 'For a listed company, book values fit better with costs that are worked out from market prices.', 'Cost and weight then rest on the same prices.'),
];

const MARGINAL_FACTS: Fact[] = [
  fact('The marginal cost of capital is the cost of the next rupee of new money.', 'The marginal cost of capital is the average cost of all the money raised so far.', 'It looks forward to what is about to be raised.'),
  fact('The marginal cost rises when the retained earnings of the year are used up.', 'The marginal cost falls when the retained earnings of the year are used up.', 'New shares then have to give the equity, and their issue costs make them dearer.'),
  fact('If the mix and the cost of each source stay the same, the marginal cost equals the average cost.', 'The marginal cost is above the average cost even if the mix and the cost of each source stay the same.', 'Each new rupee is then just like the old ones.'),
  fact('A break point is found by dividing the cheaper amount of a source by its share of the mix.', 'A break point is found by multiplying the cheaper amount of a source by its share of the mix.', 'Other sources are raised along with it, so the total is larger than the amount of one source.'),
  fact('A company with two cheaper amounts of finance may have two break points.', 'A company can have only one break point, however many sources it uses.', 'Each source runs out at its own total.'),
  fact('A project is worth taking only if it earns at least the cost of the money raised for it.', 'A project is worth taking if it earns more than the cheapest source used for it.', 'The money for it comes in the whole mix, and not from the cheapest source alone.'),
  fact('When projects are listed by falling return and money by rising cost, investment stops where the two meet.', 'When projects are listed by falling return and money by rising cost, investment goes on until the money runs out.', 'Past that point a project earns less than the money for it costs.'),
  fact('Raising a very large sum at once can push up the marginal cost.', 'Raising a very large sum at once always brings the marginal cost down.', 'Investors ask for more when they are offered more of one company’s paper than they readily take.'),
];

type Kind = 'book' | 'market' | 'target' | 'marginal';
const whichWeights = classifyTemplate<Kind>({
  id: 'F17.which-weights-are-these',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    book: { label: 'Book value weights', means: 'These come from the amounts recorded in the accounts.' },
    market: { label: 'Market value weights', means: 'These come from what the securities are worth in the market today.' },
    target: { label: 'Target weights', means: 'These come from the mix that the company wants to keep over the years.' },
    marginal: { label: 'Marginal weights', means: 'These come from the mix of the new money for one round of finance.' },
  },
  ask: 'Which weights are described?',
  hints: ['Do the figures come from accounts, from prices, from a plan for the long run, or from the next issue?'],
  items: [
    item('The analyst takes share capital, reserves and loans straight from the last balance sheet.', 'book', 'market', 'A balance sheet shows recorded amounts.'),
    item('A family company that is not listed has no share prices, so its accountant uses the amounts in its ledger.', 'book', 'target', 'Without a price, recorded amounts are what is at hand.'),
    item('Debentures that sell at ₹ 88 are counted at ₹ 100 each, and shares at the capital and reserves in the accounts.', 'book', 'market', 'Both figures ignore today’s prices.'),
    item('Shares are counted at number × today’s price, and nothing is added for reserves.', 'market', 'book', 'The price covers the claim on reserves.'),
    item('Debentures are counted at the ₹ 92 at which they were last sold on the exchange.', 'market', 'book', 'The figure is a price, and not a recorded amount.'),
    item('The value of the shares is found from yesterday’s closing price and then divided between capital and reserves.', 'market', 'book', 'The sum divided comes from a price.'),
    item('The board has decided that one rupee in three should be debt over the years, though today it is one in five. It uses one in three.', 'target', 'marginal', 'The mix used is the one that the board wants to keep.'),
    item('A company issued many shares last month and will bring its debt back to 40% over time. It weights debt at 40%.', 'target', 'book', 'The mix of the day is passing, so the lasting one is used.'),
    item('Weights are set by the mix at which the board believes the average cost is lowest, and to which it will move.', 'target', 'market', 'It is a mix aimed at, and not the one in place.'),
    item('For its new plant, a company will raise ₹ 60 crore by a loan and ₹ 40 crore by shares. It uses 60% and 40%.', 'marginal', 'target', 'The mix is that of this one round of finance.'),
    item('The cost of the next ₹ 5 crore is worked out from the sources that will supply that ₹ 5 crore.', 'marginal', 'market', 'Only the new money counts.'),
    item('Past capital is left out altogether. The weights are the parts of the funds that are about to be raised.', 'marginal', 'book', 'The figures look at what is to be raised.'),
  ],
});

type Move = 'up' | 'down' | 'none' | 'open';
const whatMoves = classifyTemplate<Move>({
  id: 'F17.what-moves-the-average',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    up: { label: 'It rises', means: 'The average rises when a source costs more, or when a dearer source gains weight.' },
    down: { label: 'It falls', means: 'The average falls when a source costs less, or when a cheaper source gains weight.' },
    none: { label: 'It stays the same', means: 'This is right when neither a cost nor a weight has changed.' },
    open: { label: 'It may rise or fall', means: 'This is right when two effects pull in opposite directions and their sizes are not known.' },
  },
  ask: 'What happens to the company’s weighted average cost of capital?',
  hints: ['Which costs change, and which weights?'],
  conventions: ['The company has taxable profits, and uses market value weights and after-tax costs. Nothing changes but what the case says.'],
  items: [
    item('A company with loans and shares sees the income tax rate go up. Lenders and shareholders ask for what they asked before.', 'down', 'up', 'Interest now saves more tax, so debt costs less.'),
    item('A company with loans and shares sees the income tax rate come down. Lenders and shareholders ask for what they asked before.', 'up', 'down', 'Interest now saves less tax, so debt costs more.'),
    item('A company has only equity. The income tax rate goes up, and shareholders ask for the same return as before.', 'none', 'down', 'There is no interest to save tax on.'),
    item('Interest rates and the returns that shareholders ask for both rise throughout the market.', 'up', 'open', 'Every source costs more.'),
    item('The company moves into a much riskier trade. Lenders and shareholders notice.', 'up', 'none', 'Both ask for a higher return.'),
    item('Bonus shares are issued. The price of a share falls in proportion.', 'none', 'up', 'The value of all the shares together is the same, and so is what shareholders ask for.'),
    item('Land is written up in the books. The market knew its worth already.', 'none', 'down', 'Only book values change, and the weights are market values.'),
    item('A loan at 7% after tax is repaid out of an issue of shares, which cost 15%. The two rates themselves do not move.', 'up', 'none', 'A dearer source takes the place of a cheaper one.'),
    item('Some shares are bought back with a loan. Shareholders and lenders both ask for more than before.', 'open', 'down', 'Cheap debt gains weight, but every source now costs more.'),
    item('Investors come to see the company as safer. Lenders and shareholders both accept a lower return. The mix is kept as it was.', 'down', 'none', 'Every source costs less.'),
    item('The income tax rate goes up, and at the same time shareholders ask for a higher return.', 'open', 'down', 'Debt costs less after tax, and equity costs more.'),
    item('Each share of ₹ 10 is split into five shares of ₹ 2.', 'none', 'down', 'Five new shares are worth what one old share was, so no weight changes.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const ADVICE: Scene[] = [
  {
    stem: 'A maker of soap, with an average cost of capital of 12%, may buy a gold mine. The mine should earn 15%. Companies that only mine gold have an average cost of 18%. What should the soap maker do?',
    correct: 'Refuse, as the risk of a mine calls for 18%',
    wrong: [wrong('Accept, as 15% is above its own cost of 12%', 'Used the hurdle of a different business.', 'The rate of 12% fits the risk of soap. Investors ask for 18% for the risk of a mine.', true), wrong('Accept, as 15% is the average of 12% and 18%', 'Averaged two hurdles.', 'The project is a mine, and all of its risk is that of a mine.'), wrong('Refuse, as a company may not leave its own trade', 'Brought in a rule that does not exist here.', 'The return decides, set against the right hurdle.')],
    why: 'A hurdle belongs to the risk of the project, and not to the company that happens to own it.',
  },
  {
    stem: 'The shares of Aravalli Ltd sell at eight times their book value. Its analyst uses book values as weights. How will the average cost of capital most likely come out?',
    correct: 'Too low, as equity gets too small a weight',
    wrong: [wrong('Too high, as equity gets too large a weight', 'Turned the effect round.', 'At book values, equity counts for an eighth of what it is worth.', true), wrong('Right, as cost does not depend on the weights', 'Left the weights out of account.', 'The average depends on both the costs and the weights.'), wrong('Too low, as reserves are left out of the books', 'Misread the balance sheet.', 'Reserves are in the books. It is the market value above them that is missing.')],
    why: 'Equity is the dearest source, and book values make it look small.',
  },
  {
    stem: 'A company discounts the after-tax cash flows of a plant at an average cost worked with interest before tax. What is the effect?',
    correct: 'NPV comes out too low, as the rate is too high',
    wrong: [wrong('NPV comes out too high, as the rate is too low', 'Turned the effect round.', 'Before-tax interest is higher than after-tax interest.', true), wrong('NPV is right, as tax is in the cash flows already', 'Thought tax was needed only once.', 'The tax on profit is in the flows. The tax saved by interest belongs in the rate.'), wrong('NPV comes out too low, as tax is taken off twice', 'Gave the wrong reason.', 'Nothing is taken off twice. The saving on interest is left out altogether.')],
    why: 'The saving of tax on interest is not in the cash flows of the project. It is counted by using the after-tax cost of debt.',
  },
  {
    stem: 'Chenab Ltd has an average cost of capital of 12%. It has used up this year’s retained earnings, and money for one more project would cost 13.5%. The project earns 12.8% and has the usual risk. What should be done?',
    correct: 'Leave it, as its money costs more than it earns',
    wrong: [wrong('Take it, as it earns more than the average of 12%', 'Used the cost of the money already raised.', 'That money is in use. The project needs new money at 13.5%.', true), wrong('Take it, as the gap to 13.5% is less than one point', 'Let a small loss pass.', 'The gap of 0.7 points is still a loss of value.'), wrong('Leave it, as no project should follow the best ones', 'Gave a reason that proves nothing.', 'A later project may well be worth taking if it earns what its money costs.')],
    why: 'What counts for a new project is the marginal cost.',
  },
  {
    stem: 'A trading company keeps an overdraft for six weeks each year, before the festival season. Its accountant asks whether this overdraft belongs in the average cost of capital used for long-term projects. What is the usual answer?',
    correct: 'No, as it does not finance long-term assets',
    wrong: [wrong('Yes, as every liability must be in the average', 'Took in all that is owed.', 'The average is for the money that stands behind long-term assets.', true), wrong('Yes, as it lowers the average at no cost', 'Took it for free money.', 'An overdraft carries interest, and a wish for a low rate is no reason.'), wrong('No, as interest on it does not save tax', 'Gave a wrong reason.', 'Interest on an overdraft for the business does save tax.')],
    why: 'It comes and goes with stock and debtors. Short-term debt that is always there is another matter, and many analysts count it.',
  },
  {
    stem: 'Damodar Ltd aims at 40% debt. It has just issued shares for a large plant, so debt has dropped to 22% for some months. Which weight should debt have in the hurdle for the next ten years?',
    correct: '40%, as this is the mix it will return to',
    wrong: [wrong('22%, as this is the mix on the day of the sum', 'Used a passing mix for a lasting purpose.', 'The mix is off its target for a few months only.', true), wrong('31%, as this is halfway between the two', 'Averaged a target with a passing figure.', 'The company neither has this mix nor aims at it.'), wrong('Nil, as the plant was paid for by new shares', 'Tied the rate to one source.', 'The mix of the company as a whole stands behind all its projects.')],
    why: 'The hurdle is for the long run, so target weights serve best.',
  },
  {
    stem: 'A company has two divisions: city buses, with steady income, and film making. It applies its average cost of 13% to the projects of both. What is likely to happen over the years?',
    correct: 'It takes on too many films and too few buses',
    wrong: [wrong('It takes on too many buses and too few films', 'Turned the effect round.', 'For films the hurdle of 13% is too easy, and for buses it is too hard.', true), wrong('The mix is right, as 13% is the average of both', 'Trusted the average for each part.', 'An average may fit neither of the parts that it is made of.'), wrong('Both are refused, as 13% is too high a hurdle', 'Took one rate as too high for all.', 'It is lower than the risk of films calls for.')],
    why: 'One hurdle lets in risky projects that earn too little, and shuts out safe ones that earn enough.',
  },
  {
    stem: 'Hooghly Ltd is not listed. It wants market value weights for its average cost of capital. What is a sensible way to get them?',
    correct: 'Take the usual mix, at market values, of like listed companies',
    wrong: [wrong('Take the face value of its own shares as their market value', 'Took a printed figure for a price.', 'Nobody has agreed to buy or sell at face value.', true), wrong('Leave equity out, as it cannot be given any market value', 'Dropped the main source.', 'Without equity, the result would be only the cost of debt.'), wrong('Give every source the same weight, as no price is known', 'Gave up on the sizes.', 'The sources are hardly ever equal.')],
    why: 'Listed companies in the same trade show how investors value such businesses. Book weights are the other choice, with their weakness stated.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F17.true-statements-on-the-average', conceptId: 'c1', difficulty: 'easy', about: 'the weighted average cost of capital', facts: AVERAGE_FACTS, hints: ['Think of a mix of two sources, one cheap and one dear.'] }),
    whichWeights,
    matchTemplate({
      id: 'F17.match-terms',
      conceptId: 'c5',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      hints: ['Which of them are costs, which are weights and which are sums of money?'],
      pairs: [
        ['Specific cost', 'What one source costs, taken alone'],
        ['Overall cost', 'What all sources cost together, by weight'],
        ['Marginal cost', 'What the next rupee of new money costs'],
        ['Break point', 'Total raised when a cheaper part runs out'],
        ['Book value weights', 'Shares of the total in the accounts'],
        ['Market value weights', 'Shares of the total at today’s prices'],
        ['Target weights', 'Shares of the total that the board aims at'],
        ['Hurdle rate', 'Least return that a project must promise'],
        ['Optimal capital structure', 'The mix at which the overall cost is lowest'],
      ],
    }),
    statementsTemplate({ id: 'F17.three-statements-on-weights', conceptId: 'c4', difficulty: 'medium', about: 'the weights used in the average', facts: WEIGHT_FACTS, hints: ['What does a buyer of a share pay for?'] }),
    whatMoves,
    sceneTemplate({ id: 'F17.advice-on-the-hurdle', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which risk, which date and which side of tax does the rate belong to?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F17.tf-marginal-cost', conceptId: 'c5', difficulty: 'medium', facts: MARGINAL_FACTS, hints: ['Think of the next rupee, and not of the rupees already raised.'] }),
];

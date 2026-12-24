/** A63 word templates: qualifying assets, borrowing costs, specific and general loans, start, stop and pause, exchange differences, Ind AS 23. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: qualifying assets, borrowing costs

type Kind = 'yes' | 'ready' | 'quick' | 'money';
const KINDS = {
  yes: { label: 'It is a qualifying asset', means: 'Such an asset takes a substantial period to get ready for use or sale, ordinarily twelve months.' },
  ready: { label: 'Not qualifying: it was ready when acquired', means: 'Nothing remains to be done to an asset that is ready for use when it is bought.' },
  quick: { label: 'Not qualifying: it is made in a short time', means: 'Goods made again and again in large numbers over a short period do not qualify.' },
  money: { label: 'Not qualifying: it is a financial investment', means: 'Shares, deposits and debentures are bought, and not built.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('A dam that a power company will build over three years.', 'yes', 'quick', 'It takes years to get ready for its intended use.', 'A dam that takes three years to build'),
  item('Whisky that has to mature in casks for eight years before it can be sold.', 'yes', 'quick', 'This inventory needs a substantial period before it is ready for sale.', 'Whisky that matures for eight years'),
  item('An office block that the company is putting up over twenty months, to be let out.', 'yes', 'money', 'An investment property under construction can be a qualifying asset.', 'An office block to be let, twenty months in building'),
  item('A steel plant with several processes in line, built over thirty months.', 'yes', 'ready', 'It takes a substantial period, and it can be used only when the whole is ready.', 'A steel plant built over thirty months'),
  item('A delivery van bought from a dealer and driven away the same day.', 'ready', 'yes', 'It could be used on the day it was bought.', 'A delivery van bought from a dealer'),
  item('A finished flat bought for use as an office.', 'ready', 'yes', 'It was ready for use when it was acquired.', 'A finished flat bought as an office'),
  item('A second-hand ship bought in working order.', 'ready', 'yes', 'It can sail at once. Its price does not make it a qualifying asset.', 'A second-hand ship in working order'),
  item('Biscuits that a factory bakes and packs every day.', 'quick', 'yes', 'They are produced in large quantities, again and again, in a short time.', 'Biscuits baked every day'),
  item('Standard electric fans, assembled within a day in large numbers.', 'quick', 'yes', 'Routine production over a short period does not qualify.', 'Electric fans assembled in a day'),
  item('School notebooks printed in large batches, each finished in two days.', 'quick', 'ready', 'Routine production over a short period does not qualify.', 'Notebooks printed in two days'),
  item('Shares of another company, bought with a bank loan.', 'money', 'yes', 'An investment in shares is not a qualifying asset, however long it is held.', 'Shares of another company'),
  item('A five-year deposit with a bank.', 'money', 'yes', 'A deposit is not being made ready for use or sale.', 'A five-year bank deposit'),
  item('Debentures of a listed company, to be held until they are repaid.', 'money', 'ready', 'Investments other than investment properties do not qualify.', 'Debentures of a listed company'),
];

const COSTS: Fact[] = [
  fact('Commitment charges on a bank loan are borrowing costs.', 'Commitment charges on a bank loan are a cost of administration, not a borrowing cost.', 'They are paid in order to have the loan at hand.'),
  fact('Fees for arranging a loan are borrowing costs as they are amortised.', 'Fees for arranging a loan are never borrowing costs.', 'Ancillary costs of a borrowing are included, spread over its term.'),
  fact('Discount on debentures is a borrowing cost as it is amortised.', 'Discount on debentures is a loss of capital, and not a borrowing cost.', 'It is a part of the price of borrowing, borne over the term.'),
  fact('Dividend on equity shares is not a borrowing cost.', 'Dividend on equity shares is a borrowing cost if the money went into a building.', 'AS 16 does not deal with the cost of owners’ equity.'),
  fact('Finance charges on an asset taken under a finance lease are borrowing costs.', 'Finance charges on an asset taken under a finance lease are rent, and not borrowing costs.', 'The lease is in substance a way of borrowing to buy.'),
  fact('Borrowing costs that cannot be tied to a qualifying asset are an expense of the period.', 'Borrowing costs that cannot be tied to a qualifying asset are carried forward.', 'Only costs directly attributable to such an asset are capitalised.'),
  fact('Capitalising is required, and not optional, when AS 16 is met.', 'Capitalising is a choice of the company, even when AS 16 is met.', 'The standard says that such costs should be capitalised.'),
  fact('A period of twelve months is ordinarily taken as a substantial period.', 'A period of three months is ordinarily taken as a substantial period.', 'A shorter or longer period can be justified on the facts of a case.'),
];

const TERMS: [string, string][] = [
  ['Qualifying asset', 'Asset that needs a substantial period to get ready for use or sale'],
  ['Borrowing costs', 'Interest and other costs incurred in connection with borrowed funds'],
  ['Specific borrowing', 'Loan taken for one particular asset'],
  ['General borrowings', 'Loans taken for the business as a whole'],
  ['Capitalisation rate', 'Weighted average cost of the loans that are not tied to a particular asset'],
  ['Commencement', 'Point at which spending, borrowing costs and work are all present'],
  ['Suspension', 'Pause in capitalising while active work is broken off for long'],
  ['Cessation', 'Point at which substantially all work on the asset is complete'],
  ['Temporary investment', 'Use of borrowed money for a while, until it is spent on the asset'],
];

// ---------------------------------------------------------------- c2, c3: how much

const AMOUNT: Fact[] = [
  fact('Income from investing a specific loan for a time is deducted from its interest.', 'Income from investing a specific loan for a time is shown as other income.', 'The amount capitalised is the actual cost of that loan less this income.'),
  fact('With general borrowings, a capitalisation rate is applied to the expenditure on the asset.', 'With general borrowings, all the interest of the year is capitalised.', 'Only the expenditure on the qualifying asset attracts interest.'),
  fact('The capitalisation rate leaves out loans taken for one particular qualifying asset.', 'The capitalisation rate includes loans taken for one particular qualifying asset.', 'Such loans are dealt with by their own actual cost.'),
  fact('Borrowing costs capitalised in a period cannot exceed those incurred in it.', 'Borrowing costs capitalised in a period may exceed those incurred in it.', 'An asset cannot take in interest that nobody has paid or owes.'),
  fact('A progress payment received from a customer reduces the expenditure that attracts interest.', 'A progress payment received from a customer has no effect on the interest capitalised.', 'That part of the cost is no longer financed by the company’s loans.'),
  fact('A government grant received for the asset reduces the expenditure that attracts interest.', 'A government grant received for the asset raises the expenditure that attracts interest.', 'The company needs to borrow only for the rest.'),
  fact('An unpaid bill on which no interest runs is not yet expenditure for this purpose.', 'An unpaid bill on which no interest runs counts as expenditure for this purpose.', 'Expenditure means cash paid, assets handed over, or a liability that bears interest.'),
  fact('Interest capitalised in earlier years is part of the amount to which the rate is applied.', 'Interest capitalised in earlier years is left out of the amount to which the rate is applied.', 'It has become a part of the cost that the company has to finance.'),
  fact('An asset whose cost, with interest, exceeds what can be recovered from it is written down.', 'An asset whose cost, with interest, exceeds what can be recovered from it stays at full cost.', 'AS 16 leaves the amount of the write-down to other standards, such as the one on impairment.'),
  fact('The weights in the capitalisation rate are the amounts and periods of the loans.', 'The capitalisation rate is the simple average of the rates of interest.', 'A large loan counts for more than a small one.'),
];

// ---------------------------------------------------------------- c4: start, pause, stop

const TIMING: Scene[] = [
  {
    stem: 'A company borrows in April to build a warehouse. It buys the land in June. Architects begin on plans and permits in August, and builders start in November. The loan has borne interest from April. From when is interest capitalised?',
    correct: 'From August, when plans and permits are begun',
    wrong: [
      err('From April, when the loan was taken', 'Looked at the loan only.', 'Expenditure and activity are needed as well.', true),
      err('From June, when money was spent on land', 'Left out the test of activity.', 'Merely holding land, with no development going on, does not qualify.'),
      err('From November, when the builders came', 'Took physical work as the only activity.', 'Technical and administrative work before building counts too.'),
    ],
    why: 'Three things are needed together: expenditure, borrowing costs and activity to prepare the asset. All three are present from August.',
  },
  {
    stem: 'Work on a hotel stops for seven months because partners in the company quarrel. The loan goes on bearing interest. What happens to the interest of these seven months?',
    correct: 'It is charged to the statement of profit and loss',
    wrong: [
      err('It is added to the cost of the hotel', 'Went on capitalising through a long break.', 'Active development has been interrupted for an extended period.', true),
      err('It is carried forward until work starts again', 'Deferred the cost.', 'It is a cost of holding a half-built asset, and is an expense now.'),
      err('It is recovered from the partners in the accounts', 'Looked for someone to blame.', 'The standard asks only whether work is going on.'),
    ],
    why: 'A long break in active work suspends capitalisation. The interest is then a cost of holding a half-built hotel.',
  },
  {
    stem: 'A bridge is being built over a river. In each rainy season the water is too high for work during three months, as is common in that region. What happens to the interest of these months?',
    correct: 'It is capitalised, as the wait is part of building there',
    wrong: [
      err('It is an expense, as no work is done in these months', 'Treated every break alike.', 'A temporary delay that is a necessary part of the process does not stop capitalising.', true),
      err('Half of it is capitalised, and half is an expense', 'Looked for a middle way.', 'The standard draws no such line.'),
      err('It is capitalised only if the bridge is finished in time', 'Added a condition.', 'The date of completion does not decide this question.'),
    ],
    why: 'High water that is common in the building period of the region is a necessary delay. Capitalisation goes on.',
  },
  {
    stem: 'A factory building is complete in all but the colour of a few walls, which the tenant will choose. Is interest still capitalised while the tenant makes up its mind?',
    correct: 'No, as substantially all the work is complete',
    wrong: [
      err('Yes, until the tenant has moved into the building', 'Waited for actual use.', 'Being ready for use is the test, and not being in use.', true),
      err('Yes, until the last wall has been painted', 'Waited for the last touch.', 'Minor decoration to the user’s wish does not keep the period open.'),
      err('No, as interest is never capitalised on a building to be let', 'Took let property as not qualifying.', 'Investment property can be a qualifying asset.'),
    ],
    why: 'Capitalisation ceases when substantially all the activities are complete. Small changes to suit a user do not matter.',
  },
  {
    stem: 'A business park has five buildings. Each can be used by itself. The first is ready in June and the others next year. What about the interest on the first building after June?',
    correct: 'It is an expense, as that building can be used alone',
    wrong: [
      err('It is capitalised until all five buildings are ready', 'Took the park as one asset.', 'A part that can be used while work goes on elsewhere is judged by itself.', true),
      err('It is capitalised until the first tenant comes in', 'Waited for actual use.', 'Ready for use is enough.'),
      err('It is added to the cost of the other four buildings', 'Shifted the cost.', 'Money sunk in the first building does not finance the others.'),
    ],
    why: 'When parts are completed one by one and each can be used, capitalisation stops for each part as it is complete.',
  },
  {
    stem: 'A steel mill is built in five sections, through which the metal passes in order. The first section is ready in June and the last a year later. When does capitalisation stop for the first section?',
    correct: 'A year later, when the whole mill can be used',
    wrong: [
      err('In June, when the first section is complete', 'Used the rule for a business park.', 'This section is of no use until the others are ready.', true),
      err('In June, for one-fifth of all the interest', 'Shared it by the number of sections.', 'No section can be used alone, so none is ready.'),
      err('When the mill has earned back its interest', 'Looked at earnings.', 'Earnings after completion have no bearing on this.'),
    ],
    why: 'Metal has to pass through all five sections, so no section is ready for use until the last one is.',
  },
  {
    stem: 'Work on site stops for five months. In that time engineers redesign the foundation, which the project cannot do without. Is interest of these months capitalised?',
    correct: 'Yes, as substantial technical work is going on',
    wrong: [
      err('No, as nothing is being built on the site', 'Looked only at the site.', 'Technical and administrative work counts as activity.', true),
      err('No, as five months is an extended period', 'Looked only at the length.', 'Length matters when active development is interrupted. Here it goes on.'),
      err('Only if the engineers are employees', 'Added a condition.', 'Who does the work does not matter.'),
    ],
    why: 'Capitalisation is not normally suspended while substantial technical and administrative work is being carried out.',
  },
  {
    stem: 'A company bought a plot with a loan and will decide next year what to build on it. How is the interest of this year treated?',
    correct: 'As an expense, as nothing is being done to the land',
    wrong: [
      err('As a cost of the land, since a loan was taken to buy it', 'Tied interest to the purchase.', 'The land was ready when acquired, and no development is going on.', true),
      err('As a cost of the building that will be put up later', 'Looked to the future.', 'Activity on the asset has to be in progress.'),
      err('As an asset, until the company makes its decision', 'Deferred the cost.', 'It does not meet the tests, so it is an expense.'),
    ],
    why: 'Interest while land is held without any associated development activity does not qualify for capitalisation.',
  },
];

const PERIOD: Fact[] = [
  fact('Capitalising starts only when expenditure, borrowing costs and activity are all present.', 'Capitalising starts as soon as any one of expenditure, borrowing costs and activity is present.', 'With one of the three missing, no interest belongs to the asset yet.'),
  fact('Work on plans and permits before building counts as activity.', 'Only physical building counts as activity.', 'Technical and administrative work before construction is included.'),
  fact('Interest is not capitalised while land is held without any development.', 'Interest is capitalised for as long as land is held for a future building.', 'Holding by itself changes nothing in the asset.'),
  fact('Interest on wine that is maturing is still capitalised.', 'Interest on wine that is maturing is an expense, as nobody works on it.', 'The wait is a necessary part of getting it ready for sale.'),
  fact('Interest is an expense while a dispute stops the work for a long time.', 'Interest is capitalised even while a dispute stops the work for a long time.', 'Capitalising is suspended when active development is interrupted for an extended period.'),
  fact('Capitalising ends when substantially all the work is complete.', 'Capitalising ends when the asset is first put to use.', 'An asset may be ready long before anyone uses it.'),
  fact('Routine office work after building is complete does not prolong capitalising.', 'Routine office work after building is complete prolongs capitalising.', 'The asset is normally ready when physical construction is complete.'),
];

// ---------------------------------------------------------------- c5: exchange differences

const EXCHANGE: Fact[] = [
  fact('An exchange loss on principal is borrowing cost only up to the interest saved by borrowing abroad.', 'An exchange loss on principal is borrowing cost in full, whatever its size.', 'The limit is local interest less foreign interest.'),
  fact('The part of the exchange loss above the limit is dealt with under AS 11.', 'The part of the exchange loss above the limit is added to the asset under AS 16.', 'It is no longer an adjustment to interest.'),
  fact('Local interest is found at the rate at which the company could have borrowed at home.', 'Local interest is found at the bank rate fixed by the Reserve Bank.', 'It is the rate for the same company, had it not borrowed abroad.'),
  fact('If the exchange loss is less than the interest saved, all of it is borrowing cost.', 'If the exchange loss is less than the interest saved, none of it is borrowing cost.', 'It is within the limit.'),
  fact('A company that applies the option of AS 11 for long-term items does not apply this limit.', 'A company that applies the option of AS 11 for long-term items has to apply this limit as well.', 'The Ministry of Corporate Affairs settled this in a circular of 9 August 2012. The difference then goes by the option.'),
  fact('With an exchange loss above the limit, total borrowing cost equals the local interest.', 'With an exchange loss above the limit, total borrowing cost equals the foreign interest alone.', 'Foreign interest and the interest saved add up to the local interest.'),
];

// ---------------------------------------------------------------- c6: disclosure, Ind AS 23

const COMPARE: Fact[] = [
  fact('Ind AS 23 asks for the capitalisation rate to be disclosed, and AS 16 does not.', 'AS 16 asks for the capitalisation rate to be disclosed, and Ind AS 23 does not.', 'Under AS 16 the policy and the amount capitalised are enough.'),
  fact('Ind AS 23 describes interest by the effective interest method of Ind AS 109.', 'AS 16 describes interest by the effective interest method of Ind AS 109.', 'AS 16 has another way: it lists interest, discounts, premiums and ancillary costs one by one.'),
  fact('Ind AS 23 need not be applied to a qualifying asset carried at fair value.', 'Ind AS 23 must be applied to a qualifying asset carried at fair value.', 'Its amount would not be affected by the interest added to it.'),
  fact('AS 16 names twelve months as ordinarily substantial. Ind AS 23 names no number of months.', 'Ind AS 23 names twelve months as ordinarily substantial. AS 16 names no number of months.', 'The guidance on twelve months stands in the explanation to AS 16.'),
  fact('Both AS 16 and Ind AS 23 require interest on a qualifying asset to be capitalised.', 'Ind AS 23 leaves the choice between capitalising and expensing to the company.', 'The main principle is the same.'),
  fact('Under Ind AS 23, a specific loan still unpaid when its asset is ready joins the general loans.', 'Under Ind AS 23, a specific loan still unpaid when its asset is ready is left out of all working.', 'It then finances the business as a whole, and enters the capitalisation rate.'),
  fact('AS 16 asks for disclosure of the policy and of the amount capitalised in the period.', 'AS 16 asks for disclosure of the policy alone.', 'Readers need to know how much interest has been kept out of expense.'),
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A63.qualifying-or-not', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'Is this a qualifying asset under AS 16?', hints: ['How long does it take to get ready for use or sale? Is it ready already?'] }),
  pickTemplate({
    id: 'A63.pick-by-kind', conceptId: 'c1', difficulty: 'medium', cats: KINDS, items: KIND_ITEMS,
    asks: { yes: 'Which of these is a **qualifying asset** under AS 16?', ready: 'Which of these does not qualify because it was **ready when acquired**?', quick: 'Which of these does not qualify because it is **made in a short time**, again and again?', money: 'Which of these does not qualify because it is a **financial investment**?' },
    hints: ['Ask of each: is there a long wait before it can be used or sold?'],
  }),
  factTemplate({ id: 'A63.true-borrowing-costs', conceptId: 'c1', difficulty: 'easy', about: 'borrowing costs under AS 16', facts: COSTS, hints: ['Everything that is paid for the use of borrowed money belongs here. What owners get does not.'] }),
  factTemplate({ id: 'A63.true-amounts', conceptId: 'c3', difficulty: 'medium', about: 'the amount of borrowing cost to be capitalised', facts: AMOUNT, hints: ['Specific loans go by their own cost. General loans go by a rate.'] }),
  sceneTemplate({ id: 'A63.start-pause-stop', conceptId: 'c4', difficulty: 'medium', scenes: TIMING, hints: ['Is the asset being made ready during this time, or is the wait a necessary part of it?'] }),
  statementsTemplate({ id: 'A63.statements-period', conceptId: 'c4', difficulty: 'complex', about: 'the period of capitalising under AS 16', facts: PERIOD, hints: ['Three things to start, a long idle break to pause, and substantial completion to stop.'] }),
  matchTemplate({ id: 'A63.match-terms', conceptId: 'c2', difficulty: 'easy', intro: 'Match each term of AS 16 with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  factTemplate({ id: 'A63.true-exchange-differences', conceptId: 'c5', difficulty: 'medium', about: 'AS 16 and the exchange loss on a foreign loan', facts: EXCHANGE, hints: ['What did the company save in interest by borrowing abroad?'] }),
  factTemplate({ id: 'A63.compared-with-ind-as', conceptId: 'c6', difficulty: 'complex', about: 'AS 16 and Ind AS 23', facts: COMPARE, hints: ['The main principle is the same. The points of difference are in the details.'] }),
  tfTemplate({ id: 'A63.tf-ind-as', conceptId: 'c6', difficulty: 'easy', facts: COMPARE, hints: ['Which of the two standards does the statement speak of?'] }),
].map((t) => twoMarks(t as Template));

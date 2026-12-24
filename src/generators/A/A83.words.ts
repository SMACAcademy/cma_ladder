/** A83 word templates: status and qualities of the Conceptual Framework, elements, measures, and the features and notes under Ind AS 1. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

const TERMS: [string, string][] = [
  ['Relevance', 'Information can make a difference to a decision'],
  ['Faithful representation', 'Complete, neutral and free from error'],
  ['Verifiability', 'Informed people could agree that a picture is fair'],
  ['Timeliness', 'Information comes while it can still influence a decision'],
  ['Asset', 'A present economic resource, controlled as a result of past events'],
  ['Liability', 'A present duty to hand over an economic resource, from past events'],
  ['Equity', 'What is left of the assets after deducting all liabilities'],
  ['Fulfilment value', 'Present value of what a company expects to pay to meet a liability'],
  ['Going concern', 'The assumption that a company will carry on for the foreseeable future'],
  ['Offsetting', 'Showing an asset and a liability as one net sum'],
];

// ---------------------------------------------------------------- c1: purpose and status

const FRAME: Fact[] = [
  fact('The Conceptual Framework is not an Ind AS.', 'The Conceptual Framework is an Ind AS like the others.', 'It describes aims and ideas, and sets no rule for a single item.'),
  fact('If an Ind AS and the Conceptual Framework differ, the Ind AS applies.', 'If an Ind AS and the Conceptual Framework differ, the Conceptual Framework applies.', 'The Framework never overrides a standard.'),
  fact('A company may turn to the Conceptual Framework if no Ind AS covers a case.', 'A company may not use the Conceptual Framework itself, as it is meant for standard setters only.', 'It helps to choose a policy where the standards are silent or leave a choice.'),
  fact('The main users of general purpose reports are investors, lenders and other creditors, present and future.', 'The main users of general purpose reports are the managers of the company.', 'Managers can get what they need from inside the company.'),
  fact('General purpose reports do not show what a company as a whole is worth.', 'General purpose reports show what a company as a whole is worth.', 'They help users to estimate its worth for themselves.'),
  fact('A reporting entity need not be a legal entity.', 'Only a legal entity can be a reporting entity.', 'It can be a part of a company, or a group of companies.'),
  fact('Financial statements are drawn up from the view of the reporting entity as a whole.', 'Financial statements are drawn up from the view of its largest shareholder.', 'No group of investors or lenders is put first.'),
  fact('A change in the Conceptual Framework does not change any Ind AS by itself.', 'A change in the Conceptual Framework changes every Ind AS at the same time.', 'Each standard is amended by its own procedure.'),
];

// ---------------------------------------------------------------- c2: qualities

type Quality = 'rel' | 'faith' | 'more' | 'other';
const QUALITIES = {
  rel: { label: 'Relevance', means: 'Information is relevant if it can make a difference to a decision.' },
  faith: { label: 'Faithful representation', means: 'It asks for information that is complete, neutral and free from error.' },
  more: { label: 'An enhancing quality', means: 'These are comparability, verifiability, timeliness and understandability.' },
  other: { label: 'No quality, but an assumption or a limit', means: 'Going concern and accrual are assumptions or bases. Cost is a limit on what is reported.' },
} as const;
const QUALITY_ITEMS: Item<Quality>[] = [
  item('Sales by region help a lender to forecast the cash of next year.', 'rel', 'faith', 'The figures have predictive value.'),
  item('The profit of the year shows users whether their forecast was right.', 'rel', 'more', 'The figure has confirmatory value.'),
  item('A tiny item is not shown, as nobody would decide differently because of it.', 'rel', 'other', 'This is materiality, a side of relevance that depends on the company.'),
  item('Bad news is shown as openly as good news.', 'faith', 'more', 'The report is neutral.'),
  item('A sum is called an estimate, and its method and limits are explained.', 'faith', 'rel', 'An estimate is a faithful picture if it is described as one and worked without mistakes.'),
  item('A sale that is really a loan is shown as a loan.', 'faith', 'rel', 'The report shows the substance of a deal, and not only its legal form.'),
  item('A figure comes with all the notes on what it stands for, and nothing is left out.', 'faith', 'more', 'The picture is complete.'),
  item('Like items are treated alike in two companies.', 'more', 'faith', 'This is comparability.'),
  item('Two informed people who check a figure could both agree that it is fair.', 'more', 'faith', 'This is verifiability.'),
  item('The accounts come out in May, and not in December.', 'more', 'rel', 'This is timeliness.'),
  item('A hard matter is put in short and clear words.', 'more', 'faith', 'This is understandability.'),
  item('The company is expected to stay in business.', 'other', 'rel', 'This is the going concern assumption.'),
  item('The benefit of information has to justify what it costs to collect.', 'other', 'more', 'This is the cost constraint.'),
  item('Effects are shown in the period in which they occur, even if cash moves in another.', 'other', 'rel', 'This is the accrual basis.'),
];

// ---------------------------------------------------------------- c3: elements

type Element = 'asset' | 'debt' | 'equity' | 'none';
const ELEMENTS = {
  asset: { label: 'An asset', means: 'It is a present economic resource that the company controls as a result of past events.' },
  debt: { label: 'A liability', means: 'It is a present duty to hand over an economic resource as a result of past events.' },
  equity: { label: 'Equity', means: 'It is a part of what is left for the owners.' },
  none: { label: 'None of the elements so far', means: 'There is no resource that the company controls, no present duty and no claim of the owners.' },
} as const;
const ELEMENT_ITEMS: Item<Element>[] = [
  item('A licence that has been paid for and lets the company run a ferry for ten years', 'asset', 'none', 'The company controls a right that can bring in money.'),
  item('Goods bought on credit that lie in the store', 'asset', 'debt', 'The company controls the goods. That they are unpaid is a separate liability.'),
  item('Money owed by a customer for goods delivered', 'asset', 'equity', 'The company has a right to receive cash.'),
  item('Rent paid in advance for the next six months', 'asset', 'none', 'The company has a right to use the building.'),
  item('The duty to repair goods that were sold with a warranty', 'debt', 'none', 'The sale has created a duty that the company cannot avoid.'),
  item('Money received from a customer for goods not yet delivered', 'debt', 'asset', 'The company owes the goods. The cash itself is an asset.'),
  item('Salaries for March that will be paid in April', 'debt', 'none', 'The staff have done their work, so the pay is owed.'),
  item('Income tax due on the profit of the year', 'debt', 'none', 'The law asks for a payment because of what the company has earned.'),
  item('Money that owners have put in for shares', 'equity', 'debt', 'The company has no duty to pay it back.'),
  item('Profits of earlier years that are kept in the business', 'equity', 'asset', 'They are a claim of the owners, and not a pile of cash.'),
  item('Premium received when shares were issued', 'equity', 'debt', 'It comes from owners, and nothing is owed for it.'),
  item('The skill of staff who may leave at any time', 'none', 'asset', 'The company does not control the people or their skill.'),
  item('A decision of the board to buy a machine next year', 'none', 'debt', 'The board can still change its mind, so nothing is owed.'),
  item('A fall in sales that is expected next year', 'none', 'debt', 'No past event has created a duty.'),
  item('A public road that the lorries of a company use', 'none', 'asset', 'Everybody may use it, so the company does not control it.'),
];

// ---------------------------------------------------------------- c4: measures

type Measure = 'past' | 'fair' | 'use' | 'today';
const MEASURES = {
  past: { label: 'Historical cost', means: 'It starts from the price of the deal that gave rise to the item.' },
  fair: { label: 'Fair value', means: 'It is the price for selling an asset, or for handing over a liability, in the market today.' },
  use: { label: 'Value in use, or fulfilment value', means: 'It is a present value of cash flows, as the company itself expects them.' },
  today: { label: 'Current cost', means: 'It is what a like asset would cost today, with the costs of the deal.' },
} as const;
const MEASURE_ITEMS: Item<Measure>[] = [
  item('What was paid for a machine three years ago, less depreciation', 'past', 'today', 'It goes back to the price of the purchase.'),
  item('A loan at the sum received, with interest added over time', 'past', 'use', 'Amortised cost is a kind of historical cost.'),
  item('The price of listed shares on the stock exchange on the last day', 'fair', 'today', 'It is the price at which market participants would deal.'),
  item('What others in the market would pay for a building, whatever the company plans to do with it', 'fair', 'use', 'It takes the view of the market.'),
  item('The present value of what a mine will bring to its owner until it closes', 'use', 'fair', 'It takes the plans of the company itself.'),
  item('The present value of what a company expects to pay to meet its own warranties', 'use', 'past', 'For a liability this is called fulfilment value.'),
  item('What a used lorry of the same age would cost today, with the costs of buying it', 'today', 'fair', 'It is a price of buying, at today’s date.'),
  item('The price for replacing the goods in the store today, with delivery', 'today', 'past', 'It is an entry price at today’s date.'),
];

// ---------------------------------------------------------------- c6: general features

const FEATURES: Fact[] = [
  fact('A company that follows Ind AS has to say so in the notes without reserve.', 'A company may say that it follows Ind AS if it meets most of the requirements.', 'The statement may be made only if all requirements are met.'),
  fact('A wrong accounting policy cannot be put right by a note.', 'A wrong accounting policy is acceptable if a note explains it.', 'The figures themselves have to follow the standards.'),
  fact('Management looks at least twelve months ahead when it judges going concern.', 'Management looks at the past year only when it judges going concern.', 'The period runs from the last day of the year, and it may be longer.'),
  fact('An allowance for doubtful debts is no offsetting.', 'An allowance for doubtful debts breaks the rule against offsetting.', 'It measures the receivables at what is expected to come in.'),
  fact('Accounts under Ind AS 1 are presented at least once a year.', 'Accounts under Ind AS 1 may cover two years at once to save costs.', 'If the year-end is moved, the company gives the reason, and says that the figures are not fully comparable.'),
  fact('The accounts give figures of the year before next to those of the year.', 'Figures of the year before are given only if a user asks for them.', 'The least is two of each statement, with notes.'),
  fact('No item may be shown as extraordinary under Ind AS 1.', 'Losses through a flood are shown as extraordinary items under Ind AS 1.', 'This holds for the statement of profit and loss and for the notes.'),
  fact('Ind AS 1 shows expenses by their nature.', 'Ind AS 1 lets a company in India show expenses by function in place of their nature.', 'The Indian text has taken out the choice of a layout by function.'),
  fact('Profit or loss and other comprehensive income stand in one statement in India.', 'A company in India may show other comprehensive income in a separate statement of its own.', 'Ind AS 1 asks for a single statement with two sections.'),
  fact('A third balance sheet may be needed if a policy is changed for past years.', 'A third balance sheet is needed in every set of accounts.', 'It is dated at the start of the year before, and is given if the change has a material effect on it.'),
];

// ---------------------------------------------------------------- c8: notes

const NOTES: Fact[] = [
  fact('Ind AS 1 asks for information on material accounting policies.', 'Ind AS 1 asks for a description of every accounting policy.', 'Policies on immaterial matters need not be described.'),
  fact('A policy on a small sum can still be material because of the nature of the deal.', 'A policy on a small sum is never material.', 'Size is not the only test.'),
  fact('A policy chosen from two that an Ind AS allows is likely to be material if the item is.', 'A policy chosen from two that an Ind AS allows need never be described.', 'Users need to know which of the two was taken.'),
  fact('Words that only repeat a standard are less useful than words about the company itself.', 'A policy note is best if it copies the text of the standard.', 'Users want to know how the company applied the rule to its own case.'),
  fact('Immaterial policy information may be given if it does not hide what is material.', 'Immaterial policy information is forbidden in the notes.', 'Too much detail can bury what counts.'),
  fact('The judgements with the greatest effect on the figures are disclosed.', 'The judgements of management are kept secret.', 'An example is the judgement that a company controls another one.'),
  fact('Major sources of uncertainty in estimates for the next year are disclosed.', 'Uncertainty in estimates is disclosed only if a loss has already occurred.', 'Users learn which assets and liabilities may change materially within the next year.'),
  fact('Ind AS 118 takes the place of Ind AS 1 for years that begin on or after 1 April 2027.', 'Ind AS 118 has already taken the place of Ind AS 1 for the year 2026-27.', 'Accounts for 2026-27 still follow Ind AS 1.'),
];

// ---------------------------------------------------------------- cases

const SCENES: Scene[] = [
  {
    stem: 'A company under Ind AS makes a deal that no Ind AS deals with. Other standards have no rule for similar matters. Where does it look first for a policy?',
    correct: 'In the definitions and ideas of the Conceptual Framework',
    wrong: [
      err('In the policy that gives the highest profit this year', 'Let the result choose the policy.', 'A policy has to give relevant and reliable information.', true),
      err('Nowhere, as it may leave the deal out of the accounts', 'Took a gap in the rules for a permission.', 'The deal has changed its assets or liabilities, so it is shown.'),
      err('In the policy that its competitors would like it to use', 'Let others choose the policy.', 'Accepted practice may help later on, but it is not the first place to look.'),
    ],
    why: 'Similar rules in other Ind AS come first. Without them the company uses the definitions, the tests for recognition and the ideas on measurement of the Framework.',
  },
  {
    stem: 'The directors found a rule in an Ind AS that seems to go against an idea in the Conceptual Framework. They want to follow the Framework. What is right?',
    correct: 'The Ind AS is followed',
    wrong: [
      err('The Conceptual Framework is followed, as it stands above all standards', 'Put the Framework above the standards.', 'Nothing in it overrides an Ind AS.', true),
      err('The company may choose, if it tells its users', 'Took a duty for a choice.', 'A note does not put a wrong policy right.'),
      err('Neither is followed until the regulator decides', 'Waited for an answer that the rules give.', 'The status of the Framework is clear.'),
    ],
    why: 'The Conceptual Framework is not an Ind AS and does not override one. Some standards depart from it on purpose.',
  },
  {
    stem: 'A company makes its provision for a claim ₹ 30,00,000 higher than its best estimate. “We are being prudent”, says its chief executive. What does the Conceptual Framework say to this?',
    correct: 'It is not neutral, as liabilities are overstated on purpose',
    wrong: [
      err('It is right, as prudence asks for the highest figure', 'Took prudence for pessimism.', 'Prudence means care under uncertainty. It does not allow liabilities to be overstated.', true),
      err('It is right, as profit will be higher in a later year', 'Moved profit from one year to another.', 'That is just the harm that such a provision does.'),
      err('It does not matter, as provisions are only estimates', 'Took an estimate for a free choice.', 'An estimate has to be made without bias.'),
    ],
    why: 'Prudence supports neutrality. Assets and income are not overstated, and liabilities and expenses are not understated. The reverse is not allowed either.',
  },
  {
    stem: 'A company under Ind AS changed an accounting policy in 2026-27 and applied it to past years as well. The change has a material effect on the balance sheet of 1 April 2025. How many balance sheets does it show in its accounts for 2026-27?',
    correct: 'Three: 31 March 2027, 31 March 2026 and 1 April 2025',
    wrong: [
      err('Two: 31 March 2027 and 31 March 2026', 'Left out the third one.', 'Two are enough only if no such change has a material effect.', true),
      err('Three: 31 March 2027, 1 April 2026 and 31 March 2026', 'Took the start of the wrong year.', 'The third one is dated at the start of the year before.'),
      err('One: 31 March 2027, as the past has been corrected', 'Left out the figures for comparison.', 'Accounts always hold at least two balance sheets.'),
    ],
    why: 'If a policy is applied to past years, or an error is corrected in them, users need the opening figures of the year before.',
  },
  {
    stem: 'A company is short of cash. Its directors have no plan to close it, but it is doubtful whether the banks will renew loans that fall due in six months. How are its accounts under Ind AS drawn up?',
    correct: 'On a going concern basis, with a note on the doubt',
    wrong: [
      err('On a going concern basis, with no word about the doubt', 'Kept a material doubt from the users.', 'A material uncertainty has to be disclosed.', true),
      err('On another basis, as there is a doubt', 'Gave up going concern too soon.', 'This is done only if closing is intended or cannot be avoided.'),
      err('On another basis, if the company made a loss this year', 'Took a loss for the end of the business.', 'What counts is whether the company can carry on.'),
    ],
    why: 'Going concern is given up only if management intends to close the business or has no realistic choice. A material doubt is disclosed.',
  },
  {
    stem: 'Sales staff of a company carry out both sales and repairs. The company wants to show their pay under “cost of selling” and “cost of repairs” in its statement of profit and loss. It follows Ind AS 1 as notified in India. What is right?',
    correct: 'Their pay goes into employee benefits expense',
    wrong: [
      err('Their pay may be split, as the company chooses the layout', 'Used a choice that the Indian text has taken out.', 'It asks for expenses by nature.', true),
      err('Their pay is set off against the sales they made', 'Set an expense off against income.', 'Offsetting needs a rule that asks for it or allows it.'),
      err('Their pay goes into other comprehensive income', 'Took a common expense for a special one.', 'Only items named in other standards go there.'),
    ],
    why: 'Ind AS 1 in India asks for an analysis of expenses by their nature, such as materials, staff and depreciation.',
  },
  {
    stem: 'A flood in July 2026 destroyed goods worth ₹ 80,00,000 of a company under Ind AS. This is far more than its usual losses. How is the loss shown for 2026-27?',
    correct: 'In profit or loss, with its nature and amount disclosed',
    wrong: [
      err('As an extraordinary item, below the profit of the year', 'Used a class that Ind AS 1 has abolished.', 'No item may be shown as extraordinary.', true),
      err('In other comprehensive income, as it has nothing to do with trade', 'Took a rare loss for a remeasurement.', 'Items go there only if another Ind AS says so.'),
      err('As a deduction from equity, as it will not come again', 'Kept a loss out of the statement.', 'All expenses of a year go into profit or loss unless an Ind AS says otherwise.'),
    ],
    why: 'Material items of income and expense are disclosed separately by nature and amount. They remain a part of profit or loss.',
  },
  {
    stem: 'A company has 40 pages of policies in its notes. Most are copied from the standards, and some concern deals that it has never made. The one policy that matters most, on income from long contracts, takes two lines on page 31. What is wrong under Ind AS 1?',
    correct: 'Material information is hidden by what is immaterial',
    wrong: [
      err('Nothing, as more information is always better', 'Took length for quality.', 'Immaterial information may not hide what is material.', true),
      err('The notes are too short, as every Ind AS needs a policy', 'Asked for every policy.', 'Only material policy information is asked for.'),
      err('Policies belong in the balance sheet, and not in the notes', 'Looked for policies in the wrong place.', 'They stand in the notes.'),
    ],
    why: 'What users need is how the company applied the rules to its own material matters.',
  },
  {
    stem: 'In 2026-27 a company under Ind AS moves its freight costs from “other expenses” to “cost of materials”, as this gives a truer picture. What does it do with the figures of 2025-26 beside them?',
    correct: 'It moves the freight of 2025-26 too, and gives the reason',
    wrong: [
      err('It leaves the figures of 2025-26 as they were published', 'Left two years that cannot be compared.', 'If the way of showing an item changes, last year’s figures are moved as well.', true),
      err('It leaves out the figures of 2025-26 for these two lines', 'Dropped the comparison.', 'Figures of the year before are shown for all amounts.'),
      err('It moves the freight of 2025-26 too, and takes the change to retained earnings', 'Took a new place for a new amount.', 'Profit of 2025-26 is the same as before. Only the lines have changed.'),
    ],
    why: 'Users compare one year with the next. So a change in the way of showing items is made for the earlier year too, with the nature, the amount and the reason, unless this is impracticable.',
  },
  {
    stem: 'A company follows every Ind AS but one, which it finds costly. Its notes say so openly and explain its own method. May it state that its accounts comply with Ind AS?',
    correct: 'No, as this may be said only if every Ind AS is followed',
    wrong: [
      err('Yes, as the notes explain the method that is used', 'Took disclosure for a cure.', 'A wrong policy is not put right by describing it.', true),
      err('Yes, with the words “except for one standard”', 'Made a half statement.', 'Compliance is stated without reservation or not at all.'),
      err('Yes, if the auditor agrees with the method used', 'Asked the wrong person.', 'The auditor cannot set a standard aside.'),
    ],
    why: 'Accounts comply with Ind AS only if they meet all of its requirements. Neither a note nor an explanation makes a wrong policy right.',
  },
  {
    stem: 'A company “sells” its stock to a finance firm for ₹ 50,00,000. In the same contract it agrees to buy the stock back after a year for ₹ 55,00,000. The goods never leave its store. What does a faithful picture show?',
    correct: 'A loan of ₹ 50,00,000, and the stock stays in the books',
    wrong: [
      err('A sale of ₹ 50,00,000, as the contract speaks of a sale', 'Followed the words of the contract.', 'A faithful picture shows the substance of a deal, and not only its legal form.', true),
      err('A sale of ₹ 50,00,000, with a note on the later purchase', 'Took a note for a remedy.', 'A note does not put right a sale that has not taken place in substance.'),
      err('A loan of ₹ 55,00,000, as this is what has to be repaid', 'Took the interest as borrowed.', 'The ₹ 5,00,000 is the cost of the money, and it arises over the year.'),
    ],
    why: 'The company keeps the goods and their risks and will repay the money with interest. In substance this is a loan.',
  },
  {
    stem: 'A company under Ind AS spent ₹ 20,00,000 on training its staff. The training will bring gains for years, but the staff may leave at any time. The chief executive wants to show an asset. What follows from the Conceptual Framework?',
    correct: 'It is an expense, as the company does not control the gains',
    wrong: [
      err('It is an asset, as gains will come in later years', 'Overlooked control.', 'An asset is a resource that the company controls.', true),
      err('It is an asset, as the cost can be measured exactly', 'Looked at the cost alone.', 'Spending money does not by itself create an asset.'),
      err('It is a liability, as the staff now expect higher pay', 'Took a hope for a duty.', 'The company owes nothing for the training that has been given.'),
    ],
    why: 'An asset is a present economic resource that the company controls as a result of past events. It cannot stop trained staff from leaving.',
  },
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'A83.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term of financial reporting with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  factTemplate({ id: 'A83.true-of-the-framework', conceptId: 'c1', difficulty: 'easy', about: 'the Conceptual Framework and what it says on financial reports', facts: FRAME, hints: ['Is the Framework a rule, or a guide for making and reading rules?'] }),
  classifyTemplate({ id: 'A83.which-element', conceptId: 'c3', difficulty: 'easy', cats: ELEMENTS, items: ELEMENT_ITEMS, ask: 'What is this in the accounts of a company?', hints: ['Is there a present right or a present duty, from something that has happened?'] }),
  classifyTemplate({ id: 'A83.which-quality', conceptId: 'c2', difficulty: 'medium', cats: QUALITIES, items: QUALITY_ITEMS, ask: 'What does this show, in the terms of the Conceptual Framework?', hints: ['Two qualities are fundamental, and four enhance them.'] }),
  pickTemplate({
    id: 'A83.pick-the-quality', conceptId: 'c2', difficulty: 'medium', cats: QUALITIES, items: QUALITY_ITEMS,
    asks: { rel: 'Which of these is about relevance?', faith: 'Which of these is about faithful representation?', more: 'Which of these is about an enhancing quality?', other: 'Which of these is about an assumption or a limit, and not about a quality?' },
    hints: ['Relevance: does it matter? Faithful representation: is the picture true?'],
  }),
  classifyTemplate({ id: 'A83.which-basis', conceptId: 'c4', difficulty: 'medium', cats: MEASURES, items: MEASURE_ITEMS, ask: 'Which measure of the Conceptual Framework is this?', hints: ['Past or present? Buying or selling? The view of the market, or of the company?'] }),
  factTemplate({ id: 'A83.true-of-the-features', conceptId: 'c6', difficulty: 'medium', about: 'accounts under Ind AS 1 as notified in India', facts: FEATURES, hints: ['The Indian text gives fewer choices than the international one.'] }),
  factTemplate({ id: 'A83.true-of-the-notes', conceptId: 'c8', difficulty: 'medium', about: 'notes under Ind AS 1', facts: NOTES, hints: ['What would users miss if it were left out?'] }),
  sceneTemplate({ id: 'A83.judge-the-case', conceptId: 'c2', difficulty: 'complex', scenes: SCENES, hints: ['Think of what users need, and of which rule stands higher.'] }),
  statementsTemplate({ id: 'A83.statements-on-the-framework', conceptId: 'c1', difficulty: 'complex', about: 'the Conceptual Framework and what it says on financial reports', facts: FRAME, hints: ['Take each statement by itself.'] }),
  statementsTemplate({ id: 'A83.statements-on-ind-as-1', conceptId: 'c6', difficulty: 'complex', about: 'accounts under Ind AS 1 as notified in India', facts: FEATURES, hints: ['Take each statement by itself. Does it leave a choice that India has taken out?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A83.tf-notes', conceptId: 'c8', difficulty: 'easy', facts: NOTES, hints: ['Think of the word “material”.'] }))];

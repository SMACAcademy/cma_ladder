/** A85 word templates: kinds of events, dividends, going concern, covenants, disclosure, and Ind AS 10 against AS 4. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

const TERMS: [string, string][] = [
  ['Reporting period', 'The year or other time that the accounts cover'],
  ['Approval for issue', 'The step of the board that ends the time in which events are looked at'],
  ['Adjusting event', 'It tells something about the last day of the year, so figures are changed'],
  ['Non-adjusting event', 'Its cause arose after the year-end, so figures stay as they are'],
  ['Going concern', 'The view that the business will go on and need not be closed'],
  ['Liquidation', 'Closing a company, selling its assets and paying its debts'],
  ['Covenant', 'A promise in a loan agreement, such as keeping a ratio above a limit'],
  ['Grace period', 'Time that a lender gives to put a breach right'],
  ['Final dividend', 'A share of the year’s profit that needs a vote of the shareholders'],
  ['Material', 'Large or important enough to influence the decisions of readers'],
];

// ---------------------------------------------------------------- c2 and c3: kinds of events

type Kind = 'adj' | 'non' | 'late' | 'basis';
const KINDS = {
  adj: { label: 'An adjusting event', means: 'Its cause existed on the last day of the year, and the news came before the approval.' },
  non: { label: 'A non-adjusting event', means: 'Its cause arose after the year-end. It is disclosed if it is material.' },
  late: { label: 'Outside the time that Ind AS 10 looks at', means: 'The time runs from the year-end to the day on which the board approves the accounts.' },
  basis: { label: 'A reason to give up the going concern basis', means: 'The company will be closed or has no realistic choice but to stop trading.' },
} as const;
const ITEMS: Item<Kind>[] = [
  item('On 20 April a court orders the company to pay damages for an accident of January.', 'adj', 'non', 'The accident came before the year-end. The ruling confirms the duty and its amount.', 'A court rules in April on an accident of January'),
  item('On 2 May a customer goes bankrupt after a year of trouble. It owed the company money on 31 March.', 'adj', 'non', 'The bankruptcy confirms that the debt was worth less on 31 March.', 'A customer in trouble for a year goes bankrupt in May'),
  item('In April stock of 31 March is sold below cost. Its price had been falling since January.', 'adj', 'non', 'The sale shows what the stock could bring on 31 March.', 'Old stock, long falling in price, is sold at a loss in April'),
  item('In April the price of a machine that was bought in February is finally agreed.', 'adj', 'non', 'The purchase took place in the year. The agreement fixes its cost.', 'The price of a machine bought in February is fixed in April'),
  item('On 10 May the auditor finds that sales entered in March never took place.', 'adj', 'non', 'The draft accounts were wrong on 31 March.', 'False sales of March are found in May'),
  item('On 5 May the bonus for 2026-27 is worked out. The company owed it to its staff under their contracts on 31 March.', 'adj', 'non', 'The duty existed on 31 March. Only its amount was open.', 'A bonus owed for 2026-27 is worked out in May'),
  item('On 12 April a fire destroys one of six plants.', 'non', 'adj', 'On 31 March the plant was there and in order.', 'A fire destroys one of six plants in April'),
  item('Between 31 March and 20 May the market price of shares held by the company falls by 30%.', 'non', 'adj', 'The fall reflects what happened after the year-end.', 'Shares held lose 30% of their price in May'),
  item('On 4 May the company buys all shares of a competitor.', 'non', 'adj', 'The purchase is an event of the new year.', 'The company buys a competitor in May'),
  item('On 15 April the rupee falls sharply, and dollar debts cost more.', 'non', 'adj', 'Debts of 31 March are shown at the rate of 31 March.', 'The rupee falls sharply in April'),
  item('On 20 May the board recommends a final dividend for 2026-27.', 'non', 'adj', 'On 31 March no dividend was owed.', 'The board recommends a dividend in May'),
  item('On 25 April a visitor is hurt in the factory and claims damages.', 'non', 'adj', 'The accident took place after the year-end.', 'A visitor is hurt in April and claims damages'),
  item('On 2 June a flood destroys a warehouse.', 'late', 'non', 'The board had approved the accounts by then.', 'A flood destroys a warehouse in June'),
  item('On 10 June a court rules on a claim that was open on 31 March.', 'late', 'adj', 'The board had approved the accounts by then. The ruling goes into the accounts of the next year.', 'A court rules in June on a claim open on 31 March'),
  item('On 15 June a customer who owed money on 31 March goes bankrupt.', 'late', 'adj', 'The board had approved the accounts by then. The loss goes into the accounts of the next year.', 'A customer goes bankrupt in June'),
  item('On 10 May the owners decide to close the company and to sell its assets.', 'basis', 'non', 'Accounts that assume a future would mislead.', 'The owners decide in May to close the company'),
  item('On 20 April the only licence of the company is withdrawn for good, and it has no realistic choice but to stop trading.', 'basis', 'non', 'The company cannot go on. So all its accounts need another basis.', 'The only licence is lost in April, and trading must end'),
  item('On 6 May all lenders refuse further money, and management sees no realistic way but liquidation.', 'basis', 'adj', 'The whole basis of the accounts changes, and not one or two figures.', 'No lender is left in May, and liquidation cannot be avoided'),
];
const FRAME = 'The year ended on 31 March 2027, and the board approved the accounts on 28 May 2027. What is this under Ind AS 10?';

// ---------------------------------------------------------------- facts

const DIVIDENDS: Fact[] = [
  fact('A dividend declared after the year-end is no liability on the last day of the year.', 'A dividend declared after the year-end is a liability on the last day of the year.', 'No duty existed on that day.'),
  fact('A dividend declared after the year-end is disclosed in the notes.', 'A dividend declared after the year-end is left out of the notes.', 'Readers learn of it before the money leaves.'),
  fact('A final dividend becomes a liability when the shareholders declare it.', 'A final dividend becomes a liability when the board recommends it.', 'The board can only recommend it. The company owes it after the vote of the shareholders.'),
  fact('A final dividend for 2025-26, declared in August 2026, lowers retained earnings in 2026-27.', 'A final dividend for 2025-26, declared in August 2026, lowers retained earnings in 2025-26.', 'It belongs to the year in which it was declared.'),
  fact('A dividend declared before the year-end and not yet paid is a liability.', 'A dividend declared before the year-end and not yet paid is only disclosed.', 'The duty existed on the last day of the year.'),
  fact('An equity dividend is deducted from equity and is no expense.', 'An equity dividend is an expense in profit or loss.', 'It is a share of the profit, given to the owners.'),
];

const DISCLOSE: Fact[] = [
  fact('The date on which the accounts were approved for issue is disclosed.', 'The date on which the accounts were approved for issue is known to the board alone.', 'Readers have to know that later events are not reflected.'),
  fact('The accounts state who approved them for issue.', 'The accounts are silent on who approved them for issue.', 'Ind AS 10 asks for the date and for the person or body that gave the approval.'),
  fact('For a material non-adjusting event the nature is disclosed, with an estimate of its effect.', 'For a material non-adjusting event the amount is charged to profit or loss.', 'Figures are not changed. The notes tell what happened.'),
  fact('If the effect of a material event cannot be estimated, the notes say so.', 'If the effect of a material event cannot be estimated, the event is left out of the notes.', 'The nature of the event still matters to readers.'),
  fact('A non-adjusting event that is not material needs no note.', 'Every non-adjusting event needs a note, however small.', 'Small matters would hide the large ones.'),
  fact('News on a contingent liability of the year-end is used to update its note.', 'News on a contingent liability of the year-end is kept for the next accounts.', 'Notes on conditions of the year-end are updated in the light of later news.'),
  fact('A bonus issue between the year-end and the approval changes earnings per share of the year.', 'A bonus issue between the year-end and the approval leaves earnings per share as they were.', 'The standard on earnings per share asks for this, although it is an event of the next year.'),
  fact('Events count up to the approval by the board, even if profit has been announced before.', 'Events count only up to the day on which profit is announced to the public.', 'The accounts are open until they are approved.'),
];

const COMPARE: Fact[] = [
  fact('Under Ind AS 10 a material non-adjusting event is disclosed in the notes.', 'Under AS 4 a material event that does not adjust the figures has to be disclosed in the notes.', 'AS 4 asks for disclosure in the report of the approving authority, which is the report of the board.'),
  fact('If the company is no going concern, Ind AS 10 changes the basis of accounting.', 'If the company is no going concern, Ind AS 10 only discloses the fact and keeps the basis.', 'The effect is too wide for a few adjustments. AS 4 asks for assets and liabilities to be adjusted.'),
  fact('AS 4 still covers some contingencies, such as doubtful trade debts.', 'Ind AS 10 covers contingencies, such as doubtful trade debts.', 'The title of AS 4 names contingencies. It applies to those that no other standard covers.'),
  fact('Ind AS 10 has rules on dividends paid in assets other than cash.', 'AS 4 has rules on dividends paid in assets other than cash.', 'They stand in an appendix of Ind AS 10. AS 4 has nothing like it.'),
  fact('Under both standards a dividend declared after the year-end is disclosed in the notes.', 'Under AS 4 a dividend declared after the year-end is recorded as a liability.', 'AS 4 makes an exception only if a law asks for it.'),
  fact('Under both standards the time ends when the board of a company approves the accounts.', 'Under AS 4 the time ends when the shareholders adopt the accounts.', 'The two standards agree on this day.'),
  fact('Ind AS 10 asks for the date of approval to be disclosed.', 'AS 4 asks for the date of approval to be disclosed.', 'AS 4 has no such rule of its own.'),
  fact('Both standards leave a fall in the market price of investments after the year-end out of the figures.', 'AS 4 takes a fall in the market price of investments after the year-end into the figures.', 'The fall says nothing about the last day of the year.'),
];

const GOING_ON: Fact[] = [
  fact('The view on going concern is taken for the company as a whole.', 'The view on going concern is taken for each plant by itself.', 'A company that closes one of its plants may go on for many years.'),
  fact('A decision to liquidate that is taken before the approval ends the going concern basis.', 'A decision to liquidate that is taken after the year-end leaves the going concern basis as it is.', 'The view on going concern takes in events up to the approval.'),
  fact('A heavy loss after the year-end is a reason to ask whether the company can go on.', 'A heavy loss after the year-end by itself ends the going concern basis.', 'The basis ends if closing is intended or cannot be avoided.'),
  fact('Material doubts about the future of a company are disclosed, even if they arose after the year-end.', 'Doubts about the future of a company are kept out of the notes until it has to close.', 'Readers need the warning in time.'),
  fact('Accounts that are not prepared as a going concern say so and name their basis.', 'Accounts that are not prepared as a going concern need no word on their basis.', 'The figures cannot be understood without it.'),
  fact('A healthy company that is to be liquidated is no going concern.', 'A healthy company is a going concern, even if it is to be liquidated.', 'The intention to close is enough.'),
];

const COVENANTS: Fact[] = [
  fact('A loan is non-current if the company has the right on the last day of the year to put off payment for at least twelve months.', 'A loan is non-current if the company expects on the last day of the year that nobody will ask for it.', 'The right counts, and not the hope.'),
  fact('In accounts for 2026-27 a waiver that the lender gives after the year-end leaves the loan current.', 'In accounts for 2026-27 a waiver that the lender gives after the year-end, but before the approval, makes the loan non-current.', 'For years that begin on or after 1 April 2026 the right has to exist on the last day of the year. In accounts for 2025-26 such a waiver still kept the loan non-current.'),
  fact('A grace period of twelve months or more, given by the year-end, keeps the loan non-current.', 'A grace period of three months, given by the year-end, keeps the loan non-current.', 'The lender must be unable to ask for the money for at least twelve months after the year-end.'),
  fact('A covenant that is to be met only after the year-end does not change the class of the loan.', 'A covenant that is to be met only after the year-end makes the loan current at once.', 'The company still has its right on the last day of the year. The notes describe the risk.'),
  fact('A covenant on the ratios of 31 March counts on 31 March, even if the bank checks it in May.', 'A covenant on the ratios of 31 March, which the bank checks in May, has no effect on 31 March.', 'What matters is the day on which the covenant has to be met.'),
  fact('A new loan agreed in April leaves a loan due in June current on 31 March.', 'A new loan agreed in April makes a loan due in June non-current on 31 March.', 'Refinancing after the year-end is a non-adjusting event.'),
  fact('A covenant broken on 15 April leaves the class of the loan on 31 March as it was.', 'A covenant broken on 15 April makes the loan current on 31 March.', 'The breach arose after the year-end. It is disclosed if it is material.'),
];

// ---------------------------------------------------------------- cases

const GOING: Scene[] = [
  {
    stem: 'On 18 April 2027 a fire destroyed the only plant of a company under Ind AS. It had no insurance. In May, before the accounts were approved, management concluded that there was no realistic choice but to close the company. How are the accounts for the year ended 31 March 2027 prepared?',
    correct: 'On another basis than going concern, with a note on it',
    wrong: [
      err('On the going concern basis, with a note on the fire', 'Treated the fire like any other event after the year-end.', 'If the company cannot go on, the whole basis changes, even if the cause arose later.', true),
      err('On the going concern basis, with the plant written off', 'Adjusted one figure.', 'The effect is too wide for a change in one or two figures.'),
      err('On the going concern basis, as the fire came in April', 'Overlooked the rule on going concern.', 'The view on going concern takes in events up to the approval.'),
    ],
    why: 'Accounts are not prepared as a going concern if, after the year-end, management means to liquidate the company or has no realistic choice but to do so.',
  },
  {
    stem: 'A company under Ind AS made a heavy loss in April 2027. Its lenders are still discussing further credit. Management expects to go on, but there is a material uncertainty about it. What is done in the accounts for the year ended 31 March 2027?',
    correct: 'Going concern basis, and the uncertainty is disclosed',
    wrong: [
      err('Going concern basis, and nothing is said about it', 'Left out a material uncertainty.', 'Readers have to know of it, even if it arose after the year-end.', true),
      err('Assets are shown at what a quick sale would bring', 'Gave up the basis too early.', 'The company means to go on and has a realistic chance.'),
      err('The loss of April is charged to 2026-27', 'Moved a loss of the next year.', 'It arose after the year-end.'),
    ],
    why: 'As long as closing is neither intended nor unavoidable, the basis stays. Material doubts about the future are disclosed.',
  },
  {
    stem: 'In May 2027 the board of a company under Ind AS decided to close three of its nine shops. The other shops earn good profits. The accounts for the year ended 31 March 2027 have not been approved. What follows?',
    correct: 'Going concern basis, and the plan is disclosed if material',
    wrong: [
      err('Another basis than going concern, as shops are closed', 'Took a smaller business for the end of the business.', 'The company as a whole goes on.', true),
      err('Going concern basis, with a provision for the closing', 'Provided for a decision of May.', 'On 31 March there was neither a plan nor an announcement.'),
      err('Another basis for the three shops, and none for the rest', 'Split the basis of the accounts.', 'The view on going concern is taken for the company as a whole.'),
    ],
    why: 'Going concern is a view on the whole company. A restructuring that is decided after the year-end is a non-adjusting event.',
  },
  {
    stem: 'A company follows the Accounting Standards, and not Ind AS. In April 2027 its only mine was flooded for good, and it will have to close. The accounts for the year ended 31 March 2027 were approved in June. What does AS 4 ask for?',
    correct: 'Assets and liabilities are adjusted, as it is no going concern',
    wrong: [
      err('Nothing in the figures, as the flood came after the year-end', 'Overlooked the exception.', 'AS 4 adjusts the figures if an event shows that the company is no longer a going concern.', true),
      err('Only a mention in the report of the board', 'Treated it like any other event after the year-end.', 'This would be right if the company could go on.'),
      err('A contingent liability for the loss of the mine', 'Took a loss of an asset for a possible duty.', 'Nobody outside is owed anything because of the flood.'),
    ],
    why: 'AS 4 adjusts for two kinds of events: those that tell something about the balance sheet date, and those that show that going concern is no longer a proper assumption.',
  },
  {
    stem: 'On 10 May 2027 the shareholders of a company under Ind AS resolved to liquidate it, as its founder is retiring. The company is healthy and makes good profits. The accounts for the year ended 31 March 2027 were approved on 28 May 2027. What is right?',
    correct: 'They are not prepared as a going concern, and this is disclosed',
    wrong: [
      err('They are prepared as a going concern, as the company is healthy', 'Looked at profits alone.', 'A company that is to be liquidated is no going concern, however healthy it is.', true),
      err('They are prepared as a going concern, as the vote came in May', 'Went by the date alone.', 'The view on going concern takes in decisions up to the approval.'),
      err('They are not prepared at all, as the company will be closed', 'Overlooked the duty to report.', 'The year has to be accounted for on a suitable basis.'),
    ],
    why: 'The intention to liquidate is enough. It need not come from trouble. The notes say that the basis is not going concern, what the basis is, and why.',
  },
  {
    stem: 'The board of a company under Ind AS approved the accounts for the year ended 31 March 2027 on 28 May 2027. Nobody thought of closing the company then. On 25 June 2027 a buyer offered a high price for its land, and the shareholders resolved to liquidate it. What does this mean for the accounts for 2026-27?',
    correct: 'They stay on the going concern basis',
    wrong: [
      err('They are prepared again on another basis', 'Looked beyond the approval.', 'Events count only up to the day on which the board approves the accounts.', true),
      err('The gain expected on the land is added to them', 'Took in a gain of a later year.', 'The offer came after the approval, and nothing has been sold.'),
      err('They stay as they are, but the land is shown at the price offered', 'Changed one figure for a later event.', 'The time in which events are looked at ended on 28 May.'),
    ],
    why: 'The view on going concern takes in what is known up to the approval. The decision of June is reflected in the next accounts.',
  },
  {
    stem: 'A subsidiary under Ind AS has made losses for three years and cannot pay its debts alone. Before its accounts for the year ended 31 March 2027 were approved, its strong parent company promised in writing to pay these debts for the next two years. The subsidiary means to go on. On which basis are its accounts prepared?',
    correct: 'Going concern, as it can and will go on with this support',
    wrong: [
      err('Another basis, as it has made losses for three years', 'Took past losses for the end of the business.', 'What matters is whether it can go on, and the parent makes this possible.', true),
      err('Another basis, as it cannot pay its debts alone', 'Left out the support.', 'A firm promise of a strong parent is a realistic way to go on.'),
      err('Going concern, as the basis can never be given up', 'Made a rule without exceptions.', 'It is given up if closing is intended or cannot be avoided.'),
    ],
    why: 'Management looks at all that is known about the future. Here there is a realistic way to go on. Doubts that remain and are material are disclosed.',
  },
  {
    stem: 'A company under Ind AS was formed to build one bridge. It finished the work in March 2027. On 5 May 2027 its owners decided that it will take no more work and will be wound up by December. The accounts for the year ended 31 March 2027 were approved on 28 May 2027. What is right?',
    correct: 'Another basis than going concern, which the notes name',
    wrong: [
      err('Going concern basis, as the bridge was a success', 'Looked at the result of the work.', 'A company that will be wound up is no going concern.', true),
      err('Going concern basis, as it still exists on 31 March', 'Went by the date alone.', 'Decisions up to the approval count.'),
      err('No accounts, as the work of the company is done', 'Overlooked the duty to report.', 'The year has to be accounted for on a suitable basis.'),
    ],
    why: 'The owners mean to cease trading, and decided so before the approval. The notes say that the basis is not going concern, what it is, and why.',
  },
  {
    stem: 'On 31 March 2027 a company under Ind AS owed more than its assets were worth. On 20 April 2027 its owners put in new money. It can now pay its debts, and it has orders for two years. The accounts are approved on 28 May 2027. How are those for the year ended 31 March 2027 prepared?',
    correct: 'On the going concern basis, as the company will go on',
    wrong: [
      err('Not as a going concern, as debts exceeded assets on 31 March', 'Took a weak balance sheet for the end.', 'The basis changes only if closing is intended or cannot be avoided.', true),
      err('Not as a going concern, as the new money came after the year-end', 'Left out what happened before the approval.', 'The view on going concern takes in all that is known up to the approval.'),
      err('On the going concern basis, with the new money shown as received by 31 March', 'Moved an event of April into March.', 'The money is a non-adjusting event, which is disclosed.'),
    ],
    why: 'Management looks at all that is known up to the approval. The new money is not in the figures of 31 March, but it supports the view that the company will go on.',
  },
  {
    stem: 'A company under Ind AS is preparing its accounts for the year ended 31 March 2027. To judge going concern, management looked at the six months to 30 September 2027. The licence on which all sales depend ends on 31 December 2027. What is wrong?',
    correct: 'It has to look at twelve months at least from 31 March 2027',
    wrong: [
      err('Nothing, as six months are enough if cash is sufficient', 'Took too short a time.', 'Ind AS 1 asks for at least twelve months from the end of the period.', true),
      err('It should have looked only as far as the day of approval', 'Took the time for events for the time of the view.', 'News is taken in up to the approval, but the view goes further ahead.'),
      err('It should have looked at the next five years in full detail', 'Asked for too much.', 'Twelve months are the least. How far to go beyond that depends on the facts.'),
    ],
    why: 'Management takes into account all that it knows about the future, which is at least, but not only, twelve months from the end of the period. So the end of the licence belongs to its view.',
  },
  {
    stem: 'On 10 May 2027 the founders of a company under Ind AS sold all their shares to a competitor, which will carry on the business as it is. The accounts for the year ended 31 March 2027 are approved on 28 May 2027. What follows?',
    correct: 'Going concern stays, as only the owners have changed',
    wrong: [
      err('Going concern ends, as the founders are leaving', 'Took the owners for the company.', 'The company itself goes on with its business.', true),
      err('Going concern ends, as control passed before the approval', 'Took a change of control for a closing.', 'Nobody means to liquidate the company.'),
      err('Going concern stays, but assets are raised to the price that was paid', 'Carried the price of the shares into the accounts.', 'The price was paid to the founders, and the assets of the company stay as they are.'),
    ],
    why: 'The basis depends on whether the company will go on, and not on who owns it. A sale of the shares is a non-adjusting event, which is disclosed if it is material.',
  },
  {
    stem: 'The accounts of a company under Ind AS for the year ended 31 March 2027 are not prepared as a going concern. The notes state this fact. What else do they have to say?',
    correct: 'Which basis was used, and why the company is no going concern',
    wrong: [
      err('Nothing else, as the auditor gives the reasons in the report', 'Left the duty to the auditor.', 'The accounts themselves have to tell what basis they use.', true),
      err('What the accounts would show if the company were a going concern', 'Asked for a second set of accounts.', 'One set on the basis that fits is enough.'),
      err('The price at which each asset will be sold after the year-end', 'Asked for figures that nobody knows yet.', 'The basis is described, and not every sale to come.'),
    ],
    why: 'Users can read the figures only if they know the basis behind them. So Ind AS 1 asks for the fact, the basis and the reason.',
  },
];

const SCENES: Scene[] = [
  {
    stem: 'A company provided ₹ 12,00,000 for a lawsuit on 31 March 2027. On 5 May 2027 the court dismissed the case for good. The board approved the accounts on 28 May 2027. What is done?',
    correct: 'The provision is taken back in the accounts for 2026-27',
    wrong: [
      err('The provision stays, and is taken back in 2027-28', 'Went by the date of the ruling.', 'The ruling shows that nothing was owed on 31 March.', true),
      err('The provision stays, as good news never adjusts', 'Used only bad news.', 'Events count whether they are favourable or not.'),
      err('The provision becomes a contingent liability', 'Kept a duty that does not exist.', 'The case has been dismissed for good.'),
    ],
    why: 'The ruling gives evidence on the state of things on 31 March. It is an adjusting event, although it is good news.',
  },
  {
    stem: 'The board approved the accounts for 2026-27 on 28 May 2027. On 20 July 2027, before the shareholders met, a customer who owed ₹ 9,00,000 on 31 March went bankrupt. In which accounts is the loss charged?',
    correct: 'In those for 2027-28, as the news came after the approval',
    wrong: [
      err('In those for 2026-27, as the shareholders had not met yet', 'Took the meeting for the end of the time.', 'For a company the time ends when the board approves the accounts.', true),
      err('In those for 2026-27, as the debt was there on 31 March', 'Looked at the cause alone.', 'The news also has to come before the approval.'),
      err('In neither, and a note in those for 2027-28 is enough', 'Avoided the charge.', 'The loss has to be charged in the year in which it is learnt of.'),
    ],
    why: 'Events after the reporting period are those between the year-end and the approval by the board.',
  },
  {
    stem: 'In February 2027 a company under Ind AS broke a covenant of a ten-year loan, which the bank could then ask for at any time. On 12 April 2027 the bank gave a waiver for good. The board approved the accounts on 28 May 2027. How is the loan shown on 31 March 2027?',
    correct: 'As current, with a note on the waiver of April',
    wrong: [
      err('As non-current, as the bank gave a waiver before the approval', 'Used a rule that has ended.', 'It held for years that began before 1 April 2026. Now the right to wait must exist on 31 March.', true),
      err('As non-current, as the loan runs for ten years', 'Overlooked the breach.', 'On 31 March the bank could ask for the whole loan.'),
      err('As equity, as the bank gave up its right to be paid', 'Took a waiver of the breach for a gift.', 'The loan still has to be repaid.'),
    ],
    why: 'On 31 March the company had no right to put off payment for twelve months. The waiver of April is a non-adjusting event, which is disclosed.',
  },
  {
    stem: 'On 6 April 2027 goods sold on 25 March 2027 for ₹ 5,00,000 came back, because they had been faulty when they were delivered. The accounts have not been approved. What is right for 2026-27?',
    correct: 'The sale is reversed, as the fault existed on 31 March',
    wrong: [
      err('The sale stays, as the goods came back in April', 'Went by the date of the return.', 'The return shows what was wrong with the sale in March.', true),
      err('The sale stays, and the return is disclosed in the notes', 'Treated it as a non-adjusting event.', 'The cause lies in the year itself.'),
      err('The sale stays, and half of it is provided for', 'Looked for a middle way.', 'The goods have come back in full.'),
    ],
    why: 'The return confirms a condition of the year-end: the customer had a right to give the goods back.',
  },
  {
    stem: 'On 31 March 2027 a company under Ind AS is owed ₹ 20,00,000 by a sound customer. On 25 April 2027 an earthquake destroys the works of the customer, who can now pay nothing. The board approves the accounts on 28 May 2027. What is right for 2026-27?',
    correct: 'No change in the figures, and a note if it is material',
    wrong: [
      err('The debt is written off, as bankruptcies always adjust', 'Used a rule of thumb.', 'The customer was sound on 31 March. The cause arose in April.', true),
      err('Half of the debt is written off, to be careful', 'Looked for a middle way.', 'An event adjusts the figures or it does not.'),
      err('Nothing, not even a note, as April is another year', 'Left out the disclosure.', 'Readers should learn of a material loss.'),
    ],
    why: 'A bankruptcy usually confirms trouble of the year-end. Here it does not: the earthquake is a new cause that arose after 31 March.',
  },
  {
    stem: 'On 3 May 2027 the government announced a higher rate of income tax for profits from 1 April 2027. This will raise the deferred tax liability of a company under Ind AS by ₹ 8,00,000. Its accounts for the year ended 31 March 2027 were approved on 28 May 2027. What is done?',
    correct: 'Deferred tax stays at the old rate, and the change is disclosed',
    wrong: [
      err('Deferred tax is raised, as the news came before the approval', 'Took every early piece of news as adjusting.', 'The new rate did not exist on 31 March.', true),
      err('Deferred tax is raised, and half of it is charged each year', 'Spread an effect of the next year.', 'Nothing is charged in 2026-27.'),
      err('Deferred tax stays at the old rate, and nothing is said', 'Left out the disclosure.', 'A change with a significant effect is disclosed.'),
    ],
    why: 'Tax rates announced after the year-end are a non-adjusting event. If the effect is significant, it is disclosed.',
  },
  {
    stem: 'On 10 May 2027 a company under Ind AS gave one bonus share for each equity share held. The board approved the accounts for the year ended 31 March 2027 on 28 May 2027. What changes in these accounts?',
    correct: 'Earnings per share, but not share capital or reserves',
    wrong: [
      err('Share capital and reserves, but not earnings per share', 'Turned the effects round.', 'The bonus shares did not exist on 31 March, but earnings per share are worked on the new number.', true),
      err('Share capital, reserves and earnings per share', 'Carried the issue itself back.', 'The balance sheet shows the shares of 31 March.'),
      err('Nothing, as the bonus shares were given in May', 'Overlooked the rule on earnings per share.', 'A bonus before the approval changes the number of shares for all years shown.'),
    ],
    why: 'The issue is an event of the next year, so the balance sheet stays. But Ind AS 33 asks for earnings per share on the new number of shares.',
  },
  {
    stem: 'On 12 May 2027 a clerk found that depreciation of ₹ 6,00,000 on a new machine had been left out in 2026-27. The board of the company, which follows Ind AS, approved the accounts for that year on 28 May 2027. What is done?',
    correct: 'It is charged in the accounts for 2026-27',
    wrong: [
      err('It is charged in the accounts for 2027-28', 'Went by the date on which it was found.', 'The error lies in the year that has ended, and the accounts are still open.', true),
      err('It is spread over 2026-27 and 2027-28', 'Looked for a middle way.', 'The whole sum belongs to the use of the machine in 2026-27.'),
      err('It is only disclosed in the notes for 2026-27', 'Took an error for a non-adjusting event.', 'An error that shows the figures to be wrong is corrected.'),
    ],
    why: 'An error that is found before the approval shows that the draft is wrong. It is an adjusting event.',
  },
  {
    stem: 'In February 2026 a company under Ind AS broke a covenant of a loan that is due in 2031, and the bank could then ask for it at any time. On 12 April 2026 the bank agreed not to do so. The board approved the accounts for the year ended 31 March 2026 on 28 May 2026. How was the loan shown on 31 March 2026?',
    correct: 'As non-current, as the bank agreed before the approval',
    wrong: [
      err('As current, as the bank agreed only after the year-end', 'Used the rule of later years.', 'That rule holds for years that begin on or after 1 April 2026. This year began on 1 April 2025.', true),
      err('As current, as the covenant was broken before the year-end', 'Overlooked the promise of the bank.', 'For 2025-26 a promise given before the approval still counted.'),
      err('As a contingent liability, as the bank had not asked for it', 'Took a debt for a possible duty.', 'The loan is owed in any case. The question is only when.'),
    ],
    why: 'Up to accounts for 2025-26, Ind AS 1 kept such a loan non-current if the lender agreed before the approval not to ask for it because of the breach. The breach and the promise were disclosed.',
  },
  {
    stem: 'An accident in June 2026 led to a claim, for which a company provided ₹ 10,00,000 on 31 March 2027. On 15 May 2027 the court fixed the damages at ₹ 14,00,000. The board approved the accounts on 28 May 2027. What is done?',
    correct: 'The provision for 2026-27 is raised to ₹ 14,00,000',
    wrong: [
      err('The provision stays, and ₹ 4,00,000 is charged in 2027-28', 'Went by the date of the judgment.', 'The accident took place in 2026-27, and the judgment shows what was owed.', true),
      err('The provision stays, and ₹ 4,00,000 is shown as a contingent liability', 'Took a certain debt for a possible one.', 'After the judgment the whole sum is owed.'),
      err('The provision is raised, and ₹ 4,00,000 is taken from retained earnings', 'Kept a cost out of profit or loss.', 'It is a cost of 2026-27 like the first ₹ 10,00,000.'),
    ],
    why: 'The judgment settles a claim that existed on 31 March. It is an adjusting event.',
  },
  {
    stem: 'On 31 March 2027 a company held goods that cost ₹ 8,00,000 and would then have brought ₹ 9,00,000. A flood on 10 April 2027 damaged them, and they were sold for ₹ 6,50,000. The board approved the accounts on 28 May 2027. At what amount are they shown on 31 March 2027?',
    correct: 'At ₹ 8,00,000, as the flood came after the year-end',
    wrong: [
      err('At ₹ 6,50,000, as sales after the year-end show what stock will bring', 'Overlooked the cause of the low price.', 'Such a sale is evidence only if the goods were worth less on 31 March already.', true),
      err('At ₹ 9,00,000, as this is what they would have brought on 31 March', 'Valued stock above cost.', 'Stock is shown at cost or net realisable value, whichever is lower.'),
      err('At nil, as they were damaged before the accounts were approved', 'Took an event of April for one of March.', 'On 31 March the goods were sound.'),
    ],
    why: 'A sale after the year-end usually confirms net realisable value. Here the price fell because of a new event, which is non-adjusting. The loss belongs to 2027-28.',
  },
  {
    stem: 'A company that follows the Accounting Standards has five plants. On 25 April 2027 a fire destroyed one of them. The loss is heavy, but the company goes on. The accounts for the year ended 31 March 2027 were approved on 28 May 2027. What does AS 4 ask for?',
    correct: 'A mention in the report of the board, and no change in the figures',
    wrong: [
      err('A charge for the plant in the accounts for 2026-27', 'Adjusted for an event of the next year.', 'On 31 March the plant was standing.', true),
      err('No change in the figures, and no mention before the next accounts', 'Left out the disclosure.', 'Readers of the report have to learn of a heavy loss.'),
      err('A provision for a new plant in the accounts for 2026-27', 'Provided for a cost of the future.', 'Nothing was owed for a new plant on 31 March.'),
    ],
    why: 'The fire says nothing about the state of things on 31 March. AS 4 has such an event disclosed in the report of the approving authority. Ind AS 10 would ask for a note in the accounts.',
  },
];

const ALL_FACTS: Fact[] = [
  ...DISCLOSE,
  fact('An adjusting event may be good news or bad news.', 'Only bad news can be an adjusting event.', 'What counts is whether it tells something about the last day of the year.'),
  fact('An event after the year-end may adjust the figures only if its cause existed at the year-end.', 'Every loss that becomes known before the approval is charged to the old year.', 'The exception is an event that ends the going concern basis.'),
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'A85.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  classifyTemplate({ id: 'A85.kind-of-event', conceptId: 'c2', difficulty: 'easy', cats: KINDS, items: ITEMS, ask: FRAME, hints: ['First compare the date with 28 May. Then ask whether the cause existed on 31 March.'] }),
  factTemplate({ id: 'A85.true-of-dividends', conceptId: 'c4', difficulty: 'easy', about: 'dividends and the year-end', facts: DIVIDENDS, hints: ['When does a company owe a dividend?'] }),
  factTemplate({ id: 'A85.true-of-going-concern', conceptId: 'c5', difficulty: 'easy', about: 'going concern under Ind AS', facts: GOING_ON, hints: ['Will the company as a whole go on?'] }),
  pickTemplate({
    id: 'A85.pick-the-event', conceptId: 'c3', difficulty: 'medium', cats: KINDS, items: ITEMS,
    asks: {
      adj: 'The year ended on 31 March 2027, and the board approved the accounts on 28 May 2027. Which of these is an adjusting event?',
      non: 'The year ended on 31 March 2027, and the board approved the accounts on 28 May 2027. Which of these is a non-adjusting event that leaves the going concern basis as it is?',
      basis: 'The year ended on 31 March 2027, and the board approved the accounts on 28 May 2027. Which of these ends the going concern basis?',
    },
    hints: ['Look for the cause of each event, and not for the size of the loss.'],
  }),
  sceneTemplate({ id: 'A85.going-concern-or-not', conceptId: 'c5', difficulty: 'medium', scenes: GOING, hints: ['Will the company as a whole go on? Decisions up to the approval count.'] }),
  factTemplate({ id: 'A85.true-of-disclosure', conceptId: 'c7', difficulty: 'medium', about: 'disclosure under Ind AS', facts: DISCLOSE, hints: ['What would a reader of the accounts want to know?'] }),
  factTemplate({ id: 'A85.compared-with-as-4', conceptId: 'c8', difficulty: 'medium', about: 'Ind AS 10 and AS 4', facts: COMPARE, hints: ['Both sort events in the same way. They differ in where things are disclosed and on going concern.'] }),
  sceneTemplate({ id: 'A85.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Find the cause and its date. Then find the date of the news.'] }),
  statementsTemplate({ id: 'A85.statements-on-covenants', conceptId: 'c6', difficulty: 'complex', about: 'loans under Ind AS on 31 March 2027', facts: COVENANTS, hints: ['Which right did the company have on 31 March?'] }),
  statementsTemplate({ id: 'A85.statements-on-differences', conceptId: 'c8', difficulty: 'complex', about: 'Ind AS 10 and AS 4', facts: COMPARE, hints: ['Take each statement by itself. Which of the two standards does it speak of?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A85.tf-after-the-year-end', conceptId: 'c1', difficulty: 'easy', facts: ALL_FACTS, hints: ['Did the cause exist on the last day of the year? Did the news come before the approval?'] }))];

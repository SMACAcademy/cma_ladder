/**
 * A39 word templates: the three statements (c1), receipts that need a rule (c3), special funds (c4),
 * restaurant and events (c5), working back to the cash (c6) and the capital fund (c7). Every bank is our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A38.shared';

// ---------------------------------------------------------------- c1

const STATEMENT_FACTS: Fact[] = [
  fact('A Receipts and Payments Account begins and ends with cash and bank balances.', 'A Receipts and Payments Account begins and ends with the capital fund.', 'It is a summary of the cash book. The capital fund is worked out from the balance sheet.'),
  fact('Depreciation is charged in the Income and Expenditure Account, and the Receipts and Payments Account does not show it.', 'Depreciation is charged in the Income and Expenditure Account, and the Receipts and Payments Account shows it as a payment.', 'It is an expense of the year for which no money is paid.'),
  fact('Subscriptions for last year received this year are entered in the Receipts and Payments Account and are no income of this year.', 'Subscriptions for last year received this year are entered in the Receipts and Payments Account and are income of this year too.', 'They were income of last year, and were shown then as an amount due.'),
  fact('A new roller for the ground is found in the Receipts and Payments Account with its full price, if it was paid.', 'A new roller for the ground is found in the Income and Expenditure Account with its full price, if it was paid.', 'It serves the club for years. Only its depreciation is an expense of the year.'),
  fact('A deficit can arise in a year in which the bank balance goes up.', 'A deficit cannot arise in a year in which the bank balance goes up.', 'A legacy or a loan brings in money and is not income, while depreciation costs no money.'),
  fact('The closing balance of the Receipts and Payments Account is an asset in the balance sheet.', 'The closing balance of the Receipts and Payments Account is added to the capital fund.', 'It is the money in hand and at the bank. The capital fund changes by the surplus and by capital receipts.'),
  fact('A club that trades in food and drink draws up a Trading Account for that part.', 'A club that trades in food and drink leaves that part out of its accounts, as it does not aim at profit.', 'The members want to know what the trade brings in. Its profit is an income of the club.'),
  fact('A bank overdraft on 31 March is a closing balance on the receipts side of the Receipts and Payments Account.', 'A bank overdraft on 31 March is left out of the Receipts and Payments Account.', 'More was paid than there was, so the balance that closes the account stands on the other side.'),
];

const trueStatements = factTemplate({
  id: 'A39.true-three-statements', conceptId: 'c1', difficulty: 'easy', about: 'the accounts of a club', facts: STATEMENT_FACTS,
  hints: ['Ask two things: did money move, and does the item belong to this year?'],
});

const tfStatements = tfTemplate({ id: 'A39.tf-three-statements', conceptId: 'c1', difficulty: 'easy', facts: STATEMENT_FACTS, hints: ['Cash of any year on one side, income of this year on the other.'] });

// ---------------------------------------------------------------- c3

const RULES = 'Rules of the club: entrance fees and legacies are added to the capital fund. Gifts and grants for a stated purpose are kept in a fund of their own. Everything else that is earned in the year is income.';

const receiptUnderRules = classifyTemplate<'income' | 'capital' | 'fund' | 'owed'>({
  id: 'A39.receipt-under-the-rules',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    income: { label: 'Income of the year', means: 'This is for what the club earns in the year from its members and its activities.' },
    capital: { label: 'Added to the capital fund', means: 'Under the rules this is for entrance fees and legacies.' },
    fund: { label: 'Kept in a special fund', means: 'This is for money that a giver has tied to one purpose.' },
    owed: { label: 'A liability to be settled later', means: 'This is for money that has to be paid back, or that the club has still to earn.' },
  },
  ask: 'How is this receipt treated on 31 March 2026?',
  conventions: [RULES],
  hints: ['Must the club give the money back or still do something for it? Did the giver name a purpose?'],
  items: [
    item('Deposits for lockers, which are returned when a member leaves.', 'owed', 'income', 'The club has to pay the deposits back.'),
    item('Hall hire for a wedding on 20 April 2026, paid in March.', 'owed', 'income', 'The hall is used next year, so the hire is not yet earned.'),
    item('A sponsor’s payment in March for the tournament of June 2026.', 'owed', 'fund', 'The tournament is still to come. Until then the club owes the sponsor its side of the bargain.'),
    item('A bank loan taken to pay for floodlights.', 'owed', 'fund', 'A loan has to be paid back, whatever it is used for.'),
    item('Entrance fees of 40 new members.', 'capital', 'income', 'The rules of this club say so. Another club may take such fees as income.'),
    item('A sum left to the club in the will of a former member, with no purpose named.', 'capital', 'fund', 'It is a legacy. It does not come every year, and no purpose is tied to it.'),
    item('A grant from the town council for a new children’s library.', 'fund', 'income', 'The council named the purpose, so the money waits in a fund until it is spent on it.'),
    item('A member’s gift of money, of which only the interest may be used, for a yearly essay prize.', 'fund', 'capital', 'The gift is tied to the prize for all time.'),
    item('Collections at a dinner that was held for the new swimming pool.', 'fund', 'income', 'People paid for the pool, and the club may not use the money for anything else.'),
    item('Hire of the tennis courts by visitors during the year.', 'income', 'capital', 'The club earned it in the year from its ordinary activities.'),
    item('Sale of worn-out balls and nets.', 'income', 'capital', 'Balls and nets were charged as an expense when they were bought, so what they fetch is a small income.'),
    item('Fines for books that members returned late.', 'income', 'owed', 'The fines are earned in the year and are not paid back.'),
  ],
});

// ---------------------------------------------------------------- c4

const matchFunds = matchTemplate({
  id: 'A39.match-fund-event-and-entry',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'A club keeps a Prize Fund with its own investments, and a Building Fund. Match each event with its entry.',
  heads: ['Event', 'Entry'],
  pairs: [
    ['Prizes are paid', 'Prize Fund Dr. To Bank'],
    ['Interest on the investments of the Prize Fund is received', 'Bank Dr. To Prize Fund'],
    ['Interest on the investments of the Prize Fund is due and not received', 'Accrued Interest Dr. To Prize Fund'],
    ['More investments are bought for the Prize Fund', 'Prize Fund Investments Dr. To Bank'],
    ['An investment of the Prize Fund is sold at a profit: the profit', 'Prize Fund Investments Dr. To Prize Fund'],
    ['The builder is paid for work on the new hall', 'Building Dr. To Bank'],
    ['The new hall is ready: the part of the fund used for it', 'Building Fund Dr. To Capital Fund'],
    ['A member gives money for the new hall', 'Bank Dr. To Building Fund'],
    ['Prizes cost more than the fund contains: the excess', 'Income and Expenditure Dr. To Prize Fund'],
  ],
  hints: ['The fund is credited with what it earns or is given, and debited with what is spent on its purpose.'],
});

const FUND_FACTS: Fact[] = [
  fact('Interest earned by the investments of a prize fund is credited to that fund.', 'Interest earned by the investments of a prize fund is credited to the Income and Expenditure Account.', 'What a fund earns is kept for the purpose of the fund.'),
  fact('When a building fund is used for a building, the building stays an asset, and the amount used goes to the capital fund.', 'When a building fund is used for a building, the cost of the building is deducted from the fund and no asset is shown.', 'The money has become a building. The promise to the givers is kept, so the fund is free.'),
  fact('A loss on the sale of an investment of a special fund reduces that fund.', 'A loss on the sale of an investment of a special fund is charged to the Income and Expenditure Account.', 'The fund bears the losses of its investments, as it enjoys their income.'),
  fact('Interest accrued on the investments of a special fund raises the fund and is an asset.', 'Interest accrued on the investments of a special fund is left out until the money is received.', 'The interest is earned already, so the fund and the assets are both higher.'),
  fact('A special fund whose money is in the ordinary bank account of the club is still shown as a separate item.', 'A special fund whose money is in the ordinary bank account of the club becomes a part of the capital fund.', 'The purpose binds the club, whether the money is invested or not.'),
  fact('Upkeep of a building that was paid for from a building fund is charged to the Income and Expenditure Account.', 'Upkeep of a building that was paid for from a building fund is added to the cost of the building.', 'Upkeep keeps the building as it is. It is an expense of each year.'),
  fact('An excess of prizes over the balance of the prize fund is charged to the Income and Expenditure Account.', 'An excess of prizes over the balance of the prize fund is shown as an asset of the club.', 'Nobody will make the excess good, so the club bears it as an expense.'),
];

const threeFunds = statementsTemplate({
  id: 'A39.three-statements-funds', conceptId: 'c4', difficulty: 'complex', about: 'the special funds of a club', facts: FUND_FACTS,
  hints: ['The fund takes both the good and the bad that belong to its purpose.'],
});

// ---------------------------------------------------------------- c5

const TRADE_FACTS: Fact[] = [
  fact('Wages of the cook in the club’s restaurant are charged before the profit of the restaurant is struck.', 'Wages of the cook in the club’s restaurant are charged with the other salaries of the club.', 'The restaurant should show what it really brings in, so it bears its own costs.'),
  fact('Payments to suppliers of food are adjusted for the creditors at both ends of the year to find the purchases.', 'Payments to suppliers of food are the purchases of the year, whatever the creditors were.', 'Some payments settle last year’s bills, and some bills of this year are still unpaid.'),
  fact('Free drinks for the guests of the annual day are taken out of the cost of the bar and charged to the annual day.', 'Free drinks for the guests of the annual day are entered in the bar as sales at the usual price.', 'The bar did not sell the drinks. The annual day used them, at cost.'),
  fact('Tickets sold for a play and still unpaid by members on 31 March are income of the play.', 'Tickets sold for a play and still unpaid by members on 31 March are left out of the income of the play.', 'The play was held and the members owe the money, so it is earned and is an asset.'),
  fact('Stock of food in the restaurant on 31 March is an asset of the club.', 'Stock of food in the restaurant on 31 March is charged to the year that is ending.', 'It will be used and sold next year.'),
  fact('A loss on the club’s restaurant goes to the expenditure side of the Income and Expenditure Account.', 'A loss on the club’s restaurant is deducted from the restaurant’s stock in the balance sheet.', 'The club bears the loss out of its general income.'),
  fact('Income and cost of a yearly dinner may be shown net, as one surplus or one loss on the dinner.', 'Income and cost of a yearly dinner have to be added to subscriptions and salaries.', 'One figure tells the members at once what the dinner brought in or cost.'),
];

const trueTrade = factTemplate({
  id: 'A39.true-restaurant-and-events', conceptId: 'c5', difficulty: 'easy', about: 'the restaurant and the events of a club', facts: TRADE_FACTS,
  hints: ['An activity bears its own costs, and is credited with all that it earns.'],
});

// ---------------------------------------------------------------- c6

const workingBack = classifyTemplate<'add' | 'less' | 'out' | 'enter'>({
  id: 'A39.from-income-back-to-cash',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    add: { label: 'Add it to the figure of the Income and Expenditure Account', means: 'This is for amounts that moved this year but belong to another year.' },
    less: { label: 'Deduct it from the figure of the Income and Expenditure Account', means: 'This is for amounts of this year for which no money moved this year.' },
    out: { label: 'Leave it out altogether', means: 'This is for items of which no part is ever received or paid in money.' },
    enter: { label: 'Enter it on its own, as that account does not show it', means: 'This is for capital receipts and payments.' },
  },
  ask: 'How is this item treated?',
  conventions: ['A Receipts and Payments Account is being prepared from the Income and Expenditure Account and the two balance sheets. Entrance fees are added to the capital fund.'],
  hints: ['Did money move this year? If it did, is the amount inside the figure of the Income and Expenditure Account?'],
  items: [
    item('Salaries outstanding at the start of the year, when the payment for salaries is worked out.', 'add', 'less', 'The salaries of last year were paid this year.'),
    item('Insurance prepaid at the end of the year, when the payment for insurance is worked out.', 'add', 'less', 'It was paid this year for the next one, so it is not in the expense.'),
    item('Subscriptions received in advance at the end of the year, when the receipts from members are worked out.', 'add', 'less', 'The money came in this year, and is income of the next.'),
    item('Subscriptions due at the start of the year and since received, when the receipts from members are worked out.', 'add', 'less', 'Members paid this year what was income of last year.'),
    item('Salaries outstanding at the end of the year, when the payment for salaries is worked out.', 'less', 'add', 'They are an expense of this year, and nothing has been paid for them yet.'),
    item('Subscriptions due at the end of the year, when the receipts from members are worked out.', 'less', 'add', 'They are income of this year that has not been received.'),
    item('Rent prepaid at the start of the year, when the payment for rent is worked out.', 'less', 'add', 'The club paid it last year.'),
    item('Subscriptions received in advance at the start of the year, when the receipts from members are worked out.', 'less', 'add', 'They are income of this year, but the members had paid last year.'),
    item('Depreciation of the furniture.', 'out', 'less', 'Depreciation is worked out on paper. Nobody pays it or receives it.'),
    item('The yearly transfer from the Life Membership Fund to income.', 'out', 'enter', 'The members paid when they joined. The transfer moves an amount from one account of the club to another.'),
    item('Loss on old furniture that was given away.', 'out', 'enter', 'The furniture had a book value, and nothing was received for it.'),
    item('Entrance fees of the year.', 'enter', 'out', 'The money came in, and went straight to the capital fund.'),
    item('A new mower, bought and paid for.', 'enter', 'out', 'Only its depreciation is in the expenses. The payment is the full price.'),
    item('Fixed deposit placed with the bank.', 'enter', 'out', 'Money left the current account, and there is no expense.'),
  ],
});

// ---------------------------------------------------------------- c7

const CAPITAL_FACTS: Fact[] = [
  fact('An opening statement of affairs includes subscriptions due at the start, even if some were written off later.', 'An opening statement of affairs leaves out subscriptions due at the start that were written off later.', 'On the first day of the year they were still claims. The loss belongs to the year in which they were given up.'),
  fact('A prize fund at the start is deducted from the assets when the opening capital fund is found.', 'A prize fund at the start is a part of the opening capital fund.', 'It is kept for prizes, so it is not free for the general use of the club.'),
  fact('A bank overdraft at the start is a liability in the opening statement of affairs.', 'A bank overdraft at the start is an asset in the opening statement of affairs.', 'The club owes the money to the bank.'),
  fact('A legacy that is capitalised raises the capital fund and does not change the surplus.', 'A legacy that is capitalised raises the capital fund through the surplus of the year.', 'It is added in the balance sheet, beside the surplus.'),
  fact('Assets at the start are taken at their book values, before the depreciation of the year.', 'Assets at the start are taken at their book values, after the depreciation of the year.', 'The depreciation of the year is an expense that comes after the opening date.'),
  fact('A club may have a capital fund that grows in a year of deficit.', 'A club that has a deficit always ends the year with a smaller capital fund.', 'Capitalised receipts, such as legacies, may be larger than the deficit.'),
  fact('Creditors for food on the opening day reduce the opening capital fund.', 'Creditors for food on the opening day are left out of the opening capital fund.', 'They are a debt of the club on that day, and are paid out of its assets.'),
];

const trueCapital = factTemplate({
  id: 'A39.true-capital-fund', conceptId: 'c7', difficulty: 'medium', about: 'the capital fund of a club', facts: CAPITAL_FACTS,
  hints: ['The capital fund on a date = all assets − all liabilities and special funds on that date.'],
});

export const wordTemplates: Template[] = [trueStatements, tfStatements, receiptUnderRules, matchFunds, threeFunds, trueTrade, workingBack, trueCapital].map((t) => twoMarks(t as Template));

/** A76 word templates: who prepares the statement, what counts as cash, the group for each kind of business, interest, dividends and tax, deals that split, deals without cash, foreign currency, and AS 3 beside Ind AS 7. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: who prepares it, and what is cash

const SCOPE: Fact[] = [
  fact('A one person company may leave out the cash flow statement.', 'A one person company must always include a cash flow statement.', 'The Companies Act allows it to leave the statement out of its financial statements.'),
  fact('A small company, as the Act defines it, may leave out the cash flow statement.', 'Only a listed company may leave out the cash flow statement.', 'The relief is for small companies and a few others. Listed companies prepare the statement.'),
  fact('A dormant company may leave out the cash flow statement.', 'A dormant company must send a cash flow statement for every quarter.', 'It has no significant transactions, and the Act gives it this relief.'),
  fact('A private company recognised as a start-up may leave out the cash flow statement if its yearly filings are in order.', 'A public company may leave out the cash flow statement in its first five years.', 'The relief for start-ups is given to private companies only.'),
  fact('An unlisted public company with no exemption has to prepare a cash flow statement.', 'An unlisted public company may leave out the cash flow statement because its shares are not listed.', 'The duty comes from the Companies Act and not from a stock exchange.'),
  fact('A company under Ind AS follows Ind AS 7 for this statement.', 'A company under Ind AS follows AS 3 for this statement.', 'AS 3 is for companies that follow the Accounting Standards.'),
  fact('Moving money from a current account into a cash equivalent is not a cash flow.', 'Moving money from a current account into a cash equivalent is an investing payment.', 'It is a part of managing cash. The total of cash and cash equivalents stays the same.'),
  fact('Three months or less to maturity is counted from the date on which a cash equivalent is bought.', 'Three months or less to maturity is counted from the end of the accounting year.', 'A two-year deposit does not turn into a cash equivalent in its last three months.'),
  fact('Cash that the company cannot freely use is disclosed with a comment.', 'Cash that the company cannot freely use is left out of the accounts.', 'An example is money in a foreign branch that exchange control does not let out.'),
];
const scope = twoMarks(factTemplate({ id: 'A76.true-scope-and-cash', conceptId: 'c1', difficulty: 'easy', about: 'the duty to prepare a cash flow statement and the meaning of cash', facts: SCOPE, hints: ['Remember the four kinds of company that the Act excuses.'] }));

const CASH = {
  cash: { label: 'Cash', means: 'Cash is money in hand and deposits that can be drawn on demand.' },
  equivalent: { label: 'Cash equivalent', means: 'A cash equivalent is short-term, can be turned into a known sum at once, and bears hardly any risk of a change in value.' },
  investing: { label: 'Neither: money placed in it is an investing flow', means: 'Placing money for longer, or at a risk of price changes, is investing for a manufacturer.' },
  operating: { label: 'Neither: it changes with operating flows', means: 'Trading items change with sales and purchases, so they belong to working capital.' },
} as const;
const cashKind = twoMarks(
  classifyTemplate({
    id: 'A76.cash-or-not',
    conceptId: 'c1',
    difficulty: 'easy',
    cats: CASH,
    ask: 'A company that makes paper holds this at the year-end. What is it for the cash flow statement?',
    hints: ['How soon does it become cash, and can its value change before that?'],
    items: [
      item('Notes and coins in the office safe', 'cash', 'equivalent', 'This is cash in hand.'),
      item('Balance of a current account with a bank', 'cash', 'equivalent', 'It can be drawn on demand.'),
      item('US dollars in an account that can be drawn on demand', 'cash', 'investing', 'Foreign currency on demand is cash too. It is shown in rupees at the closing rate.'),
      item('Treasury bill bought 50 days before it falls due', 'equivalent', 'investing', 'It is short-term and its value is known.'),
      item('Bank deposit made for 60 days', 'equivalent', 'cash', 'It cannot be drawn on demand like a current account, but it falls due very soon.'),
      item('Bank deposit made for two years, with one month left', 'investing', 'equivalent', 'The time is counted from the day of the deposit.'),
      item('Shares of a listed company that can be sold any day', 'investing', 'equivalent', 'They can be sold fast, but at a price that nobody knows in advance.'),
      item('Units of a fund that holds shares', 'investing', 'equivalent', 'Their value changes with the market.'),
      item('Government bond that falls due in eight years', 'investing', 'equivalent', 'Its maturity is far away, and its price can move.'),
      item('Sum due in 20 days from a customer for paper sold', 'operating', 'equivalent', 'A claim on a customer is a trade receivable, even if it falls due soon.'),
      item('Advance paid to a supplier of wood pulp', 'operating', 'investing', 'It will be settled in material and not in money.'),
    ],
  }),
);

// ---------------------------------------------------------------- c2: the group follows the business

const GROUPS = {
  operating: { label: 'Operating activities', means: 'Operating flows come from the main business that brings in the revenue.' },
  investing: { label: 'Investing activities', means: 'Investing flows acquire or dispose of long-term assets and of investments that are not cash equivalents.' },
  financing: { label: 'Financing activities', means: 'Financing flows change the size of the owners’ capital and of borrowings, or are paid for their use.' },
  none: { label: 'In none of the three groups', means: 'A deal stays out if no cash or cash equivalent moved.' },
} as const;
const byBusiness = twoMarks(
  classifyTemplate({
    id: 'A76.group-by-kind-of-business',
    conceptId: 'c2',
    difficulty: 'medium',
    cats: GROUPS,
    ask: 'The company follows AS 3. In which group does this flow belong?',
    hints: ['What is the main business of this company? The same payment can belong to different groups in two businesses.'],
    items: [
      item('A builder of flats pays for land on which it will build flats for sale.', 'operating', 'investing', 'For this company land is stock in trade.'),
      item('A hospital pays for land for a new wing.', 'investing', 'operating', 'The land will serve the hospital for years.'),
      item('A dealer in used cars pays for ten cars.', 'operating', 'investing', 'The cars are bought for resale.'),
      item('A courier company pays for ten delivery vans.', 'investing', 'operating', 'The vans will be used and not sold in the course of business.'),
      item('A share broker buys shares to sell them within days on its own account.', 'operating', 'investing', 'Securities held for dealing are like goods in a shop.'),
      item('A cement company buys shares of a power company to keep them.', 'investing', 'operating', 'It holds them as an investment.'),
      item('A bank gives a housing loan to a customer.', 'operating', 'investing', 'Lending is the main business of a bank.'),
      item('A textile mill gives a two-year loan to another company.', 'investing', 'financing', 'The mill is the lender here. Lending is not its main business.'),
      item('A toy maker pays wages to its own workers for building a store that it will use.', 'investing', 'operating', 'The wages create a long-term asset and are added to its cost.'),
      item('A drug company pays for research that it charges to profit.', 'operating', 'investing', 'No asset is recorded, and the cost is an expense of the main business.'),
      item('A hotel company takes a loan to renovate its rooms.', 'financing', 'investing', 'Taking the loan is financing. Spending the money on the rooms is investing.'),
      item('A tea company buys back some of its own shares.', 'financing', 'investing', 'It returns money to its owners.'),
      item('A steel company issues shares to the owners of a mine in payment for the mine.', 'none', 'investing', 'No cash moved.'),
      item('A leather company moves money from its current account into a 45-day deposit.', 'none', 'investing', 'Cash became a cash equivalent, so the total is unchanged.'),
    ],
  }),
);

const NET: Scene[] = [
  {
    stem: 'A company borrowed ₹ 50 lakh for 60 days, repaid it, and did the same three more times in the year. How may AS 3 let it show these flows?',
    correct: 'At the net figure, as turnover is quick and maturities are short',
    wrong: [
      err('Only gross, with receipts and payments of ₹ 2 crore each', 'Took the general rule as one without exceptions.', 'Gross figures are the rule, but AS 3 allows net figures for items with a quick turnover, large sums and short maturities.', true),
      err('Not at all, as the loans were repaid within the year', 'Took a repaid loan for a deal without cash.', 'Cash came in and went out. Only the way of showing it is open.'),
      err('Under operating, as loans of 60 days are like trade credit', 'Judged by the length of the loan.', 'They are still borrowings, so they belong to financing.'),
    ],
    why: 'Borrowings with a maturity of three months or less are an example that AS 3 gives.',
  },
  {
    stem: 'An estate agent collects rent of ₹ 80 lakh from tenants, keeps 5% as its fee and passes the rest to the owners. What does its cash flow statement show, if it uses the option for flows on behalf of customers?',
    correct: '₹ 4 lakh received, under operating activities',
    wrong: [
      err('₹ 80 lakh received and ₹ 76 lakh paid, under financing', 'Took the money of the owners for borrowed money.', 'The agent passes on what belongs to its customers. This is its main business.', true),
      err('₹ 80 lakh received, under operating activities, and no payment', 'Forgot what was passed on.', '₹ 76 lakh went to the owners.'),
      err('Nothing, as the rent belongs to the owners', 'Left out the fee.', 'The fee of ₹ 4 lakh is the agent’s own income.'),
    ],
    why: 'AS 3 allows a net figure when the flows reflect the activities of the customer. Rent collected for owners is an example. 5% of ₹ 80 lakh = ₹ 4 lakh.',
  },
  {
    stem: 'A company sold old plant for ₹ 30 lakh and bought new plant for ₹ 90 lakh. Its accountant wants one line, “Plant, net ₹ 60 lakh”. Is that right under AS 3?',
    correct: 'No, the receipt and the payment are shown separately',
    wrong: [
      err('Yes, as both flows belong to the investing group', 'Took one group for one line.', 'Major classes of receipts and payments of a group are shown gross.', true),
      err('Yes, as the net figure gives the same total', 'Looked only at the total.', 'The reader wants to know how much is being put into plant, and how much comes from sales.'),
      err('No, as the sale of old plant belongs to operating activities', 'Moved the sale to another group.', 'Both the sale and the purchase of plant are investing.'),
    ],
    why: 'The exceptions cover flows for customers and items with a quick turnover and short maturities. Plant is neither.',
  },
  {
    stem: 'A company hedges the dollar price of a machine it has ordered with a forward contract, and pays ₹ 2 lakh to settle the contract. Where does the payment belong?',
    correct: 'Investing, the same group as the machine it protects',
    wrong: [
      err('Financing, as a forward contract is made with a bank', 'Judged by the other party.', 'The bank has lent nothing. The contract protects a purchase.', true),
      err('Operating, as an exchange loss is a cost of trading', 'Took the machine for trading stock.', 'The hedge serves the purchase of a long-term asset.'),
      err('No group, as an exchange difference is not a cash flow', 'Mixed up a paid sum with an unrealised difference.', 'The company paid ₹ 2 lakh in cash.'),
    ],
    why: 'When a contract is accounted for as a hedge, its flows go with those of the position that is hedged.',
  },
  {
    stem: 'A maker of machines lets some machines on finance lease and receives ₹ 12 lakh, of which ₹ 3 lakh is finance income. It is not a financial enterprise. Which statement about the interest part under AS 3 is right?',
    correct: '₹ 3 lakh is interest received, an investing receipt',
    wrong: [
      err('₹ 3 lakh is interest received, a financing receipt', 'Followed the word finance.', 'Financing is about money raised by the company itself. Here it receives a return.', true),
      err('₹ 12 lakh is interest received, an investing receipt', 'Took the whole rental as interest.', '₹ 9 lakh recovers the price of the machines.'),
      err('Nothing is shown until the lease ends', 'Waited for the end of the lease.', 'Each rental is received in cash and shown in its year.'),
    ],
    why: 'For an enterprise that is not financial, interest received is an investing flow.',
  },
  {
    stem: 'A company under Ind AS spends ₹ 40 lakh on a new product: ₹ 25 lakh on research charged to profit, and ₹ 15 lakh on development recorded as an intangible asset. All is paid in cash. What goes under investing?',
    correct: '₹ 15 lakh, as only this part created a recorded asset',
    wrong: [
      err('₹ 40 lakh, as the whole project looks to the future', 'Judged by the purpose.', 'Under Ind AS 7 only spending that leads to a recorded asset can be investing.', true),
      err('₹ 25 lakh, as research comes first', 'Chose the part that is an expense.', 'Research was charged to profit, so it is operating.'),
      err('Nothing, as no machine was bought', 'Thought only of plant.', 'Intangible assets are long-term assets too.'),
    ],
    why: 'The test in Ind AS 7 is simple: did the payment lead to an asset in the Balance Sheet?',
  },
  {
    stem: 'A finance company takes deposits from members and lends to them as its main business. It also pays a dividend to its shareholders. Which of these flows is NOT operating under AS 3?',
    correct: 'The dividend paid to its shareholders',
    wrong: [
      err('The interest paid to members on their deposits', 'Used the rule for a manufacturer.', 'For a financial enterprise, interest paid is a cost of its main business.', true),
      err('The interest received from members on loans', 'Used the rule for a manufacturer.', 'It is the revenue of a lender.'),
      err('The loans given to members in the year', 'Took a loan for an investment.', 'Giving loans is what this company does for a living.'),
    ],
    why: 'Dividends paid are a reward to the owners and stay under financing for every enterprise.',
  },
  {
    stem: 'A company pays an advance of ₹ 6 lakh for a machine that will be delivered next year. The Balance Sheet shows it under long-term loans and advances. Where does the cash flow statement show it?',
    correct: 'Investing, as it is a payment towards a long-term asset',
    wrong: [
      err('Operating, as advances are a part of working capital', 'Went by the word advance.', 'An advance for goods or services is operating. This one is for a machine.', true),
      err('Financing, as the maker of the machine is given a loan', 'Took an advance for a loan.', 'The advance will be settled by a machine and not by money.'),
      err('Nowhere this year, as the machine has not come yet', 'Followed the machine and not the cash.', 'The cash went out this year.'),
    ],
    why: 'The group depends on what is paid for. The place in the Balance Sheet does not settle it.',
  },
];
const netScenes = twoMarks(sceneTemplate({ id: 'A76.scenes-on-groups-and-net-figures', conceptId: 'c2', difficulty: 'complex', scenes: NET, hints: ['First name the group. Then ask whether the figure is gross or net, and which part of it counts.'] }));

const groupTf = twoMarks(
  tfTemplate({
    id: 'A76.tf-groups',
    conceptId: 'c2',
    difficulty: 'easy',
    facts: [
      fact('Land bought by a builder for flats that it will sell is an operating payment.', 'Land bought by a builder for flats that it will sell is an investing payment.', 'For the builder this land is stock in trade.'),
      fact('A loan given by a textile mill to another company is an investing payment.', 'A loan given by a textile mill to another company is a financing payment.', 'Financing is about money that the mill raises for itself. Here it is the lender.'),
      fact('Wages paid for building the company’s own store are an investing payment.', 'Wages paid for building the company’s own store are an operating payment.', 'They are a part of the cost of a long-term asset.'),
      fact('Royalty received by a company that lives on its patents is an operating receipt.', 'Royalty received by a company that lives on its patents is a financing receipt.', 'It is the revenue of the main business.'),
      fact('Money received when shares of another company are sold is an investing receipt for a manufacturer.', 'Money received when shares of another company are sold is a financing receipt for a manufacturer.', 'The company sells an investment. It does not raise capital.'),
      fact('Money received when the company’s own shares are issued is a financing receipt.', 'Money received when the company’s own shares are issued is an investing receipt.', 'The company raises capital from its owners.'),
      fact('A payment to settle a hedge goes to the same group as the item that is hedged.', 'A payment to settle a hedge is always a financing payment.', 'A hedge of a machine’s price follows the machine to investing.'),
      fact('Refund of an advance given for a machine is an investing receipt.', 'Refund of an advance given for a machine is an operating receipt.', 'The advance was an investing payment, and the refund undoes it.'),
      fact('Purchase and sale of plant are shown on separate lines.', 'Purchase and sale of plant are shown as one net line.', 'AS 3 asks for gross figures for the major classes of flows.'),
    ],
    hints: ['What does the company live on, and who gives money to whom?'],
  }),
);

// ---------------------------------------------------------------- c3: interest, dividends and tax

const RETURNS: Fact[] = [
  fact('Interest that was added to the cost of a building is still included in the total interest paid.', 'Interest that was added to the cost of a building is left out of the interest paid.', 'AS 3 asks for the total paid, whether it was charged to profit or capitalised under AS 16.'),
  fact('Interest and dividends received and paid are each disclosed separately.', 'Interest received is deducted from interest paid, and only the net sum is disclosed.', 'Netting would hide both the cost of borrowing and the return on investments.'),
  fact('Tax on the sale of a factory building, if it can be identified, goes with the sale under investing.', 'Tax on the sale of a factory building goes under financing, as it is a payment to the State.', 'Tax follows a deal to its group only when it can be linked to it.'),
  fact('When tax is split between groups, the total tax paid is disclosed as well.', 'When tax is split between groups, only the operating part has to be disclosed.', 'The reader can then see the full sum paid in taxes.'),
  fact('Tax that cannot be linked to a deal of another group is an operating flow.', 'Tax that cannot be linked to a deal of another group is spread equally over the three groups.', 'Any other split would be a guess.'),
  fact('A refund of income tax on trading profits is an operating receipt.', 'A refund of income tax on trading profits is an investing receipt.', 'It undoes a part of an operating payment.'),
  fact('Dividend received by an insurance company on its investments is an operating receipt.', 'Dividend received by an insurance company on its investments is a financing receipt.', 'An insurer is a financial enterprise. Income from its investments is part of its main business.'),
  fact('Interest received by a manufacturer on a loan to its supplier is an investing receipt.', 'Interest received by a manufacturer on a loan to its supplier is a financing receipt.', 'It is the return on money that the company has lent.'),
];
const returns = twoMarks(factTemplate({ id: 'A76.true-interest-dividends-and-tax', conceptId: 'c3', difficulty: 'medium', about: 'interest, dividends and tax under AS 3', facts: RETURNS, hints: ['Who pays, who receives, and what is the main business of the company?'] }));

// ---------------------------------------------------------------- c4: deals that split

const splitMatch = twoMarks(
  matchTemplate({
    id: 'A76.match-deal-and-place',
    conceptId: 'c4',
    difficulty: 'easy',
    intro: 'A manufacturer follows AS 3. Match each flow with its place in the cash flow statement.',
    heads: ['Flow', 'Place'],
    pairs: [
      ['Insurance money for stock lost in an earthquake', 'Operating, as an extraordinary item'],
      ['Insurance money for a factory lost in an earthquake', 'Investing, as an extraordinary item'],
      ['Tax on the trading profit', 'Operating, on a line of its own'],
      ['Interest within an instalment for a machine', 'Financing, as interest paid'],
      ['Price within an instalment for a machine', 'Investing, as a payment for plant'],
      ['New rate applied to dollars in the bank', 'After the three groups'],
      ['Debentures given for a building', 'Outside the statement'],
      ['Commission earned by selling another firm’s goods', 'Operating, as a receipt from the main business'],
    ],
    hints: ['One payment can have two parts, and each part goes to its own group.'],
  }),
);

const SPLIT: Scene[] = [
  {
    stem: 'A manufacturer settles a loan of ₹ 10 lakh and the interest of ₹ 80,000 due on it. The lender takes equity shares worth ₹ 6 lakh for a part of the loan and cash for all the rest. How is this shown under AS 3?',
    correct: 'Under financing: loan repaid ₹ 4 lakh and interest paid ₹ 80,000',
    wrong: [
      err('Under financing: loan repaid ₹ 10 lakh, shares issued ₹ 6 lakh, interest paid ₹ 80,000', 'Showed the shares as if cash had come in and gone out.', 'The part settled in shares moved no cash. It is described elsewhere.', true),
      err('Loan repaid ₹ 4 lakh under financing, and interest of ₹ 80,000 under operating', 'Used the rule for a financial enterprise.', 'A manufacturer shows interest paid under financing.'),
      err('Nothing, as the loan was settled in shares', 'Left out the cash part.', 'Only ₹ 6 lakh was settled in shares.'),
    ],
    why: '10 − 6 = ₹ 4 lakh of the loan was paid in cash, and the interest was paid in cash too.',
  },
  {
    stem: 'A company under Ind AS leases a warehouse for eight years and pays ₹ 6,00,000 this year: ₹ 2,00,000 of interest and ₹ 4,00,000 of the lease liability. It is not a financial entity. Which entry is right?',
    correct: '₹ 6,00,000 under financing, with the interest shown apart',
    wrong: [
      err('₹ 6,00,000 under operating, as rent is a cost of the business', 'Kept the old view of rent.', 'Under Ind AS 116 the lease is a liability of the lessee. Paying it off is financing.', true),
      err('₹ 4,00,000 under investing and ₹ 2,00,000 under financing', 'Took the right to use the warehouse as bought with these payments.', 'The right was recorded without cash at the start. Payments reduce a liability.'),
      err('Nothing, as the lease was recorded without cash', 'Applied the treatment of the start to later payments.', 'The first entry moves no cash, but each payment does.'),
    ],
    why: 'Payments for short-term leases and leases of low value, which are not in the lease liability, stay under operating.',
  },
  {
    stem: 'Land was sold for ₹ 60 lakh. Tax of ₹ 7 lakh on the gain is worked out separately in the assessment and paid in the year. Total tax paid is ₹ 25 lakh. Where does the tax go?',
    correct: '₹ 18 lakh under operating and ₹ 7 lakh under investing',
    wrong: [
      err('₹ 25 lakh under operating, as all taxes are operating', 'Took the general rule as one without exceptions.', 'Tax that can be specifically identified with an investing deal follows it.', true),
      err('₹ 25 lakh under investing, as land was sold in the year', 'Moved all the tax.', 'Only the part on the gain belongs to the land.'),
      err('₹ 7 lakh under operating and ₹ 18 lakh under investing', 'Turned the parts round.', 'The tax on the land is ₹ 7 lakh.'),
    ],
    why: '25 − 7 = ₹ 18 lakh. The total of ₹ 25 lakh is disclosed as well.',
  },
  {
    stem: 'An earthquake destroyed stock and a shed of a company under AS 3. The insurer paid ₹ 9 lakh for the stock and ₹ 14 lakh for the shed. The company treats the event as extraordinary, and marks each receipt so. Where does it show the money?',
    correct: '₹ 9 lakh under operating and ₹ 14 lakh under investing',
    wrong: [
      err('₹ 23 lakh in a fourth group for extraordinary items', 'Added a group that AS 3 does not have.', 'Extraordinary flows stay in the three groups and are disclosed separately there.', true),
      err('₹ 23 lakh under operating, as insurance is a cost of the business', 'Went by the source of the money.', 'What counts is what the money replaces. The shed is a long-term asset.'),
      err('₹ 14 lakh under operating and ₹ 9 lakh under investing', 'Turned the parts round.', 'Stock is operating, and a shed is investing.'),
    ],
    why: 'Each claim goes to the group of the asset that was lost.',
  },
  {
    stem: 'A bank pays ₹ 12 lakh a month towards the loan that a manufacturer took from another bank, by debit to the manufacturer’s account. Of this, ₹ 3 lakh is interest. What does the manufacturer show for a month?',
    correct: '₹ 9 lakh of loan repaid and ₹ 3 lakh of interest, under financing',
    wrong: [
      err('Nothing, as the bank and not the company made the payment', 'Took a payment by the bank for a deal without cash.', 'The bank debited the company’s account, so the cash of the company went out.', true),
      err('₹ 9 lakh under financing and ₹ 3 lakh under operating', 'Used the rule for a financial enterprise.', 'For a manufacturer, interest paid is financing.'),
      err('₹ 12 lakh under financing on one line for the loan', 'Put interest and principal together.', 'Interest paid has to be disclosed separately.'),
    ],
    why: 'A standing instruction to the bank changes who presses the button, not whose cash is used.',
  },
  {
    stem: 'A company sold a branch for ₹ 48 lakh in cash. The branch had plant of ₹ 30 lakh, stock of ₹ 10 lakh and debtors of ₹ 5 lakh. How does AS 3 want the ₹ 48 lakh to be shown?',
    correct: '₹ 48 lakh under investing, on a separate line for the business sold',
    wrong: [
      err('₹ 33 lakh under investing and ₹ 15 lakh under operating', 'Split the price by the kind of asset.', 'A business unit is sold as a whole, and its flow is shown as one.', true),
      err('₹ 48 lakh under operating, as a branch belongs to the main business', 'Took the sale of a branch as sales to customers.', 'The company gave up a part of its business. This is a disposal.'),
      err('₹ 3 lakh under investing, which is the profit on the sale', 'Took the profit as the flow.', 'The whole price came in as cash.'),
    ],
    why: 'The stock and debtors of the branch are also left out of the changes in working capital.',
  },
  {
    stem: 'A manufacturer issued debentures of ₹ 40 lakh at a discount of 5% and paid ₹ 60,000 to the managers of the issue. Which figures belong to the financing group?',
    correct: '₹ 38 lakh received, and ₹ 60,000 of issue expenses paid',
    wrong: [
      err('₹ 40 lakh received, and ₹ 60,000 of issue expenses paid', 'Took the face value as cash.', 'The discount was never received.', true),
      err('₹ 40 lakh received, and ₹ 2 lakh of discount paid', 'Showed the discount as a payment.', 'No one was paid the discount. It lowered the receipt.'),
      err('₹ 38 lakh received, with the ₹ 60,000 under operating', 'Moved the issue expenses.', 'They were paid to raise the money, so they go with it.'),
    ],
    why: '40 − 5% of 40 = ₹ 38 lakh came in.',
  },
  {
    stem: 'A manufacturer keeps ₹ 20 lakh in a deposit for eight months. On maturity it receives ₹ 21 lakh and puts ₹ 21 lakh into a new deposit for eight months. How is the maturity shown under AS 3?',
    correct: '₹ 21 lakh received and ₹ 21 lakh paid, all under investing',
    wrong: [
      err('Nothing, as the money only moved from one deposit to another', 'Took a deposit of eight months as a cash equivalent.', 'Eight months is too long. The old deposit came back as cash, and new cash was placed.', true),
      err('₹ 1 lakh received under financing, as it is interest', 'Took interest received as financing.', 'It is a return on an investment, so it is investing.'),
      err('₹ 21 lakh received under operating, as it is working money', 'Judged by the future use of the money.', 'A deposit that is not a cash equivalent is an investment.'),
    ],
    why: 'The interest of ₹ 1 lakh is on its own line. Gross figures show how much is placed and how much comes back.',
  },
];
const split = twoMarks(sceneTemplate({ id: 'A76.scenes-on-deals-with-two-parts', conceptId: 'c4', difficulty: 'complex', scenes: SPLIT, hints: ['Divide the sum into its parts first, and then find the group for each.'] }));

// ---------------------------------------------------------------- c5: deals without cash, and whole businesses

const NON_CASH: Fact[] = [
  fact('A machine taken over for debentures is described outside the cash flow statement.', 'A machine taken over for debentures is shown under both investing and financing.', 'No cash moved. The notes tell the reader about the deal.'),
  fact('A loan turned into equity shares of the borrower is left out of its cash flow statement.', 'A loan turned into equity shares of the borrower is shown as a loan repaid.', 'The lender became a shareholder, and nobody paid anything.'),
  fact('If part of a price is paid in cash and the rest in shares, the cash part is shown.', 'If part of a price is paid in cash and the rest in shares, the whole deal is left out.', 'Only the part without cash is left out.'),
  fact('The purchase of a business for cash is shown separately under investing.', 'The purchase of a business for cash is spread over the lines for each asset taken over.', 'The reader can then tell growth by purchase from growth by building.'),
  fact('Cash received for a business sold is not deducted from cash paid for a business bought.', 'Cash received for a business sold is deducted from cash paid for a business bought.', 'AS 3 asks for the two sums separately.'),
  fact('An investor shows only the flows between itself and its associate, such as dividends.', 'An investor adds its share of the associate’s cash flows to its own.', 'What the associate pays to others is not cash of the investor.'),
  fact('Preference shares converted into equity shares appear in none of the three groups.', 'Preference shares converted into equity shares are shown as redeemed and as issued.', 'The holders exchanged one kind of share for another.'),
  fact('Plant taken on by accepting the seller’s bank loan in full payment is a deal without cash.', 'Plant taken on by accepting the seller’s bank loan in full payment is an investing payment.', 'The company took over a debt. It will show financing payments when it repays the loan.'),
  fact('Goods given in exchange for a vehicle bring no line to the cash flow statement.', 'Goods given in exchange for a vehicle are an operating receipt and an investing payment.', 'Goods and a vehicle changed hands, and no money did.'),
];
const nonCash = twoMarks(factTemplate({ id: 'A76.true-deals-without-cash', conceptId: 'c5', difficulty: 'easy', about: 'deals without cash and the purchase of a business', facts: NON_CASH, hints: ['Follow the bank account of the company, and nothing else.'] }));

// ---------------------------------------------------------------- c6: foreign currency

const FOREIGN: Fact[] = [
  fact('A receipt in dollars is recorded at the rate of the day on which it came in.', 'A receipt in dollars is recorded at the closing rate of the year.', 'The flow has the value of its own day.'),
  fact('An average rate for a month may be used if the result is much the same.', 'An average rate may never be used for flows in foreign currency.', 'It saves work when there are many receipts and the rate hardly moves.'),
  fact('An unrealised exchange gain is not a cash flow.', 'An unrealised exchange gain on a loan is a financing receipt.', 'Only the rupee value of a balance changed, and nothing was received.'),
  fact('An unrealised exchange loss on a dollar loan is added back to profit under the indirect method.', 'An unrealised exchange loss on a dollar loan is an operating payment under the indirect method.', 'It lowered the profit without any payment.'),
  fact('The effect of new rates on foreign cash held is a separate line in the reconciliation of cash.', 'The effect of new rates on foreign cash held is hidden in the largest of the three groups.', 'It is no flow, but without it the opening and closing cash would not agree.'),
  fact('A dollar loan is repaid at the rate of the day of payment, and that rupee sum is the financing payment.', 'A dollar loan is shown as repaid at the rate of the day on which it was taken.', 'The rupees that left the bank depend on the rate of the day.'),
  fact('An exporter’s receivable in dollars that is still unpaid at the year-end has brought no cash.', 'An exporter’s receivable in dollars is shown as cash at the closing rate.', 'Restating it at the closing rate changes profit and receivables, and not cash.'),
  fact('Flows of a foreign subsidiary are translated at the rates of the days of the flows.', 'Flows of a foreign subsidiary are translated at the opening rate of the year.', 'A weighted average rate can take their place if it comes close to them.'),
];
const foreign = twoMarks(factTemplate({ id: 'A76.true-foreign-currency', conceptId: 'c6', difficulty: 'medium', about: 'foreign currency in a cash flow statement', facts: FOREIGN, hints: ['Did money move, or did only its rupee value change?'] }));

// ---------------------------------------------------------------- c7: the two standards

const WHICH = {
  as3: { label: 'AS 3 only', means: 'AS 3 has rules for extraordinary items, which Ind AS do not know.' },
  ind: { label: 'Ind AS 7 only', means: 'Ind AS 7 has rules and disclosures that AS 3 does not contain.' },
  both: { label: 'Both AS 3 and Ind AS 7', means: 'This answer is for rules on which the two standards agree.' },
  neither: { label: 'Neither of them', means: 'This answer is for rules that are found in neither standard, as it applies in India.' },
} as const;
const standards = twoMarks(
  classifyTemplate({
    id: 'A76.which-standard-says-so',
    conceptId: 'c7',
    difficulty: 'medium',
    cats: WHICH,
    ask: 'Which standard, as it applies in India in 2026-27, contains this rule?',
    hints: ['Begin with what the two have in common. Then recall the points on which Ind AS 7 goes further.'],
    items: [
      item('Extraordinary items are shown separately within each group.', 'as3', 'both', 'Under Ind AS nothing may be called extraordinary.'),
      item('Insurance money after an earthquake is disclosed as an extraordinary flow.', 'as3', 'ind', 'Under Ind AS 7 it goes to its group without that name.'),
      item('An overdraft repayable on demand, if it is a regular part of managing cash, is a part of cash and cash equivalents.', 'ind', 'both', 'AS 3 has no rule on overdrafts.'),
      item('The change in liabilities from financing is explained, with cash and non-cash changes.', 'ind', 'as3', 'Ind AS 7 wants readers to follow borrowings from the opening to the closing balance.'),
      item('Terms and amounts of arrangements in which a finance provider pays the suppliers are disclosed.', 'ind', 'as3', 'This was added for years that begin on or after 1 April 2025.'),
      item('Buying more shares of a subsidiary that is already controlled is a financing flow.', 'ind', 'both', 'It is a deal between owners. AS 3 says nothing about it.'),
      item('Interest paid by a manufacturer is a financing flow.', 'both', 'as3', 'The two standards agree on interest in India.'),
      item('Dividends paid are a financing flow.', 'both', 'as3', 'This holds under both, for every kind of business.'),
      item('The direct method or the indirect method may be used.', 'both', 'ind', 'Both allow either method. SEBI asks listed companies for the indirect method.'),
      item('Tax is operating, unless it can be linked to an investing or financing deal.', 'both', 'as3', 'The rule is the same in both.'),
      item('A manufacturer may choose to show interest paid under operating activities.', 'neither', 'ind', 'International IAS 7 long allowed such a choice, but Ind AS 7 took it out for India.'),
      item('Depreciation is listed as a receipt of cash.', 'neither', 'both', 'It is added back to profit because it used no cash. It never brings cash in.'),
      item('A bonus issue is a financing receipt.', 'neither', 'both', 'No cash comes in with a bonus issue.'),
    ],
  }),
);

const COMPARE: Fact[] = [
  fact('Ind AS 7 asks for a note that explains changes in liabilities from financing.', 'AS 3 asks for a note that explains changes in liabilities from financing.', 'AS 3 has no such note.'),
  fact('In consolidated accounts under Ind AS 7, cash taken over with a subsidiary lowers the payment for it.', 'In consolidated accounts under Ind AS 7, cash taken over with a subsidiary is an operating receipt.', 'The price is shown net of the cash that came with the subsidiary.'),
  fact('Under Ind AS 7 only spending that leads to a recorded asset can be investing.', 'Under Ind AS 7 research charged to profit is investing.', 'Research charged to profit is an operating payment.'),
  fact('A lessee under Ind AS shows the principal part of lease payments under financing.', 'A lessee under Ind AS shows the principal part of lease payments under operating.', 'It repays a lease liability.'),
  fact('Ind AS 7 has no category for extraordinary items.', 'Ind AS 7 puts extraordinary items into a fourth group.', 'Under Ind AS 1 no item may be presented as extraordinary.'),
  fact('Selling a part of a subsidiary while keeping control is a financing flow under Ind AS 7.', 'Selling a part of a subsidiary while keeping control is an investing flow under Ind AS 7.', 'It is treated as a deal between owners of the group.'),
  fact('In India both standards put a manufacturer’s interest received under investing.', 'In India both standards put a manufacturer’s interest received under operating.', 'It is a return on an investment.'),
  fact('AS 3 does not say where a bank overdraft belongs.', 'AS 3 names a bank overdraft as a part of cash equivalents.', 'The standard is silent. An overdraft is commonly treated as a borrowing.'),
  fact('Ind AS 7 asks for disclosure of supplier finance arrangements.', 'AS 3 asks for disclosure of supplier finance arrangements.', 'In such an arrangement a finance provider pays the suppliers, and the company pays the provider later.'),
];
const compare = twoMarks(statementsTemplate({ id: 'A76.three-statements-on-the-two-standards', conceptId: 'c7', difficulty: 'complex', about: 'AS 3 and Ind AS 7 in India', facts: COMPARE, hints: ['Take each statement by itself, and name the standard it speaks of.'] }));

export const wordTemplates: Template[] = [scope, cashKind, byBusiness, netScenes, groupTf, returns, splitMatch, split, nonCash, foreign, standards, compare];

/**
 * E25 word templates: the principles a bank works by, kinds of deposit and loan, agency and utility
 * services, types of banks, the two sides of a bank's balance sheet, and what limits credit creation.
 */
import { builders, type Label, type PickItem, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, statements, twoStatements, pick } = builders('E25');

// ---------------------------------------------------------------- c1: principles

type Principle = 'liquidity' | 'profit' | 'safety' | 'solvency' | 'secrecy';
const PRINCIPLE: Record<Principle, Label> = {
  liquidity: { name: 'Liquidity', why: 'Liquidity is about having cash ready when depositors ask for it.' },
  profit: { name: 'Profitability', why: 'Profitability is about earning more on loans and investments than is paid out in interest and costs.' },
  safety: { name: 'Safety of funds', why: 'Safety is about lending with care, so that the money lent comes back.' },
  solvency: { name: 'Solvency', why: 'Solvency is about having enough capital for assets to exceed debts even after losses.' },
  secrecy: { name: 'Secrecy', why: 'Secrecy is about not disclosing a customer’s affairs without a proper reason.' },
};
const p = (is: Principle, near: Principle, text: string, because: string): Scene<Principle> => ({ text, is, near, because });

export const PRINCIPLE_SCENES: Scene<Principle>[] = [
  p('liquidity', 'solvency', 'A branch keeps extra notes in its vault before a festival because many customers will want to withdraw cash.', 'The bank is making sure that cash is ready when depositors ask for it.'),
  p('liquidity', 'profit', 'A bank holds part of its funds in securities that can be turned into cash within a day, though they earn less than loans.', 'It gives up some income so that it can get cash quickly.'),
  p('profit', 'liquidity', 'A bank moves idle cash, beyond what it needs for withdrawals, into loans that earn interest.', 'The aim is to earn income on money that was earning nothing.'),
  p('profit', 'safety', 'A bank compares the interest it earns on loans with the interest it pays on deposits and widens the gap.', 'The gap between the two is the main source of a bank’s profit.'),
  p('safety', 'profit', 'A bank refuses a loan at a high rate of interest because the borrower has failed to repay three earlier loans.', 'Getting the money back comes before the high rate offered.'),
  p('safety', 'solvency', 'A bank checks a borrower’s business plan and takes the title papers of a shop as security before lending.', 'The checks and the security make repayment more certain.'),
  p('solvency', 'liquidity', 'Owners of a bank bring in more share capital so that it can absorb heavy losses and still pay all it owes.', 'More capital keeps assets above debts even after losses.'),
  p('solvency', 'safety', 'A regulator asks a bank whether its total assets would still exceed its total debts if a tenth of its loans went bad.', 'The test compares all assets with all debts after a loss.'),
  p('secrecy', 'safety', 'A bank officer declines to tell a caller how much money a neighbour has in the bank.', 'A customer’s account is not disclosed to others.'),
];

export const principleTemplate = classify('principle', 'c1', 'easy', {
  ask: 'Which principle of banking is at work?',
  labels: PRINCIPLE,
  scenes: PRINCIPLE_SCENES,
  hint: 'What is the bank protecting here: ready cash, income, repayment of loans, its capital or the customer’s privacy?',
});

export const BANK_FACTS: StatementBank = {
  trues: [
    ['A commercial bank stands between those who save and those who borrow', 'It takes deposits from people with money to spare and lends to people who need it.'],
    ['A bank’s deposits are widely accepted in payment of debts', 'People settle dues by moving bank deposits, by cheque, card or phone.'],
    ['Liquidity and profitability pull a bank in opposite directions', 'Cash is the most liquid asset but earns nothing; loans earn well but cannot be called back at once.'],
    ['A bank can be solvent and yet be short of cash', 'Its assets may exceed its debts while most of them are tied up in long loans.'],
    ['A bank’s own capital is small compared with its deposits', 'Most of what a bank lends is depositors’ money, which is why safety matters so much.'],
    ['Interest on loans is the main income of a commercial bank', 'Banks lend at a higher rate than they pay on deposits, and also earn fees and income from investments.'],
  ],
  falses: [
    ['A commercial bank lends only the money of its shareholders', 'Took capital for the whole of a bank’s funds.', 'Most of its funds are deposits from the public.'],
    ['A bank that keeps all its deposits as cash earns the most profit', 'Took ready cash for income.', 'Cash earns nothing; a bank earns by lending and investing.'],
    ['A loan at the highest rate of interest is always the best loan', 'Put income before repayment.', 'A high rate is of no use if the loan is not repaid.'],
    ['A bank is liquid when its assets are more than its debts', 'Took solvency for liquidity.', 'That is solvency. Liquidity means having cash when it is asked for.'],
    ['A bank must publish the balances of its customers', 'Dropped the principle of secrecy.', 'Customers’ accounts are kept confidential, except where the law requires disclosure.'],
    ['A commercial bank does not aim at profit', 'Mixed it up with the central bank.', 'A commercial bank is run for profit; the central bank works in the public interest.'],
  ],
};

export const bankFactsTemplate = twoStatements('bank-facts', 'c1', 'complex', 'commercial banks', 'Keep liquidity (ready cash) and solvency (assets above debts) apart.', BANK_FACTS);

// ---------------------------------------------------------------- c2: deposits

type Deposit = 'current' | 'savings' | 'fixed' | 'recurring';
const DEPOSIT: Record<Deposit, Label> = {
  current: { name: 'Current account', why: 'A current account is for businesses that pay in and draw out many times a day.' },
  savings: { name: 'Savings account', why: 'A savings account is for people who save from their income and still want to draw money when needed.' },
  fixed: { name: 'Fixed deposit', why: 'A fixed deposit is one sum placed for an agreed period.' },
  recurring: { name: 'Recurring deposit', why: 'A recurring deposit builds up by equal instalments, usually monthly.' },
};
const d = (is: Deposit, near: Deposit, text: string, because: string): Scene<Deposit> => ({ text, is, near, because });

export const DEPOSIT_SCENES: Scene<Deposit>[] = [
  d('current', 'savings', 'A wholesaler in Indore pays suppliers by cheque thirty times a day and wants no limit on withdrawals.', 'Frequent business payments without limit call for a current account.'),
  d('current', 'savings', 'A trading company wants an account on which the bank may later allow an overdraft. It does not expect interest on the balance.', 'An overdraft goes with a current account, on which banks usually pay no interest.'),
  d('current', 'fixed', 'A transport firm receives and pays out large sums every day and must be able to draw any amount at any time.', 'Daily business receipts and payments need a current account.'),
  d('savings', 'current', 'A school teacher receives a salary in the bank, draws a part of it for household needs and earns a little interest on the rest.', 'It is used for saving from income while money can still be drawn.'),
  d('savings', 'recurring', 'A tailor puts in whatever is left at the end of each week, a different sum each time, and draws some when needed.', 'Sums vary and can be drawn when needed, so it is a savings account.'),
  d('fixed', 'recurring', 'Farida sells a plot of land and places ₹ 5,00,000 with a bank for three years at an agreed rate.', 'One sum is placed for an agreed period.'),
  d('fixed', 'savings', 'A retired couple put one lump sum in a bank for five years to earn a higher rate, as they will not need it before then.', 'Money left for an agreed period earns more; it is a fixed deposit.'),
  d('recurring', 'savings', 'Joseph pays ₹ 2,000 into a bank on the fifth of every month for two years and then takes the whole sum with interest.', 'Equal monthly instalments for a set period make a recurring deposit.'),
  d('recurring', 'fixed', 'A clerk who cannot set aside a large sum at once agrees to deposit ₹ 1,000 every month for five years.', 'The sum builds up by equal monthly instalments.'),
];

export const depositTemplate = classify('deposit', 'c2', 'easy', {
  ask: 'Which kind of deposit is this?',
  labels: DEPOSIT,
  scenes: DEPOSIT_SCENES,
  hint: 'Look at how money goes in (once, monthly, any time) and how freely it comes out.',
});

export const DEPOSIT_FACTS: StatementBank = {
  trues: [
    ['A fixed deposit usually earns a higher rate than a savings account', 'The bank can use the money for the whole agreed period, so it pays more.'],
    ['Banks usually pay no interest on a current account', 'The money can leave at any moment, and the account costs the bank much work.'],
    ['Current and savings deposits can be drawn on demand', 'Both are demand deposits: the bank must pay when asked.'],
    ['A recurring deposit suits a person who saves a little every month', 'It turns small regular instalments into one sum at the end.'],
    ['A fixed deposit is a time deposit', 'It is repayable after an agreed time, not on demand.'],
    ['A deposit is a debt that the bank owes to its customer', 'The bank has to repay it, on demand or at the end of the period.'],
  ],
  falses: [
    ['A current account earns the highest rate of interest', 'Gave the rate order upside down.', 'Current accounts usually earn nothing; fixed deposits earn the most.'],
    ['A recurring deposit is made in one lump sum', 'Took it for a fixed deposit.', 'It is made in equal instalments, usually monthly.'],
    ['A savings account is meant for the daily payments of large firms', 'Took it for a current account.', 'Firms with many daily payments use current accounts; savings accounts limit such use.'],
    ['A fixed deposit is payable whenever the depositor writes a cheque', 'Took a time deposit for a demand deposit.', 'A fixed deposit runs for an agreed period and has no cheque facility.'],
    ['A deposit belongs to the assets of the bank that accepts it', 'Read it from the depositor’s side.', 'It is the depositor’s asset and the bank’s liability.'],
    ['Only business firms may open a fixed deposit', 'Limited it to one kind of customer.', 'Individuals, families, firms and trusts can all place fixed deposits.'],
  ],
};

export const depositFactsTemplate = statements('deposit-facts', 'c2', 'medium', 'bank deposits', 'Sort the accounts first: which are payable on demand, and which after a period?', DEPOSIT_FACTS);

// ---------------------------------------------------------------- c3: loans

type Loan = 'cash' | 'overdraft' | 'demand' | 'bill' | 'card';
const LOAN: Record<Loan, Label> = {
  cash: { name: 'Cash credit', why: 'Cash credit is a separate loan account with a limit, usually against stock, drawn on as needed.' },
  overdraft: { name: 'Overdraft', why: 'An overdraft lets a current account holder draw more than the balance in that account, up to a limit.' },
  demand: { name: 'Demand loan (call loan)', why: 'A demand loan has no fixed date of repayment: the bank can ask for it back at any time.' },
  bill: { name: 'Discounting of a bill of exchange', why: 'In discounting, the bank pays for a bill before its due date, less its charge.' },
  card: { name: 'Credit card', why: 'A credit card lets the holder buy now at shops and pay the bank later, up to a limit.' },
};
const l = (is: Loan, near: Loan, text: string, because: string): Scene<Loan> => ({ text, is, near, because });

export const LOAN_SCENES: Scene<Loan>[] = [
  l('cash', 'overdraft', 'A rice mill gets a separate loan account with a limit of ₹ 20 lakh against its stock of paddy, and draws from it in parts as it buys.', 'A separate account with a limit against stock, drawn in parts, is cash credit.'),
  l('cash', 'demand', 'A bank opens a borrowing account for a cotton trader against bales in a godown. Interest runs only on what the trader has drawn.', 'It is a running loan account with a limit secured by goods.'),
  l('overdraft', 'cash', 'A shop has ₹ 40,000 in its current account. By an earlier arrangement the bank pays its cheque for ₹ 60,000.', 'The shop has drawn more than its balance in the current account.'),
  l('overdraft', 'card', 'A firm’s current account runs down to nil before month-end, and the bank lets it go on issuing cheques up to a further ₹ 1,00,000.', 'Drawing beyond the balance of a current account is an overdraft.'),
  l('demand', 'cash', 'One bank lends another ₹ 5 crore, with no date fixed, on the understanding that it is returned whenever asked for.', 'No date is fixed and it is repayable when asked for.'),
  l('demand', 'overdraft', 'A share dealer borrows a fixed sum from a bank, which may ask for full repayment on any day it chooses.', 'The lender can recall the whole sum at any time.'),
  l('bill', 'demand', 'A seller of machine parts holds a buyer’s written acceptance to pay ₹ 1,00,000 after 90 days. The bank pays the seller ₹ 98,000 today and will collect from the buyer.', 'The bank pays before the due date and keeps the difference.'),
  l('bill', 'cash', 'A cloth merchant hands over to the bank a bill due in two months and gets its value at once, less a charge.', 'The bill is turned into cash before it falls due.'),
  l('card', 'overdraft', 'Kabir buys a bus ticket and a pair of shoes with a plastic card and pays the bank for both next month.', 'The bank pays the shops now and the holder pays the bank later.'),
  l('card', 'overdraft', 'A traveller with no money in the bank settles a hotel bill by a card on which the bank has set a spending limit.', 'Purchases on credit up to a limit, with no balance needed, point to a credit card.'),
];

export const loanTemplate = classify('loan', 'c3', 'medium', {
  ask: 'Which form of bank lending is this?',
  labels: LOAN,
  scenes: LOAN_SCENES,
  hint: 'Is there a separate loan account, a current account drawn below nil, a bill, a card, or a sum repayable when asked for?',
});

export const loanPairTemplate = pair('loan-pair', 'c3', 'complex', {
  ask: 'Name the form of bank lending in each case.',
  labels: LOAN,
  scenes: LOAN_SCENES,
  hint: 'Take each case by itself. What is the lending tied to?',
});

// ---------------------------------------------------------------- c4: services

type Service = 'agency' | 'utility' | 'deposit' | 'lending';
const SERVICE: Record<Service, Label> = {
  agency: { name: 'Agency service', why: 'In an agency service the bank acts for the customer: it collects, pays, buys or sells on the customer’s instructions.' },
  utility: { name: 'General utility service', why: 'A general utility service is a convenience offered to customers, such as lockers, foreign exchange or letters of credit.' },
  deposit: { name: 'Accepting deposits', why: 'Accepting deposits is taking the public’s money for safe keeping, to be repaid.' },
  lending: { name: 'Giving loans and advances', why: 'Lending puts the bank’s funds in the hands of a borrower.' },
};
const s = (is: Service, near: Service, text: string, because: string): Scene<Service> => ({ text, is, near, because });

export const SERVICE_SCENES: Scene<Service>[] = [
  s('agency', 'utility', 'A bank collects a customer’s cheque from another bank and credits the account.', 'The bank collects money in the customer’s place.'),
  s('agency', 'deposit', 'A bank pays a customer’s life insurance premium every quarter on a standing instruction.', 'The bank makes the payment for the customer, as an agent.'),
  s('agency', 'utility', 'A bank buys shares for a customer on the customer’s written instruction.', 'It deals in securities in the customer’s place.'),
  s('agency', 'lending', 'A bank collects dividends due to a customer and credits them to the account.', 'It receives income in the customer’s place.'),
  s('agency', 'utility', 'A bank carries out the terms of a customer’s will as executor.', 'It acts for the customer’s estate.'),
  s('utility', 'agency', 'A bank rents out a locker for gold ornaments and papers.', 'A locker is a convenience offered to customers in general.'),
  s('utility', 'agency', 'A bank supplies US dollars to a student who is going abroad.', 'Supplying foreign exchange is a service to customers in general.'),
  s('utility', 'lending', 'A bank issues a letter of credit so that a foreign seller will trust an Indian importer.', 'The bank lends its name; it does not hand over a loan.'),
  s('utility', 'deposit', 'A bank sets up cash machines at railway stations for use at any hour.', 'Cash machines are a convenience for customers in general.'),
  s('deposit', 'agency', 'A bank takes in a family’s spare ₹ 50,000 for one year and promises to repay it with interest.', 'The public’s money is taken in, to be repaid.'),
  s('deposit', 'lending', 'A bank opens savings accounts for workers of a new factory and receives their first payments in.', 'Money comes from the public to the bank.'),
  s('lending', 'utility', 'A bank advances ₹ 3 lakh to a farmer to buy seed and fertiliser.', 'The bank’s funds go to a borrower.'),
  s('lending', 'agency', 'A bank discounts a trader’s bill so that the trader has money today.', 'Discounting a bill is a way of lending until the due date.'),
];

export const serviceTemplate = classify('service', 'c4', 'easy', {
  ask: 'Which function of a commercial bank is this?',
  labels: SERVICE,
  scenes: SERVICE_SCENES,
  hint: 'Is the bank taking money, lending it, acting for a customer, or offering a convenience?',
});

export const serviceSpotTemplate = spot('service-spot', 'c4', 'medium', {
  targets: ['agency', 'utility'],
  ask: (label) => `Which of these falls under the **${label.toLowerCase()}s** of a commercial bank?`,
  labels: SERVICE,
  scenes: SERVICE_SCENES,
  hint: 'An agent acts for a customer; a utility service is a convenience open to customers in general.',
});

// ---------------------------------------------------------------- c5: types of banks

type Kind = 'public' | 'private' | 'foreign' | 'rural' | 'coop' | 'payments';
const KIND: Record<Kind, Label> = {
  public: { name: 'Public sector bank', why: 'In a public sector bank the Government holds more than half of the capital.' },
  private: { name: 'Private sector bank', why: 'In a private sector bank most of the capital is held by private persons and institutions.' },
  foreign: { name: 'Foreign bank', why: 'A foreign bank is set up under the law of another country and works here through its presence in India.' },
  rural: { name: 'Regional rural bank', why: 'A regional rural bank is set up for a rural area by the Central Government, a State Government and a sponsor bank together.' },
  coop: { name: 'Cooperative bank', why: 'A cooperative bank is owned by its members and runs on the cooperative principle of one member, one vote.' },
  payments: { name: 'Payments bank', why: 'A payments bank takes small deposits and moves money but may not lend.' },
};
const k = (is: Kind, near: Kind, text: string, because: string, not: Kind[] = []): Scene<Kind> => ({ text, is, near, because, not });

export const KIND_SCENES: Scene<Kind>[] = [
  k('public', 'private', 'The Government of India holds 70% of the shares of this bank; the public holds the rest.', 'The Government holds more than half of the capital.'),
  k('public', 'private', 'This bank was once owned by private shareholders. The Government took it over and still owns most of it.', 'A nationalised bank in which the Government is the main owner is in the public sector.'),
  k('private', 'public', 'This bank is a company registered in India whose shares are held by mutual funds, insurers and many individuals. The Government holds none.', 'Its owners are private and it is set up in India.'),
  k('private', 'foreign', 'Indian promoters and private investors own this bank, which was set up as a company in Mumbai and lends all over India.', 'It was set up in India and private investors own it.'),
  k('foreign', 'private', 'This bank’s head office is in Singapore, where it was set up. It has four branches in Indian cities.', 'It was set up under the law of another country.'),
  k('foreign', 'public', 'This bank was formed under British law and serves mainly exporters and multinational firms through branches in India.', 'A bank formed abroad that works in India is a foreign bank.'),
  k('rural', 'coop', 'This bank lends mainly to small farmers and artisans in the villages of one State. The Central Government, the State Government and a sponsor bank own it together.', 'Joint ownership by these three marks a regional rural bank.', ['public']),
  k('rural', 'coop', 'A large bank sponsored this one, and the Central and State Governments hold the other shares. It works mainly in the rural areas of one State.', 'It has a sponsor bank and was set up to serve rural areas.', ['public']),
  k('coop', 'rural', 'Weavers of a town are the members and owners of this bank. Each member has one vote, whatever the shareholding.', 'Members own it and each has one vote.'),
  k('coop', 'private', 'This bank belongs to its member borrowers and depositors, who elect its board on the rule of one member, one vote.', 'It is run on the cooperative principle.'),
  k('payments', 'coop', 'This bank accepts small deposits and lets people send money and pay bills by phone. It is not allowed to give loans.', 'A bank that may take deposits but not lend is a payments bank.', ['private', 'public']),
  k('payments', 'coop', 'A telecom group runs this bank mainly for money transfers and bill payments. It issues debit cards but may not issue credit cards or lend.', 'It moves money and takes small deposits, but cannot lend.', ['private', 'public']),
];

export const kindTemplate = classify('bank-kind', 'c5', 'medium', {
  ask: 'Which type of bank is it?',
  labels: KIND,
  scenes: KIND_SCENES,
  hint: 'Find out who owns it, where it was set up and what it is allowed to do.',
});

export const KIND_FACTS: StatementBank = {
  trues: [
    ['A scheduled bank is one listed in the Second Schedule to the RBI Act, 1934', 'The name comes from that Schedule; banks not in it are non-scheduled.'],
    ['Public sector banks are those in which the Government is the majority owner', 'Majority ownership by the Government is the test.'],
    ['A payments bank can take deposits but cannot give loans', 'It was meant for small savings and transfers, not for lending.'],
    ['A regional rural bank has a sponsor bank', 'It is set up jointly by the Central Government, a State Government and the sponsor bank.'],
    ['A foreign bank working in India comes under the rules of the RBI', 'Any bank doing business in India is regulated here, wherever it was set up.'],
    ['A cooperative bank is owned by its members', 'Members hold its shares and elect its board.'],
  ],
  falses: [
    ['A private sector bank is one that serves only private companies', 'Judged by the customers and not by the owners.', 'The name refers to ownership; such a bank serves anyone.'],
    ['A bank with a branch abroad is a foreign bank', 'Judged by where the branches are.', 'A bank set up in India stays an Indian bank even with branches abroad.'],
    ['A non-scheduled bank is outside the control of the RBI', 'Took “non-scheduled” for “unregulated”.', 'The RBI regulates non-scheduled banks too; they are only not listed in the Second Schedule.'],
    ['A regional rural bank is owned wholly by its village members', 'Took it for a cooperative bank.', 'It is owned by the two Governments and the sponsor bank.'],
    ['A payments bank earns mainly from the loans it gives', 'Forgot that it may not lend.', 'It earns from fees and from safe investments.'],
    ['Voting in a cooperative bank depends on the number of shares held', 'Applied the rule for companies.', 'The cooperative rule is one member, one vote.'],
  ],
};

export const kindFactsTemplate = twoStatements('kind-facts', 'c5', 'complex', 'types of banks in India', 'Classify by ownership and by what the bank is permitted to do.', KIND_FACTS);

// ---------------------------------------------------------------- c6: balance sheet

type Side = 'asset' | 'liability' | 'assetWrong' | 'liabilityWrong';
const SIDE: Record<Side, Label> = {
  asset: { name: 'Asset, as the bank owns it or has it to receive', why: 'An asset is what the bank owns or is owed by others.' },
  liability: { name: 'Liability, as the bank has it to repay or owes it', why: 'A liability is what the bank owes to others, its owners included.' },
  assetWrong: { name: 'Asset, as the bank has it to repay or owes it', why: 'What a bank owes is a liability, so this name and this reason do not go together.' },
  liabilityWrong: { name: 'Liability, as the bank owns it or has it to receive', why: 'What a bank owns or is owed is an asset, so this name and this reason do not go together.' },
};
const A = (text: string, because: string): Scene<Side> => ({ text, is: 'asset', near: 'liability', because });
const L = (text: string, because: string): Scene<Side> => ({ text, is: 'liability', near: 'asset', because });
const SIDE_ITEMS: { text: string; asset: boolean; because: string }[] = [
  { text: 'Loans given to customers', asset: true, because: 'Borrowers owe this money to the bank: asset.' },
  { text: 'Cash kept with the RBI', asset: true, because: 'The balance with the RBI belongs to the bank: asset.' },
  { text: 'Government securities bought', asset: true, because: 'Investments are owned by the bank: asset.' },
  { text: 'Bills discounted for traders', asset: true, because: 'The bank will collect these bills on their due dates: asset.' },
  { text: 'Money lent to other banks at call', asset: true, because: 'Other banks have to return it: asset.' },
  { text: 'Branch buildings and computers', asset: true, because: 'Fixed assets are owned by the bank: asset.' },
  { text: 'Savings deposits of the public', asset: false, because: 'The bank has to repay depositors: liability.' },
  { text: 'Fixed deposits accepted', asset: false, because: 'The bank must repay them at the end of the period: liability.' },
  { text: 'Money borrowed from the RBI', asset: false, because: 'The bank has to return it to the RBI: liability.' },
  { text: 'Share capital', asset: false, because: 'Capital is owed to the owners: it stands on the liabilities side.' },
  { text: 'Reserves built from past profits', asset: false, because: 'Reserves belong to the owners, so they stand on the liabilities side.' },
  { text: 'Money borrowed from another bank', asset: false, because: 'It has to be returned to the lender: liability.' },
];
export const SIDE_SCENES: Scene<Side>[] = SIDE_ITEMS.map((i) => (i.asset ? A(`“${i.text}”.`, i.because) : L(`“${i.text}”.`, i.because)));

export const sideTemplate = classify('side', 'c6', 'easy', {
  ask: 'How does this item stand in a commercial bank’s own balance sheet?',
  labels: SIDE,
  scenes: SIDE_SCENES,
  hint: 'Look at it from the bank’s side: does the bank owe it or own it?',
  conventions: ['The liabilities side includes what the bank owes to its own shareholders.'],
});

export const SIDE_SORT: SortItem[] = SIDE_ITEMS.map((i) => ({ text: i.text, in: !i.asset, because: i.because }));
export const sideSortTemplate = sort('side-sort', 'c6', 'medium', {
  ask: 'Which of these appear on the **liabilities** side of a commercial bank’s balance sheet?',
  items: SIDE_SORT,
  hint: 'Capital, reserves, deposits and borrowings are the sources of a bank’s funds.',
  conventions: ['The liabilities side includes what the bank owes to its own shareholders.'],
});

// ---------------------------------------------------------------- c7, c8: credit creation and its limits

export const CREDIT_FACTS: StatementBank = {
  trues: [
    ['When a bank lends, it usually credits the borrower’s account and so adds a deposit', 'The loan and the new deposit come into being together.'],
    ['The first deposit of cash is called a primary deposit', 'It starts with cash brought by the customer; deposits made by lending are derivative deposits.'],
    ['A lower reserve ratio lets the banking system create more credit', 'The multiplier is 1 ÷ reserve ratio, so a smaller ratio gives a larger multiplier.'],
    ['Each round of lending is smaller than the one before', 'A part of every deposit is kept as reserve, so less is left to lend each time.'],
    ['The banking system as a whole can create far more than any one bank', 'Money lent by one bank is deposited in others, which lend again.'],
    ['A primary deposit by itself does not raise the total of money', 'Cash with the public falls by the same amount as the deposit rises.'],
  ],
  falses: [
    ['A bank can lend any amount, whatever its reserves', 'Ignored the reserve requirement.', 'A share of deposits must be kept, and cash is needed when borrowers draw their loans.'],
    ['Credit creation means that banks print currency notes', 'Took deposits for notes.', 'Banks create deposits by lending; the RBI issues notes.'],
    ['A higher reserve ratio makes the multiplier larger', 'Moved the multiplier the wrong way.', 'The ratio divides: a larger ratio gives a smaller multiplier.'],
    ['Every round of lending is as large as the first deposit', 'Forgot that some is held back each time.', 'Each round shrinks by the share kept as reserve.'],
    ['A derivative deposit is one brought to the bank in cash', 'Swapped the two kinds of deposit.', 'Cash brought in is a primary deposit; a derivative deposit comes from a loan.'],
    ['Credit creation grows when people prefer to hold cash', 'Moved the effect the wrong way.', 'Cash kept at home does not return to the banks, so less can be lent.'],
  ],
};

export const creditFactsTemplate = statements('credit-facts', 'c7', 'medium', 'credit creation by banks', 'Follow one deposit: part is kept, the rest is lent and comes back as a new deposit.', CREDIT_FACTS);

export const LIMIT_ITEMS: SortItem[] = [
  { text: 'People start to keep more of their money as cash at home', in: true, because: 'Cash kept at home does not return to banks as deposits, so less is created.' },
  { text: 'The reserve ratio that banks must keep is raised', in: true, because: 'More of each deposit is held back, so less is lent.' },
  { text: 'Banks grow cautious and hold more than the required reserves', in: true, because: 'Extra reserves are money not lent, so less is created.' },
  { text: 'Businesses are gloomy and do not want to borrow', in: true, because: 'Without borrowers no loans are made, so no deposits are created.' },
  { text: 'Few borrowers can offer acceptable security', in: true, because: 'Banks lend less when sound security is scarce.' },
  { text: 'The reserve ratio that banks must keep is lowered', in: false, because: 'Less of each deposit is held back, so more can be lent.' },
  { text: 'More villagers open accounts and deposit their cash', in: false, because: 'More cash deposits give banks a larger base to lend from.' },
  { text: 'People pay each other by phone and hold less cash', in: false, because: 'Money stays inside the banks and can be lent again.' },
  { text: 'Sound firms come forward with good projects to borrow for', in: false, because: 'More good borrowers let banks lend more.' },
  { text: 'Banks decide to lend out the extra reserves they had been holding', in: false, because: 'Idle reserves turn into loans and new deposits.' },
];

export const limitSortTemplate = sort('limit-sort', 'c8', 'medium', {
  ask: 'Which of these changes **reduce** the credit that banks can create?',
  items: LIMIT_ITEMS,
  hint: 'For each change ask: will banks end up lending more, or less?',
  conventions: ['Each change is taken by itself, with other things unchanged.'],
});

export const LIMIT_SCENES: PickItem[] = [
  {
    ask: 'Banks in a country have ample reserves and the reserve ratio is low. Yet bank credit does not grow, because firms expect poor sales and do not apply for loans. What limits credit creation here?',
    correct: 'Lack of demand for loans',
    wrong: [
      ['A high reserve ratio', 'Named a cause that the facts rule out.', 'The ratio is said to be low.'],
      ['Shortage of deposits', 'Overlooked the ample reserves.', 'Banks have the funds; they lack borrowers.'],
      ['People holding too much cash', 'Brought in a fact that is not given.', 'Nothing is said about cash holding; firms do not want to borrow.'],
    ],
    hint: 'The banks are ready to lend. Who is missing?',
    because: 'Credit is created only when someone borrows. Banks can offer loans but cannot force firms to take them.',
  },
  {
    ask: 'In a hill district most people are paid in cash and keep it at home. The local banks have little to lend, though many want loans. What limits credit creation here?',
    correct: 'A small base of cash deposits',
    wrong: [
      ['Lack of demand for loans', 'Overlooked the people who want loans.', 'Many want loans; the banks lack funds.'],
      ['Too much security offered by borrowers', 'Turned a help into a limit.', 'Good security makes lending easier.'],
      ['A fall in the reserve ratio', 'Named a change that would raise credit.', 'A lower ratio lets banks lend more, and none is mentioned.'],
    ],
    hint: 'Where does the money in this district stay?',
    because: 'Money kept at home never becomes a deposit, so the banks have a small base from which to lend.',
  },
  {
    ask: 'Two countries are alike except that banks in Country P must keep 5% of deposits as reserves and banks in Country Q 20%. The same new cash deposit is made in each. Which result follows?',
    correct: 'Total deposits can grow four times as much in P as in Q',
    wrong: [
      ['Total deposits can grow four times as much in Q as in P', 'Moved the multiplier with the ratio.', 'The multiplier is 1 ÷ ratio: 20 in P and 5 in Q.'],
      ['Total deposits can grow by the same amount in both', 'Ignored the reserve ratio.', 'The deposit is the same but the multipliers differ.'],
      ['Total deposits can grow 15% more in P than in Q', 'Subtracted the ratios.', 'The ratios divide; they are not subtracted.'],
    ],
    hint: 'Work out 1 ÷ ratio for each country.',
    because: 'The multiplier is 20 in P and 5 in Q, so the same deposit supports four times as much in P.',
  },
  {
    ask: 'A bank receives a cash deposit and lends the most it can. Every borrower takes the loan in notes and nobody deposits those notes again in any bank. What happens to credit creation?',
    correct: 'It stops after the first loan',
    wrong: [
      ['It goes on until the multiplier is reached', 'Assumed that the money returns to banks.', 'The multiplier works only if loans are deposited again.'],
      ['It is larger, as notes are used', 'Took cash in hand for a base for lending.', 'Notes held by the public are lost to the banks as reserves.'],
      ['It never begins, as no loan was made', 'Overlooked the first loan.', 'The bank did lend once.'],
    ],
    hint: 'What does a second bank need before it can lend?',
    because: 'A second round needs a new deposit. As none is made, the chain ends with the first loan.',
  },
  {
    ask: 'A bank has money to lend and a queue of applicants, but none of them can show a steady income or offer property or goods as cover. Credit does not grow. What limits it here?',
    correct: 'Shortage of acceptable security',
    wrong: [
      ['Lack of demand for loans', 'Overlooked the queue of applicants.', 'There are applicants; the bank finds them too risky.'],
      ['A small base of deposits', 'Overlooked that the bank has money to lend.', 'Funds are available.'],
      ['The public’s liking for cash', 'Brought in a fact that is not given.', 'Nothing is said about how people hold money.'],
    ],
    hint: 'Funds are there and so are applicants. What do the applicants lack?',
    because: 'A bank lends depositors’ money, so it needs some assurance of repayment. Without it, funds stay unused.',
  },
  {
    ask: 'After several failures of borrowers, banks choose to hold 10% of deposits as reserves although only 5% is required. How does this affect the most that total deposits can grow from a new cash deposit?',
    correct: 'It is halved, as the multiplier falls from 20 to 10',
    wrong: [
      ['It is unchanged, as the required ratio is still 5%', 'Used the required ratio instead of the actual one.', 'What matters is the share that banks really hold back.'],
      ['It is doubled, as reserves have doubled', 'Moved credit with the reserves held.', 'More reserves held means less lent.'],
      ['It falls by 5%, the extra share held', 'Took the change in the ratio for the change in credit.', 'The multiplier is 1 ÷ ratio, so it falls from 20 to 10.'],
    ],
    hint: 'Work out 1 ÷ ratio with the share the banks really hold.',
    because: 'With 5% held the multiplier is 20; with 10% held it is 10. The most that deposits can grow is cut by half.',
  },
  {
    ask: 'Sona Bank is the only bank in a country that lends freely; all other banks hold back. Depositors of Sona Bank keep paying customers of the other banks. What will happen to Sona Bank?',
    correct: 'It will lose reserves to the other banks and must slow its lending',
    wrong: [
      ['It will gain reserves from the other banks and can lend more', 'Sent the reserves the wrong way.', 'Payments to customers of other banks take reserves out of Sona Bank.'],
      ['Its reserves will stay the same, whatever it lends', 'Ignored payments between banks.', 'Cheques drawn on it are settled out of its reserves.'],
      ['It can create the whole of the multiplier by itself', 'Gave one bank the power of the whole system.', 'One bank loses what its borrowers pay to customers of other banks.'],
    ],
    hint: 'When a cheque is paid into another bank, which bank pays over reserves?',
    because: 'Borrowers’ payments go to customers of other banks, and Sona Bank must settle them out of its reserves. One bank cannot run far ahead of the rest.',
  },
  {
    ask: 'The central bank wants banks to create less credit. Banks obey the rules, hold no extra reserves and have many sound borrowers. Which step by itself will have the desired effect?',
    correct: 'Raising the share of deposits that banks must keep as reserves',
    wrong: [
      ['Lowering the share of deposits that banks must keep as reserves', 'Chose the opposite step.', 'A lower ratio leaves more to lend.'],
      ['Asking people to deposit more of their cash in banks', 'Enlarged the base for lending.', 'More cash deposits let banks lend more.'],
      ['Helping borrowers to offer better security', 'Removed one of the limits.', 'Better security makes lending easier.'],
    ],
    hint: 'Which step leaves banks with less to lend from each deposit?',
    because: 'With a higher reserve ratio, less of each deposit can be lent, and the multiplier becomes smaller.',
  },
];

export const limitTemplate = pick('limits', 'c8', 'complex', LIMIT_SCENES);

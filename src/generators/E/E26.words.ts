/**
 * E26 word templates: what the central bank is and does, the lender of last resort, and the money market:
 * its features, instruments, participants and how it differs from the capital market. How the
 * instruments of credit control work is left to E18. The lengths of call (overnight), notice (2 to 14 days) and term
 * money (over 14 days, up to one year) are definitions in the RBI's Call, Notice and Term Money Markets Directions, 2026.
 */
import { builders, type Label, type PickItem, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, statements, twoStatements, pick } = builders('E26');

// ---------------------------------------------------------------- c1: the central bank

export const RBI_FACTS: StatementBank = {
  trues: [
    ['It began work in 1935 and was nationalised in 1949', 'It was set up with private shareholders under the RBI Act, 1934, and the Government took over its shares in 1949.'],
    ['It works in the public interest and not to earn profit for owners', 'Stability of money and banking comes first; any surplus goes to the Government.'],
    ['It does not take savings or fixed deposits from the general public', 'It deals with governments and banks; the public banks with commercial banks.'],
    ['It stands at the head of the banking system and supervises banks', 'It licenses, inspects and regulates banks.'],
    ['It is owned by the Government of India', 'All its capital has been held by the Government since 1949.'],
    ['It does not compete with commercial banks for customers', 'It is their banker and supervisor, not their rival.'],
  ],
  falses: [
    ['It is the largest commercial bank in the country', 'Took the regulator for one of the banks it regulates.', 'It is the central bank; it does not do ordinary banking with the public.'],
    ['It is owned by the commercial banks', 'Mixed up its customers with its owners.', 'Banks keep accounts with it, but the Government owns it.'],
    ['It was given the name Reserve Bank of India only when it was nationalised', 'Dated the name from the change of owner.', 'It carried that name from 1935; in 1949 only the ownership changed.'],
    ['Its main aim is to earn the highest profit for its owners', 'Gave it the aim of a commercial bank.', 'Its aims are stable prices, a stable currency and a sound banking system.'],
    ['It gives home loans to families at low rates', 'Gave it the work of a commercial bank.', 'It does not lend to the general public.'],
    ['Any bank may issue currency notes with its approval', 'Shared out the monopoly of note issue.', 'No commercial bank may issue currency notes, with or without approval.'],
  ],
};

export const rbiTemplate = statements('rbi-facts', 'c1', 'easy', 'the Reserve Bank of India', 'Think of who owns it, whom it serves and what it aims at.', RBI_FACTS);

export const CENTRAL_ITEMS: SortItem[] = [
  { text: 'Issues currency notes of ₹ 10 and above', in: true, because: 'No commercial bank may issue notes.' },
  { text: 'Holds the accounts of the Central Government', in: true, because: 'Being the Government’s banker is work of the central bank.' },
  { text: 'Keeps the cash reserves of banks', in: true, because: 'Banks keep their reserves with the central bank.' },
  { text: 'Holds the nation’s reserves of gold and foreign currency', in: true, because: 'The central bank is the custodian of these reserves.' },
  { text: 'Licenses new banks and inspects existing ones', in: true, because: 'Licensing and supervision belong to the central bank.' },
  { text: 'Opens savings accounts for the public', in: false, because: 'Savings accounts are opened by commercial banks.' },
  { text: 'Gives overdrafts to traders', in: false, because: 'Lending to traders is work of commercial banks.' },
  { text: 'Works to earn profit for private shareholders', in: false, because: 'That is the aim of a privately owned commercial bank.' },
  { text: 'Rents out lockers for jewellery', in: false, because: 'Lockers are a service of commercial banks.' },
  { text: 'Creates deposits by lending to households', in: false, because: 'Commercial banks lend to households and so create deposits.' },
];
export const centralSortTemplate = sort('central-sort', 'c1', 'medium', {
  ask: 'Which of these are true of the central bank and **not** of a commercial bank?',
  items: CENTRAL_ITEMS,
  hint: 'The central bank serves the Government and the banks, not the general public.',
  conventions: ['Think of the Reserve Bank of India and an ordinary commercial bank.'],
});

// ---------------------------------------------------------------- c2, c4: functions

type Fn = 'notes' | 'government' | 'bankers' | 'last' | 'credit' | 'foreign';
const FN: Record<Fn, Label> = {
  notes: { name: 'Issue of currency notes', why: 'Note issue is the sole right to put currency notes into circulation.' },
  government: { name: 'Banker to the Government', why: 'As the Government’s banker it keeps its accounts, makes its payments, manages its debt and gives it short advances.' },
  bankers: { name: 'Banker to the banks', why: 'As the banks’ banker it keeps their reserves and settles what they owe one another.' },
  last: { name: 'Lender of last resort', why: 'As lender of last resort it lends to a bank that is short of cash and can get it nowhere else.' },
  credit: { name: 'Controller of credit', why: 'As controller of credit it influences how much banks lend, in order to keep prices stable.' },
  foreign: { name: 'Custodian of foreign exchange reserves', why: 'As custodian it holds the nation’s foreign currency and acts to steady the exchange rate.' },
};
const f = (is: Fn, near: Fn, text: string, because: string, not: Fn[] = []): Scene<Fn> => ({ text, is, near, because, not });

export const FN_SCENES: Scene<Fn>[] = [
  f('notes', 'government', 'It alone may put a new design of ₹ 100 note into circulation.', 'Only the central bank has the right to issue such notes.', ['credit']),
  f('notes', 'bankers', 'It replaces worn-out currency notes with new ones that carry its own promise to pay.', 'The notes are its own issue.'),
  f('government', 'credit', 'It collects tax receipts into a ministry’s account and makes payments out of it.', 'It keeps the Government’s account and pays on its behalf.'),
  f('government', 'last', 'It gives the Government a short advance to cover a gap until taxes come in.', 'Such ways and means advances are a service to the Government.'),
  f('government', 'notes', 'It sells new bonds for the Union Government and pays the interest on them when due.', 'It manages the public debt for the Government.', ['credit']),
  f('bankers', 'last', 'Four banks settle what they owe one another at the end of the day through accounts they all hold with it.', 'It settles dues between banks through the accounts they keep with it.'),
  f('bankers', 'government', 'A new bank opens an account with it and keeps its required cash balance there.', 'It holds the cash balances of banks.', ['credit']),
  f('last', 'credit', 'A sound bank faces a sudden rush of withdrawals and no other bank will lend to it. It lends the bank cash against good securities.', 'It lends when a sound bank can find cash nowhere else.', ['bankers']),
  f('last', 'government', 'On a day when every other source of cash has dried up, a bank turns to it and gets funds for a few days.', 'It is the final source of cash for banks.', ['bankers']),
  f('credit', 'last', 'Prices are rising fast, so it takes steps that leave banks with less money to lend.', 'It restrains bank lending to hold prices.'),
  f('credit', 'notes', 'Trade is slack, so it takes steps that make it cheaper for banks to lend.', 'It encourages bank lending to help trade.'),
  f('credit', 'bankers', 'Bank loans are growing far faster than the output of goods, so it acts to slow the growth of loans.', 'It works on the volume of bank lending.'),
  f('credit', 'government', 'It asks banks to go slow on loans for hoarding food grain, whose price is climbing.', 'It influences what banks lend for, in order to hold prices.'),
  f('foreign', 'government', 'It holds US dollars, gold and other foreign assets for the nation.', 'It is the keeper of the country’s foreign reserves.'),
  f('foreign', 'credit', 'The rupee is falling sharply against the dollar, so it sells dollars from its stock to steady the rate.', 'It uses the foreign reserves to steady the exchange rate.'),
  f('foreign', 'notes', 'Exporters are bringing in more dollars than the market can absorb, so it buys dollars and adds them to its stock.', 'It adds to the foreign reserves and keeps the rupee from rising too sharply.', ['credit']),
  f('foreign', 'bankers', 'It decides how much of the nation’s external assets to keep in gold and how much in foreign securities.', 'It manages the country’s foreign reserves.'),
];

export const functionTemplate = classify('function', 'c2', 'easy', {
  ask: 'Which function of the central bank is this?',
  labels: FN,
  scenes: FN_SCENES,
  hint: 'Whom does it serve here: the public, the Government, banks in general, a bank in trouble, or the currency’s value abroad?',
});
export const functionPairTemplate = pair('function-pair', 'c4', 'complex', {
  ask: 'Name the function of the central bank in each case.',
  labels: FN,
  scenes: FN_SCENES,
  hint: 'Take one case at a time. Who is helped, and in what way?',
});
export const functionSpotTemplate = spot('function-spot', 'c4', 'medium', {
  targets: ['credit', 'foreign'],
  ask: (label) => `Which of these shows the central bank as **${label.toLowerCase()}**?`,
  labels: FN,
  scenes: FN_SCENES,
  hint: 'Credit control works on how much banks lend; custody of reserves works on the value of the rupee abroad.',
});

export const GOVERNMENT_ITEMS: SortItem[] = [
  { text: 'Keeping the account into which taxes are paid', in: true, because: 'It keeps the Government’s accounts.' },
  { text: 'Managing the issue and repayment of Government bonds', in: true, because: 'It manages the public debt.' },
  { text: 'Giving ways and means advances', in: true, because: 'These are short advances to the Government.' },
  { text: 'Advising the finance ministry on monetary matters', in: true, because: 'It is adviser to the Government.' },
  { text: 'Dealing with the International Monetary Fund for the Government', in: true, because: 'It acts as the Government’s agent in such dealings.' },
  { text: 'Settling cheque dues between two commercial banks', in: false, because: 'That is a service to banks.' },
  { text: 'Lending to a bank that faces a rush of withdrawals', in: false, because: 'That is its work as lender of last resort to banks.' },
  { text: 'Holding the cash balances of commercial banks', in: false, because: 'That is a service to banks.' },
  { text: 'Inspecting the books of a private sector bank', in: false, because: 'That is supervision of banks.' },
];
export const governmentTemplate = sort('government', 'c2', 'medium', {
  ask: 'Which of these does the central bank do **as banker, agent or adviser to the Government**?',
  items: GOVERNMENT_ITEMS,
  hint: 'Ask who the customer is: the Government or a bank?',
});

// ---------------------------------------------------------------- c3: lender of last resort

export const LAST_FACTS: StatementBank = {
  trues: [
    ['It lends to a bank that is sound but short of ready cash', 'The aim is to bridge a shortage of cash, not to cover losses.'],
    ['It lends against good securities', 'Security protects the central bank and shows that the borrower has sound assets.'],
    ['It helps to stop a panic from spreading to other banks', 'When depositors know that cash will be available, they have less reason to rush.'],
    ['A bank turns to it when other sources of cash have failed', 'That is what “last resort” means.'],
    ['It can always meet a need for rupee cash, as it issues the currency', 'No other lender can create the cash itself.'],
    ['Its help is meant to be for a short time', 'It covers a passing shortage until normal business returns.'],
  ],
  falses: [
    ['It lends to any firm that commercial banks have refused', 'Extended the help to ordinary firms.', 'The help is for banks and similar institutions, not for firms in general.'],
    ['It pays off the bad loans of a bank as a gift', 'Took a loan for a grant.', 'The bank has to repay what it borrows, and bad loans stay its own loss.'],
    ['It is the first place a bank should go for cash each day', 'Overlooked the word “last”.', 'Banks first use their own cash and borrow from one another.'],
    ['It promises that no bank will ever close down', 'Read support as a guarantee.', 'A bank whose debts exceed its assets may still be closed or merged.'],
    ['It lends without any security, since the need is urgent', 'Dropped the condition of security.', 'Funds are given against good securities.'],
    ['It helps only banks owned by the Government', 'Limited it by ownership.', 'Sound banks of every ownership may turn to it.'],
  ],
};
export const lastFactsTemplate = statements('last-resort', 'c3', 'medium', 'the central bank as lender of last resort', 'Short of cash is one thing; short of assets is another.', LAST_FACTS);

export const LAST_SCENES: PickItem[] = [
  {
    ask: 'Tapti Bank holds good Government securities and sound loans worth more than all it owes. A false rumour brings a rush of withdrawals and its cash runs out. Other banks will not lend. What should the central bank do as lender of last resort?',
    correct: 'Lend it cash against its Government securities',
    wrong: [
      ['Close it down, as it cannot pay today', 'Took a shortage of cash for ruin.', 'Its assets exceed its debts; it only lacks cash today.'],
      ['Give it a grant that need not be repaid', 'Took support for charity.', 'It has sound assets and can repay a loan.'],
      ['Tell depositors to keep their savings with the central bank', 'Made it a bank for the public.', 'The central bank does not take the public’s savings.'],
    ],
    hint: 'Are its assets worth more than its debts?',
    because: 'The bank is solvent but not liquid. A short loan on good security lets it pay depositors, and the panic dies down.',
  },
  {
    ask: 'Chitra Bank’s loans have gone bad. It owes ₹ 900 crore, and all its assets together are worth ₹ 600 crore. It asks for a loan from the lender of last resort. Why is this not a case for such a loan?',
    correct: 'It lacks assets, not merely cash',
    wrong: [
      ['It lacks cash, not merely assets', 'Swapped the two troubles.', 'Its assets are worth less than its debts, so its trouble is deeper than cash.'],
      ['The lender of last resort helps only the Government', 'Mixed up two functions.', 'The help is meant for banks.'],
      ['The central bank may never lend to a commercial bank', 'Ruled out the function altogether.', 'It does lend to banks that are sound but short of cash.'],
    ],
    hint: 'Compare ₹ 600 crore with ₹ 900 crore.',
    because: 'Debts exceed assets by ₹ 300 crore. A loan would add to its debts without making good the loss; the bank is insolvent, not short of cash.',
  },
  {
    ask: 'Depositors of three sound banks hear that the central bank stands ready to lend these banks all the cash they need. The queues outside the branches grow shorter. Why?',
    correct: 'They no longer fear that others will empty the bank first',
    wrong: [
      ['They have been paid directly by the central bank', 'Imagined a payment to the public.', 'It lends to banks; it has only said that it will.'],
      ['They have been promised a higher rate of interest', 'Brought in a fact that is not given.', 'Only the promise of cash has changed.'],
      ['They are now forbidden by law to withdraw money', 'Took confidence for force.', 'They are free to withdraw; they no longer feel the need.'],
    ],
    hint: 'What was each person in the queue afraid of?',
    because: 'Once cash is sure to be available, being late in the queue no longer costs anything, so the fear that made the rush goes away.',
  },
  {
    ask: 'A bank needs funds for one day to make up its reserves. Several banks have spare cash to lend at the market rate. Where should it go first?',
    correct: 'To the other banks in the call money market',
    wrong: [
      ['To the central bank as lender of last resort', 'Went to the last source first.', 'Last resort means after the market has failed, and here the market has funds.'],
      ['To the stock exchange, by issuing new shares', 'Used long-term capital for a one-day need.', 'Shares are for permanent funds and take weeks to issue.'],
      ['To the Government, for a ways and means advance', 'Turned the advance around.', 'Such advances are given to the Government, not by it.'],
    ],
    hint: 'Is this really a last resort?',
    because: 'A one-day need with willing lenders is just what the call money market is for. The central bank stands behind the market.',
  },
  {
    ask: 'A garment exporter has been refused loans by five banks because its accounts show heavy losses. It applies to the central bank as “lender of last resort”. What is wrong with this?',
    correct: 'The function serves banks and similar institutions, not ordinary firms',
    wrong: [
      ['The function serves exporters only after ten refusals', 'Invented a rule about numbers.', 'No number of refusals makes a firm eligible.'],
      ['The exporter should have applied to the central bank first', 'Made the central bank a lender to firms.', 'It does not lend to firms, first or last.'],
      ['The function serves only firms owned by the Government', 'Limited it by ownership of firms.', 'It is not for ordinary firms of any ownership.'],
    ],
    hint: 'Who are the customers of the central bank?',
    because: 'The central bank supports the banking system. A firm in trouble deals with commercial banks, which judge whether it can repay.',
  },
  {
    ask: 'Suppose banks were sure that the central bank would rescue them from every loss they made, at no cost. What harm could this do?',
    correct: 'Banks might take more risk than is wise',
    wrong: [
      ['Banks might stop taking any risk at all', 'Moved the effect the wrong way.', 'If someone else bears the loss, risk looks more attractive, not less.'],
      ['Depositors would withdraw all their money', 'Expected panic where fear is removed.', 'A sure rescue would calm depositors.'],
      ['The Government would lose its banker', 'Brought in another function.', 'Banking for the Government is not affected.'],
    ],
    hint: 'How do people act when others pay for their mistakes?',
    because: 'If losses are covered by others, a bank keeps the gains from risky loans and passes on the losses. That is why help is a loan, on security, for sound banks.',
  },
  {
    ask: 'Two banks ask for help. Bank P has assets of ₹ 800 crore, debts of ₹ 700 crore and almost no cash. Bank Q has assets of ₹ 700 crore, debts of ₹ 800 crore and plenty of cash. Which one is a proper case for the lender of last resort?',
    correct: 'P only, as it is solvent but short of cash',
    wrong: [
      ['Q only, as its debts are greater', 'Took large debts for a claim to help.', 'Q’s debts exceed its assets, and it is not even short of cash.'],
      ['Both, as each has a difficulty', 'Treated the two difficulties alike.', 'Q lacks capital, which a loan cannot supply.'],
      ['Neither, as both have debts', 'Took any debt for failure.', 'Every bank has debts; deposits are debts.'],
    ],
    hint: 'Which bank could repay a loan once it sells or collects its assets?',
    because: 'P’s assets exceed its debts and only cash is missing, so a short loan solves its problem. Q needs new capital, not cash.',
  },
  {
    ask: 'Why can the central bank meet a sudden demand for rupees when every other bank has run short?',
    correct: 'It issues the currency, so it cannot run out of rupees',
    wrong: [
      ['It holds the savings of the general public', 'Made it a bank for the public.', 'The public’s savings are with commercial banks.'],
      ['It can borrow from the banks that are short', 'Went for cash to those who have none.', 'They are the ones asking for cash.'],
      ['It earns more profit than any other bank', 'Looked to profit for the source of cash.', 'Its power to lend does not come from profit.'],
    ],
    hint: 'Which right does it alone have?',
    because: 'Its notes and the balances it credits to banks are themselves money, so it can supply rupees when nobody else can.',
  },
];
export const lastPickTemplate = pick('last-resort-case', 'c3', 'complex', LAST_SCENES);

// ---------------------------------------------------------------- c5: features of the money market

export const FEATURES: StatementBank = {
  trues: [
    ['It deals in short-term funds, for periods of up to one year', 'The length of the loan is what marks off the money market.'],
    ['It has no single place of business; deals are made by phone and on screens', 'It is a network of dealers and institutions, not a building.'],
    ['Its instruments can be turned into cash quickly with little loss', 'They are close substitutes for money because they are short and sound.'],
    ['It helps firms and banks to meet needs for working capital', 'Short needs are matched with short funds.'],
    ['It gives those with spare cash a safe place for a few days or months', 'Idle funds earn a return and can soon be had back.'],
    ['Through it the central bank’s policy reaches the banks', 'What the central bank does shows first in short-term rates and in the funds banks have.'],
  ],
  falses: [
    ['It is a market for buying and selling foreign currency', 'Took “money” to mean foreign money.', 'Foreign currencies are traded in the foreign exchange market.'],
    ['It supplies funds for twenty-year projects', 'Mixed it up with the capital market.', 'Long-term funds come from the capital market.'],
    ['It deals mainly in the shares of new companies', 'Mixed it up with the stock market.', 'Shares belong to the capital market.'],
    ['It is a building where currency notes are exchanged', 'Took the name at face value.', 'It deals in short-term claims and has no fixed place.'],
    ['It is closed to banks, which must use their own deposits', 'Left out the largest participants.', 'Banks lend to and borrow from one another in it every day.'],
    ['Its instruments are riskier than shares', 'Moved the risk the wrong way.', 'They are short and issued by sound borrowers, so the risk is low.'],
  ],
};
export const featureTemplate = statements('features', 'c5', 'easy', 'the money market', 'Short-term, liquid, low risk, no fixed place.', FEATURES);
export const featureTwoTemplate = twoStatements('features-two', 'c5', 'medium', 'the money market', 'For each statement ask: is it about short-term funds?', FEATURES);

// ---------------------------------------------------------------- c6: instruments

type Paper = 'call' | 'tbill' | 'cp' | 'cd' | 'bill';
const PAPER: Record<Paper, Label> = {
  call: { name: 'Call money', why: 'Call money is an overnight loan without security, usually from one bank to another.' },
  tbill: { name: 'Treasury bill', why: 'A treasury bill is a short-term borrowing of the Government of India, sold at a discount.' },
  cp: { name: 'Commercial paper', why: 'Commercial paper is an unsecured short-term promise to pay, issued by a company of good standing.' },
  cd: { name: 'Certificate of deposit', why: 'A certificate of deposit is issued by a bank against a deposit for a fixed short period, and can be sold.' },
  bill: { name: 'Commercial (trade) bill', why: 'A commercial bill is drawn by a seller on a buyer for goods sold on credit.' },
};
const i = (is: Paper, near: Paper, text: string, because: string): Scene<Paper> => ({ text, is, near, because });
export const PAPER_SCENES: Scene<Paper>[] = [
  i('call', 'cd', 'A bank that is short of cash for the day borrows from another bank overnight, with no security.', 'An overnight loan between banks is call money.'),
  i('call', 'tbill', 'At 11 in the morning a bank finds it has more cash than it needs and lends it to another bank until tomorrow.', 'Banks lend overnight to one another in the call market.'),
  i('tbill', 'cp', 'The Government of India borrows for 91 days by selling a paper at ₹ 98 that it will redeem at ₹ 100.', 'A short Government borrowing sold below face value is a treasury bill.'),
  i('tbill', 'cd', 'An insurance company buys a 364-day paper of the Central Government. It carries no interest but was sold below its face value.', 'The issuer is the Government and the return is the discount.'),
  i('cp', 'bill', 'A large steel company of good standing raises ₹ 200 crore for four months on its own unsecured promise to pay.', 'It is a company’s unsecured short-term promissory note.'),
  i('cp', 'tbill', 'A well-known tyre company sells short-term promissory notes to a mutual fund instead of taking a bank loan.', 'Notes issued by a company for short-term needs are commercial paper.'),
  i('cd', 'cp', 'A bank issues a paper against a company’s deposit of ₹ 5 crore for six months. The company can sell the paper before then.', 'It is issued by a bank against a deposit and can be sold.'),
  i('cd', 'call', 'A bank in need of large deposits issues marketable receipts for sums placed with it for three months.', 'A marketable receipt for a bank deposit is a certificate of deposit.'),
  i('bill', 'cp', 'A yarn seller draws a document on a cloth mill that has bought on credit. The mill accepts it and must pay after 90 days.', 'It is drawn by a seller on a buyer for goods sold.'),
  i('bill', 'cd', 'A bank gives cash today for a paper that a buyer of spare parts has accepted in favour of the seller.', 'The paper arose from a sale of goods on credit.'),
];
export const paperTemplate = classify('instrument', 'c6', 'easy', {
  ask: 'Which money market instrument is this?',
  labels: PAPER,
  scenes: PAPER_SCENES,
  hint: 'Who is the borrower: a bank from a bank, the Government, a company, a bank from depositors, or a buyer of goods?',
});

type Length = 'call' | 'notice' | 'term' | 'capital';
const LENGTH: Record<Length, Label> = {
  call: { name: 'Call money', why: 'Call money is lent overnight, that is, for one day.' },
  notice: { name: 'Notice money', why: 'Notice money is lent for 2 to 14 days.' },
  term: { name: 'Term money', why: 'Term money is lent for more than 14 days and up to one year.' },
  capital: { name: 'Capital market borrowing', why: 'Loans for more than a year belong to the capital market.' },
};
const t = (is: Length, near: Length, text: string, because: string): Scene<Length> => ({ text, is, near, because });
export const LENGTH_SCENES: Scene<Length>[] = [
  t('call', 'notice', 'Bank M lends ₹ 80 crore to Bank N this evening and gets it back tomorrow.', 'The loan is overnight.'),
  t('call', 'term', 'A bank borrows from another for one day to make up its reserves.', 'A one-day loan between banks is call money.'),
  t('notice', 'call', 'Bank M lends ₹ 80 crore to Bank N for 10 days.', '10 days lies between 2 and 14 days.'),
  t('notice', 'term', 'A bank lends its spare funds to another for 14 days.', '14 days is the upper end of notice money.'),
  t('notice', 'call', 'A cooperative bank borrows from a large bank for 3 working days.', '3 days lies between 2 and 14 days.'),
  t('term', 'notice', 'Bank M lends ₹ 80 crore to Bank N for 45 days.', '45 days is more than 14 days and less than a year.'),
  t('term', 'capital', 'A bank borrows from another bank for nine months.', 'Nine months is more than 14 days and within a year.'),
  t('term', 'notice', 'A bank places funds with another for 90 days, and they cannot be called back earlier.', '90 days is more than 14 days and less than a year.'),
  t('capital', 'term', 'A bank raises money by selling its own ten-year bonds.', 'Ten years is far beyond the one-year limit of the money market.'),
  t('capital', 'term', 'A bank borrows from a development institution for five years.', 'Five years is beyond the one-year limit of the money market.'),
];
export const lengthTemplate = classify('length', 'c6', 'medium', {
  ask: 'What is this borrowing called?',
  labels: LENGTH,
  scenes: LENGTH_SCENES,
  hint: 'Count the days: one day, up to 14, up to a year, or longer.',
  conventions: ['The names are those used by the RBI in its Directions of 30 November 2026. All the loans are without security.'],
});

// ---------------------------------------------------------------- c7: participants and structure

export const SECTOR_ITEMS: SortItem[] = [
  { text: 'A village moneylender', in: true, because: 'Moneylenders work outside the coordination of the RBI: unorganised.' },
  { text: 'An indigenous banker who deals in hundis', in: true, because: 'Indigenous bankers have at best a loose link with the RBI: unorganised.' },
  { text: 'A grain trader who also lends to farmers at private rates', in: true, because: 'Private lending of this kind is not coordinated by the RBI: unorganised.' },
  { text: 'A pawnbroker in a bazaar', in: true, because: 'Pawnbrokers lend on their own terms outside the RBI’s coordination: unorganised.' },
  { text: 'The Reserve Bank of India', in: false, because: 'The RBI stands at the head of the organised sector.' },
  { text: 'A public sector bank', in: false, because: 'Commercial banks form the core of the organised sector.' },
  { text: 'A foreign bank with branches in India', in: false, because: 'It is licensed and regulated by the RBI: organised.' },
  { text: 'A State cooperative bank', in: false, because: 'State cooperative banks are tied to the RBI and belong to the organised sector.' },
  { text: 'A money market mutual fund', in: false, because: 'It is a regulated institution: organised.' },
];
export const sectorTemplate = sort('sector', 'c7', 'medium', {
  ask: 'Which of these belong to the **unorganised** sector of the Indian money market?',
  items: SECTOR_ITEMS,
  hint: 'Organised means that the activity is systematically coordinated or regulated.',
});

export const STRUCTURE: StatementBank = {
  trues: [
    ['Banks are both lenders and borrowers in the money market', 'A bank with spare cash lends today and may borrow next week.'],
    ['The Central Government borrows in it by selling treasury bills', 'The bills meet its short-term needs.'],
    ['The RBI takes part to steady the supply of short-term funds', 'It puts funds in or takes them out as conditions require.'],
    ['Interest rates in the unorganised sector are usually higher and vary widely', 'There is little contact between lenders and little supervision, so each sets a rate.'],
    ['A large unorganised sector weakens the reach of monetary policy', 'Lenders outside the system do not respond to the RBI’s steps.'],
    ['Demand for funds in India has had busy and slack seasons', 'The needs of farming and trade rise after harvests and fall in the rains.'],
  ],
  falses: [
    ['Mutual funds are not allowed to invest in the money market', 'Left out a large lender.', 'Money market funds put their investors’ money in just such instruments.'],
    ['The RBI only watches the money market and never deals in it', 'Took the RBI for a mere observer.', 'It also deals in it, to add or absorb funds.'],
    ['The moneylender’s rate of interest is fixed by the RBI', 'Extended the RBI’s reach to the unorganised sector.', 'The RBI does not coordinate moneylenders.'],
    ['The organised and unorganised sectors charge the same rate', 'Assumed one connected market.', 'The two have little contact, so their rates differ.'],
    ['Companies can only borrow in the money market and never lend', 'Gave companies one role.', 'Companies with spare cash also place it in short-term paper.'],
    ['State Governments and farmers never need short-term funds', 'Left out two borrowers.', 'Both borrow for short periods, for spending before taxes come in or before the harvest.'],
  ],
};
export const structureTemplate = twoStatements('structure', 'c7', 'complex', 'who takes part in the Indian money market', 'Test each statement: who lends, who borrows, and who coordinates?', STRUCTURE);

// ---------------------------------------------------------------- c8: money market and capital market

type Market = 'moneyRight' | 'capitalRight' | 'moneyWrong' | 'capitalWrong';
const MARKET: Record<Market, Label> = {
  moneyRight: { name: 'Money market, as the funds are for up to one year', why: 'The money market deals in funds for up to one year.' },
  capitalRight: { name: 'Capital market, as the funds are for more than one year', why: 'The capital market deals in long-term funds and in shares.' },
  moneyWrong: { name: 'Money market, as the funds are for more than one year', why: 'Funds for more than a year are not raised in the money market.' },
  capitalWrong: { name: 'Capital market, as the funds are for up to one year', why: 'Funds for up to a year are not raised in the capital market.' },
};
const M = (text: string, because: string): Scene<Market> => ({ text, is: 'moneyRight', near: 'capitalRight', because });
const C = (text: string, because: string): Scene<Market> => ({ text, is: 'capitalRight', near: 'moneyRight', because });
export const MARKET_SCENES: Scene<Market>[] = [
  M('A sugar mill needs ₹ 40 crore for five months to pay cane growers.', 'Five months is within a year.'),
  M('The Government wants to cover a gap of 91 days in its receipts.', '91 days is within a year.'),
  M('A bank is short of ₹ 60 crore until tomorrow.', 'One day is within a year.'),
  M('A mutual fund wants to place ₹ 100 crore for three months and get it back without loss.', 'Three months is within a year.'),
  M('A company has cash to spare for eight weeks before it pays a dividend.', 'Eight weeks is within a year.'),
  C('A shipping company wants to raise money for a port that will take six years to earn its cost.', 'Funds tied up for six years are long-term.'),
  C('A new airline sells shares to the public to buy its first aircraft.', 'Share capital is never repaid in the ordinary course: it is long-term.'),
  C('The Government borrows by selling bonds that it will repay in 2045.', 'A bond of many years is long-term.'),
  C('A cement firm issues debentures that will be redeemed after eight years.', 'Eight years is long-term.'),
  C('A family wants to buy shares of a steel company and keep them for its old age.', 'Shares are long-term instruments.'),
];
export const marketTemplate = classify('market', 'c8', 'easy', {
  ask: 'Which market fits this need, and why?',
  labels: MARKET,
  scenes: MARKET_SCENES,
  hint: 'Compare the period with one year.',
});

export const CHOICE: PickItem[] = [
  {
    ask: 'A well-known cement company needs ₹ 150 crore for 90 days. It wants to pay less than its bank charges and will not pledge any asset. What should it issue?',
    correct: 'Commercial paper',
    wrong: [
      ['Certificates of deposit', 'Gave a company an instrument that belongs to banks.', 'Certificates of deposit are issued by banks against deposits.'],
      ['Treasury bills', 'Gave a company an instrument that belongs to the Government.', 'Only the Government issues treasury bills.'],
      ['Equity shares', 'Raised permanent funds for a 90-day need.', 'Shares are capital market instruments with no date of repayment.'],
    ],
    hint: 'Who is borrowing, for how long, and with what security?',
    because: 'A strong company can borrow for a short time on its own unsecured promise, which is what commercial paper is.',
  },
  {
    ask: 'A trust wants to keep ₹ 2 crore for about three months with the least possible risk of default. Which paper suits it best?',
    correct: 'Treasury bills',
    wrong: [
      ['Commercial paper of a company', 'Chose a paper that carries a company’s risk.', 'It is unsecured, and even a good company can fail; the Government of India is the safest borrower of rupees.'],
      ['Equity shares of a large bank', 'Chose an instrument whose price can fall sharply.', 'Shares have no fixed value after three months.'],
      ['Twenty-year Government bonds', 'Matched the issuer but not the period.', 'The Government is safe, but the price of a long bond can fall before the trust sells it.'],
    ],
    hint: 'Look for both a safe issuer and a short period.',
    because: 'A treasury bill is a debt of the Government of India and matures within a year, so both the issuer and the period suit the trust.',
  },
  {
    ask: 'A bank with short-term surplus funds lends them overnight every day in place of giving ten-year loans. What does it gain and what does it give up?',
    correct: 'It gains liquidity and gives up some income',
    wrong: [
      ['It gains income and gives up some liquidity', 'Swapped the gain and the cost.', 'Overnight loans return tomorrow but usually earn less than long loans.'],
      ['It gains both income and liquidity', 'Expected a gain with no cost.', 'Short loans are liquid but usually earn less.'],
      ['It gives up both income and liquidity', 'Overlooked how soon the money returns.', 'Money lent overnight is almost as good as cash.'],
    ],
    hint: 'When does the money come back, and what does a longer loan pay?',
    because: 'Overnight loans come back the next day, so the bank stays liquid; the longer loans it passes up would usually have earned more.',
  },
  {
    ask: 'A company uses a series of 90-day borrowings to pay for a factory that will last twenty years. What is the main danger?',
    correct: 'It may one day be refused a fresh loan',
    wrong: [
      ['It will have too much long-term money', 'Described the opposite case.', 'It has no long-term money at all.'],
      ['Short-term lenders become part owners of the factory', 'Took lenders for shareholders.', 'Lenders have a claim to repayment, not to ownership.'],
      ['The money market will make it repay in twenty years', 'Gave the loan the life of the factory.', 'The market will want its money back in 90 days.'],
    ],
    hint: 'When is each loan due, and when will the factory have earned its cost?',
    because: 'The factory earns its cost over many years, but each loan is due in 90 days. If lenders hold back once, the firm cannot repay.',
  },
  {
    ask: 'An investor holds commercial paper of Company X and shares of the same company. The company fails to earn a profit this year but stays in business. Which holding gives a claim to a stated sum on a stated date?',
    correct: 'The commercial paper',
    wrong: [
      ['The shares', 'Gave shareholders a fixed claim.', 'A shareholder gets a dividend only if one is declared, and no date of repayment is set.'],
      ['Both of them', 'Treated owners and lenders alike.', 'Only the lender has a fixed sum and date.'],
      ['Neither of them', 'Overlooked the promise in the paper.', 'Commercial paper is a promise to pay a stated sum on a stated date.'],
    ],
    hint: 'Which of the two is a debt?',
    because: 'Commercial paper is a debt with a stated amount and date. Shares carry ownership and depend on profit.',
  },
  {
    ask: 'Why can a treasury bill be sold before it matures at a price close to its value, while a plot of land cannot be sold so easily?',
    correct: 'The bill is safe, standard and due soon',
    wrong: [
      ['The bill pays a much higher return than land', 'Looked for the reason in the return.', 'Safe short-term paper gives a modest return.'],
      ['The law fixes the price of every bill', 'Took a market price for a legal one.', 'Its price is set by buyers and sellers.'],
      ['The bill can be used to pay for goods in shops', 'Took near money for money.', 'It must first be sold; shops do not accept bills.'],
    ],
    hint: 'What does a buyer of the bill have to find out?',
    because: 'All bills of an issue are alike, the issuer is safe and the payment is near, so buyers are ready at a price close to its value.',
  },
  {
    ask: 'A State-run hospital expects a grant in four months and must pay wages now. A trader offers a two-year loan and a bank a four-month one, both at the same rate. Which is the better match?',
    correct: 'The four-month loan, repaid from the grant',
    wrong: [
      ['The two-year loan, as it gives more time to repay', 'Took longer for better.', 'It would pay interest for twenty months after it has the money to repay.'],
      ['Both, to be safe', 'Borrowed twice for one need.', 'That doubles the interest.'],
      ['Neither, as wages are a long-term need', 'Misread a working expense.', 'This month’s wages are a short-term need, met by a grant in four months.'],
    ],
    hint: 'Match the life of the loan with the wait for the money.',
    because: 'The need lasts four months, so a four-month loan costs least and is repaid from the grant.',
  },
  {
    ask: 'On one day the overnight rate between banks rises sharply. Nothing else is known. What does the rise most directly show?',
    correct: 'Overnight funds are scarce for the demand',
    wrong: [
      ['Banks have far more cash than they need', 'Moved the rate the wrong way.', 'Plenty of cash would push the overnight rate down.'],
      ['Companies have stopped issuing shares', 'Looked to the capital market.', 'The overnight rate is about one-day funds between banks.'],
      ['The Government has raised taxes on banks', 'Brought in a cause that is not given.', 'The rate is set by demand and supply of overnight funds.'],
    ],
    hint: 'What makes any price rise?',
    because: 'The call rate is the price of overnight funds, so it rises when banks want more than others are willing to lend.',
  },
];
export const choiceTemplate = pick('choice', 'c8', 'complex', CHOICE);

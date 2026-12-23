/**
 * A01 templates on the meaning, process and objectives of accounting (c1), its users (c2), and
 * book-keeping, accounting and accountancy (c3).
 */
import type { Template } from '../api';
import {
  byRules,
  caseMcqTemplate,
  err,
  tf,
  tfTemplate,
  type Cast,
  type McqCase,
} from './A01.shared';

// ---------------------------------------------------------------- c1: stage of the accounting process

const IDENTIFY = 'Identifying the transaction';
const RECORD = 'Recording (journalising)';
const CLASSIFY = 'Classifying (posting to ledger accounts)';
const SUMMARISE = 'Summarising (trial balance and financial statements)';
const ANALYSE = 'Analysing and interpreting';
const COMMUNICATE = 'Communicating';

const STAGE_ASK = 'Which stage of the accounting process is this?';

const stageCase = (text: string, correct: string, errors: McqCase['errors'], working: string): McqCase => ({
  text: `${text}\n\n${STAGE_ASK}`,
  correct,
  errors,
  working,
  explanation: `${correct}. ${working}`,
});

const stageCases = [
  (c: Cast) =>
    stageCase(
      `${c.owner}, who runs ${c.firm}, decides that a sale of goods to a customer on credit must go into the firm’s books, but a gift ${c.owner} received from a relative must not, because it is not a transaction of the business.`,
      IDENTIFY,
      [
        err(RECORD, 'Thought deciding what goes into the books is part of recording.', 'Recording starts only after an event has been picked out as a financial transaction of the business.', true),
        err(CLASSIFY, 'Confused choosing the transactions with grouping them.', 'Classifying groups entries that are already recorded; here nothing has been recorded yet.'),
        err(COMMUNICATE, 'Thought any decision by the owner is communication.', 'Communicating is passing finished information to users, not deciding what to record.'),
      ],
      'Picking out which events are financial transactions of the business, measurable in money, is the first stage: identifying.',
    ),
  (c: Cast) =>
    stageCase(
      `The accountant of ${c.firm} writes each day’s transactions in the journal, in the order of their dates, as they happen.`,
      RECORD,
      [
        err(CLASSIFY, 'Mixed up the journal with the ledger.', 'Writing transactions in date order in the journal is recording; grouping them by account comes next.', true),
        err(SUMMARISE, 'Thought any writing up of the books is summarising.', 'Summarising brings the accounts together in a trial balance and statements at the end of a period.'),
        err(IDENTIFY, 'Treated the writing up as the choice of transactions.', 'The transactions have already been identified; now they are being written in the journal.'),
      ],
      'Writing each transaction in the journal in date order is recording, also called journalising.',
    ),
  (c: Cast) =>
    stageCase(
      `The accountant of ${c.firm} transfers every journal entry into separate accounts for cash, sales, purchases and each customer.`,
      CLASSIFY,
      [
        err(RECORD, 'Thought posting is the same as recording.', 'The entries are already recorded in the journal; sorting them account by account in the ledger is classifying.', true),
        err(SUMMARISE, 'Thought grouping by account is summarising.', 'Summarising comes later, when the ledger balances are brought together in a trial balance and statements.'),
        err(ANALYSE, 'Thought sorting the figures is analysis.', 'Analysis studies the finished figures to draw meaning from them; posting only sorts them.'),
      ],
      'Posting the journal entries to the ledger groups like items together, which is classifying.',
    ),
  (c: Cast) =>
    stageCase(
      `At the end of the year the accountant of ${c.firm} lists the ledger balances in a trial balance and then prepares the Profit and Loss Account and the Balance Sheet.`,
      SUMMARISE,
      [
        err(CLASSIFY, 'Thought working from the ledger is still classifying.', 'Classifying puts entries into ledger accounts; bringing the balances together into statements is summarising.', true),
        err(COMMUNICATE, 'Thought preparing the statements is communicating them.', 'The statements are being prepared, not yet passed to the people who will use them.'),
        err(ANALYSE, 'Thought preparing statements is the same as studying them.', 'Analysis comes after the statements exist, when their figures are compared and explained.'),
      ],
      'Bringing the classified data together in a trial balance and the financial statements is summarising.',
    ),
  (c: Cast) =>
    stageCase(
      `${c.owner} works out the gross profit of ${c.firm} as a percentage of sales for each of the last three years and concludes that the margin is falling.`,
      ANALYSE,
      [
        err(SUMMARISE, 'Thought working with the final figures is still summarising.', 'The statements are already prepared; comparing their figures and drawing a conclusion is analysing and interpreting.', true),
        err(COMMUNICATE, 'Thought reaching a conclusion is communicating it.', 'The conclusion has been reached, but it has not been passed to any user yet.'),
        err(RECORD, 'Treated any calculation in the books as recording.', 'No transaction is being written up; existing figures are being studied.'),
      ],
      'Comparing figures across years and explaining what they show is analysing and interpreting.',
    ),
  (c: Cast) =>
    stageCase(
      `${c.firm} sends its financial statements, with a short note on the results, to the bank that has lent it money.`,
      COMMUNICATE,
      [
        err(ANALYSE, 'Thought the note on the results makes this analysis.', 'The analysis was done earlier; sending the statements and the note to the bank passes the information to a user.', true),
        err(SUMMARISE, 'Thought sending the statements is part of preparing them.', 'The statements are finished; this step gets them to the people who need them.'),
        err(RECORD, 'Thought sending documents is a recording step.', 'Nothing is being entered in the books; information is being given to an outside user.'),
      ],
      'Passing the financial information to the people who use it, here a lender, is communicating.',
    ),
];

const judgeStage = byRules<string>([
  [/is not a transaction of the business/, IDENTIFY],
  [/in the journal, in the order of their dates/, RECORD],
  [/transfers every journal entry into separate accounts/, CLASSIFY],
  [/lists the ledger balances in a trial balance/, SUMMARISE],
  [/as a percentage of sales for each of the last three years/, ANALYSE],
  [/sends its financial statements, with a short note/, COMMUNICATE],
]);

export const mcqProcessStageTemplate = caseMcqTemplate({
  id: 'A01.mcq-process-stage',
  conceptId: 'c1',
  difficulty: 'easy',
  cases: stageCases,
  hints: ['The stages run: identify, record, classify, summarise, analyse and interpret, communicate.', 'Ask what has already been done and what is being done now.'],
  judge: judgeStage,
});

// ---------------------------------------------------------------- c1: true/false on meaning and objectives

const meaningItems = [
  (c: Cast) =>
    tf(
      `${c.owner} says that accounting for ${c.firm} goes beyond recording: it also classifies, summarises, analyses and interprets the firm’s financial information and communicates the results to the people who use it.`,
      true,
      'Accounting is the whole process of identifying, measuring, recording, classifying, summarising, analysing, interpreting and communicating financial information; recording is only one part of it.',
      'Thought accounting means only recording transactions.',
      'Recording is only the part called book-keeping; accounting carries on to summarise, interpret and communicate.',
    ),
  (c: Cast) =>
    tf(
      `The books of ${c.firm} should record every event that affects the business, including a strike threatened by its workers and the poor health of its manager.`,
      false,
      'Accounting records only transactions and events of a financial character that can be measured in money; a threatened strike or a manager’s health cannot be.',
      'Thought every event that affects a business is recorded in its books.',
      'Only events that can be expressed in money and are financial in character enter the books.',
    ),
  (c: Cast) =>
    tf(
      `One objective of keeping accounts for ${c.firm} is to work out its profit or loss for each accounting period.`,
      true,
      'Ascertaining the profit or loss of a period, through the Profit and Loss Account, is one of the main objectives of accounting.',
      'Thought working out profit is outside the purpose of accounting.',
      'Finding the result of the period’s operations is a central reason for keeping accounts.',
    ),
  (c: Cast) =>
    tf(
      `${c.owner} believes that the only objective of accounting for ${c.firm} is to keep a record of cash received and cash paid.`,
      false,
      'Accounting also aims to find the profit or loss, show the financial position, help protect the assets and give information to users; a cash record is only one part.',
      'Treated accounting as a cash diary.',
      'A cash record alone shows neither the result of the period nor the assets and liabilities of the business.',
    ),
  (c: Cast) =>
    tf(
      `Accounting is called the language of business because it communicates the financial information of a business such as ${c.firm} to the people who use it.`,
      true,
      'Like a language, accounting is a means of communication: it conveys the results and position of a business to its users.',
      'Thought the phrase refers only to the special words used in accounting.',
      'The phrase describes accounting’s role as the means by which a business tells users about its finances.',
    ),
  (c: Cast) =>
    tf(
      `Once the transactions of ${c.firm} are written in its books, the accounting process is complete; analysing the figures and passing them on to users lies outside accounting.`,
      false,
      'Analysing, interpreting and communicating the results are themselves stages of the accounting process, which does not stop at recording.',
      'Stopped the accounting process at recording.',
      'Recording is an early stage; the later stages turn the records into information users can act on.',
    ),
  (c: Cast) =>
    tf(
      `Proper accounting records help ${c.firm} protect its assets, because they show what the firm should hold, which can then be checked against what it actually holds.`,
      true,
      'Records of assets and of amounts owed allow physical checks against the books, so losses and misuse can be detected; protecting assets is an objective of accounting.',
      'Did not see safeguarding assets as an objective of accounting.',
      'Without records there is nothing to compare the cash, inventory and other assets against.',
    ),
  (c: Cast) =>
    tf(
      `Because accounting deals only in rupee amounts, the figures in the accounts of ${c.firm} never depend on anyone’s personal judgment.`,
      false,
      'Many figures depend on estimates and choices, such as the useful life of an asset, provisions and the method of valuing inventory, so personal judgment does affect them.',
      'Assumed that figures in rupees must be exact and objective.',
      'Being expressed in money does not remove the estimates and choices behind many amounts.',
    ),
];

const judgeMeaning = byRules<boolean>([
  [/goes beyond recording: it also classifies/, true],
  [/including a strike threatened by its workers/, false],
  [/One objective of keeping accounts .* is to work out its profit or loss/, true],
  [/the only objective of accounting .* is to keep a record of cash/, false],
  [/called the language of business because it communicates/, true],
  [/the accounting process is complete; analysing the figures/, false],
  [/help .* protect its assets, because they show what the firm should hold/, true],
  [/never depend on anyone’s personal judgment/, false],
]);

export const tfMeaningTemplate = tfTemplate({
  id: 'A01.tf-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  items: meaningItems,
  hints: ['Accounting runs from identifying transactions all the way to communicating results.', 'Only events that can be measured in money are recorded.'],
  judge: judgeMeaning,
});

// ---------------------------------------------------------------- c2: users of accounting information

const LENDERS = 'Lenders, such as banks';
const INVESTORS = 'Investors, present and prospective';
const EMPLOYEES = 'Employees';
const SUPPLIERS = 'Suppliers who give credit';
const GOVERNMENT = 'Government and its agencies';
const CUSTOMERS = 'Customers';
const MANAGEMENT = 'Management';

const USER_ASK = 'Which user of accounting information is this most likely to be?';

const userCase = (text: string, correct: string, errors: McqCase['errors'], working: string): McqCase => ({
  text: `${text}\n\n${USER_ASK}`,
  correct,
  errors,
  working,
  explanation: `${correct}. ${working}`,
});

const userCases = [
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} wants to know whether the company can pay interest on time and repay a five-year loan when it falls due.`,
      LENDERS,
      [
        err(SUPPLIERS, 'Mixed up a lender with a supplier.', 'Suppliers want to be paid for goods sold on credit; interest and repayment of a loan concern a lender.', true),
        err(INVESTORS, 'Thought anyone who puts money in is an investor.', 'Investors look at the return on their ownership and its risk, not at interest and loan repayment.'),
        err(MANAGEMENT, 'Thought only management cares about meeting obligations.', 'This user is outside the company and is owed money under a loan.'),
      ],
      'Ability to pay interest and repay the loan on time is what a lender looks for.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} is deciding whether to buy its shares, and wants to judge the risk, the likely return and whether dividends will be paid.`,
      INVESTORS,
      [
        err(LENDERS, 'Thought any provider of funds is a lender.', 'A lender earns interest and wants repayment; a buyer of shares becomes an owner and looks at risk, return and dividends.', true),
        err(EMPLOYEES, 'Thought interest in profits points to employees.', 'Employees look at job security and pay; dividends go to the owners.'),
        err(GOVERNMENT, 'Thought only the government studies the profits.', 'The government looks at profits for tax and policy, not to decide whether to buy shares.'),
      ],
      'Judging risk and return before buying shares is the concern of present and prospective investors.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} wants to know whether the company is stable and profitable enough to keep paying salaries and bonus and to provide retirement benefits.`,
      EMPLOYEES,
      [
        err(MANAGEMENT, 'Thought anyone working inside the company is management.', 'Management runs the company; job security, pay and retirement benefits are what employees look for.', true),
        err(INVESTORS, 'Thought interest in profitability points to investors.', 'Investors look at returns on their shares, not at salaries and retirement benefits.'),
        err(CUSTOMERS, 'Thought anyone relying on the company’s survival is a customer.', 'Customers care about continued supply, not about salaries and bonus.'),
      ],
      'Job security, pay, bonus and retirement benefits are the concern of employees.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.firm} has sold goods to it on credit and wants to know whether the amounts owing will be paid on the due dates.`,
      SUPPLIERS,
      [
        err(LENDERS, 'Thought anyone owed money is a lender.', 'Credit for goods supplied is trade credit, given by a supplier; a lender advances money under a loan.', true),
        err(CUSTOMERS, 'Mixed up who sells to whom.', 'This user sells goods to the business, so it is a supplier, not a customer.'),
        err(INVESTORS, 'Thought anyone with money at stake is an investor.', 'An investor owns part of the business; a supplier is owed for goods.'),
      ],
      'A trade creditor who has sold goods on credit wants to know whether the business can pay on time: a supplier.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} needs them to assess the taxes the company must pay and to collect statistics for national policy.`,
      GOVERNMENT,
      [
        err(LENDERS, 'Thought anyone collecting money from the company is a lender.', 'Taxes are levied by the government; a lender collects interest and repayment.', true),
        err(MANAGEMENT, 'Thought tax planning makes this management.', 'Assessing the tax due and framing national policy are done by the government and its agencies.'),
        err(INVESTORS, 'Thought an interest in profits points to investors.', 'Investors look at returns; tax assessment and national statistics are government functions.'),
      ],
      'Assessing taxes and framing policy is the government’s use of accounting information.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} buys its products under a long-term contract and wants to be sure the company will continue to supply them.`,
      CUSTOMERS,
      [
        err(SUPPLIERS, 'Mixed up who sells to whom.', 'This user buys from the company, so it is a customer; a supplier sells to the company.', true),
        err(INVESTORS, 'Thought an interest in the company’s future points to investors.', 'Investors look at risk and return on their shares; continued supply is a customer’s concern.'),
        err(EMPLOYEES, 'Thought anyone who depends on the company’s survival is an employee.', 'Employees depend on it for jobs; this user depends on it for goods.'),
      ],
      'A buyer who depends on continued supply is a customer.',
    ),
  (c: Cast) =>
    userCase(
      `A user of the accounts of ${c.company} relies on them inside the company to plan, to control costs and to take day-to-day decisions.`,
      MANAGEMENT,
      [
        err(INVESTORS, 'Thought the owners take the day-to-day decisions.', 'In a company, the shareholders are outside the daily running; planning and control are done by management.', true),
        err(EMPLOYEES, 'Thought anyone working inside the company is just an employee.', 'Using accounts to plan and control is the role of management, an internal user.'),
        err(GOVERNMENT, 'Thought control of the company is a government function.', 'The government regulates from outside; planning and cost control happen inside the company.'),
      ],
      'Planning, controlling and day-to-day decision-making inside the business are the uses management makes of accounts.',
    ),
];

const judgeUser = byRules<string>([
  [/pay interest on time and repay a five-year loan/, LENDERS],
  [/is deciding whether to buy its shares/, INVESTORS],
  [/keep paying salaries and bonus/, EMPLOYEES],
  [/has sold goods to it on credit/, SUPPLIERS],
  [/assess the taxes the company must pay/, GOVERNMENT],
  [/buys its products under a long-term contract/, CUSTOMERS],
  [/inside the company to plan, to control costs/, MANAGEMENT],
]);

export const mcqUserNeedTemplate = caseMcqTemplate({
  id: 'A01.mcq-user-need',
  conceptId: 'c2',
  difficulty: 'easy',
  cases: userCases,
  hints: ['Ask what relationship the user has with the business: lender, owner, worker, seller, buyer, regulator or manager.', 'Each user looks for the information that bears on its own decision.'],
  judge: judgeUser,
});

// ---------------------------------------------------------------- c2: true/false on users

const usersItems = [
  (c: Cast) =>
    tf(
      `The bank that has lent money to ${c.firm} uses the firm’s accounts mainly to judge whether interest and the loan can be repaid on time.`,
      true,
      'Lenders are interested in the ability of the business to pay interest and repay the principal when due.',
      'Did not link lenders with repayment ability.',
      'A lender’s risk is non-payment, so the accounts are read for evidence of the ability to pay.',
    ),
  (c: Cast) =>
    tf(
      `Only ${c.owner}, as owner, has any use for the accounts of ${c.firm}; outsiders such as employees, suppliers or the government have none.`,
      false,
      'Many outsiders use accounting information: lenders, suppliers, customers, employees, investors, the government and the public each use it for their own decisions.',
      'Thought accounts are kept only for the owner.',
      'Each group dealing with the business relies on its accounts for a different decision.',
    ),
  (c: Cast) =>
    tf(
      `The management of ${c.company} is an internal user of its accounting information, while its lenders, suppliers, investors and the government are external users.`,
      true,
      'Users inside the business, such as management, are internal users; those outside it who deal with or regulate it are external users.',
      'Mixed up internal and external users.',
      'Internal or external depends on whether the user is inside the business running it.',
    ),
  (c: Cast) =>
    tf(
      `The suppliers who sell goods on credit to ${c.firm} are internal users of its accounting information.`,
      false,
      'Suppliers are outside the business, so they are external users; they look at whether the business can pay its dues on time.',
      'Thought regular dealings make a supplier an internal user.',
      'However close the dealings, a supplier is outside the business.',
    ),
  (c: Cast) =>
    tf(
      `The government uses the accounting information of ${c.company} to assess its taxes and to frame economic policy.`,
      true,
      'Tax assessment and policy-making both rely on the accounting information of businesses.',
      'Did not see the government as a user of accounts.',
      'Taxes such as income tax and GST are worked out from accounting records.',
    ),
  (c: Cast) =>
    tf(
      `People who are only thinking of buying shares in ${c.company} are not users of its accounting information, because they have not yet invested anything.`,
      false,
      'Prospective investors are users too: they study the accounts to decide whether to invest at all.',
      'Counted only present investors as users.',
      'The decision whether to invest is made before investing, from the accounts.',
    ),
  (c: Cast) =>
    tf(
      `A customer who buys from ${c.company} under a long-term contract may use its accounts to judge whether the company will continue to supply.`,
      true,
      'Customers with long-term dealings are interested in the continuance of the business that supplies them.',
      'Thought customers have no interest in a supplier’s accounts.',
      'A buyer who depends on regular supply needs the supplier to stay in business.',
    ),
  (c: Cast) =>
    tf(
      `The management of ${c.company} needs accounting information only once a year, when the financial statements are published.`,
      false,
      'Management uses accounting information throughout the year to plan, control and take day-to-day decisions, not just at the year-end.',
      'Treated the published statements as the only accounting information.',
      'Internal reports are prepared as often as management needs them.',
    ),
];

const judgeUsers = byRules<boolean>([
  [/uses the firm’s accounts mainly to judge whether interest and the loan/, true],
  [/as owner, has any use for the accounts/, false],
  [/is an internal user of its accounting information, while its lenders/, true],
  [/sell goods on credit to .* are internal users/, false],
  [/to assess its taxes and to frame economic policy/, true],
  [/only thinking of buying shares/, false],
  [/under a long-term contract may use its accounts/, true],
  [/needs accounting information only once a year/, false],
]);

export const tfUsersTemplate = tfTemplate({
  id: 'A01.tf-users',
  conceptId: 'c2',
  difficulty: 'medium',
  items: usersItems,
  hints: ['Internal users run the business; external users deal with it from outside.', 'Ask what decision each user is trying to make.'],
  judge: judgeUsers,
});

// ---------------------------------------------------------------- c3: book-keeping, accounting or accountancy

const BOOKS = 'Book-keeping';
const BEYOND = 'Accounting beyond book-keeping';
const DISCIPLINE = 'Accountancy as a discipline';
const AUDIT = 'Auditing of the accounts';

/** Why each label is wrong for work that belongs under another one. */
const NOT_THIS: Record<string, [mistake: string, why: string]> = {
  [BOOKS]: ['Stretched book-keeping past the ledger.', 'Book-keeping stops once transactions are recorded in date order and grouped in the ledger.'],
  [BEYOND]: ['Took work on the records for the later stages of accounting.', 'The stages beyond book-keeping start with statements and go on to analysing, interpreting and communicating.'],
  [DISCIPLINE]: ['Used the name of the whole subject for one piece of work.', 'Accountancy is the whole body of theory and practice, which people study; a task done for one firm is a part of it.'],
  [AUDIT]: ['Took ordinary accounting work for a check by an outsider.', 'An audit is an independent examination of accounts that others have prepared.'],
};

const workCase = (text: string, correct: string, key: string, working: string): McqCase => ({
  text: `${text}\n\nWhich name fits best?`,
  correct,
  errors: Object.entries(NOT_THIS)
    .filter(([label]) => label !== correct)
    .map(([label, [mistake, why]]) => err(label, mistake, why, label === key ? true : undefined)),
  working,
  explanation: `${correct}. ${working}`,
});

const workCases = [
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} writes up each day’s receipts and payments in the cash book.`, BOOKS, BEYOND, 'Recording day-to-day transactions in the books is the book-keeper’s work.'),
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} posts last week’s journal entries to the accounts of customers and suppliers.`, BOOKS, BEYOND, 'Posting groups what is already recorded. It is the last step of book-keeping.'),
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} sees that every purchase invoice of the month is entered in date order.`, BOOKS, AUDIT, 'A complete record in order of date is the aim of book-keeping.'),
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} turns the ledger balances into a Profit and Loss Account and a Balance Sheet.`, BEYOND, BOOKS, 'Statements summarise what the ledger holds, so this goes beyond keeping the records.'),
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} explains to ${c.owner} why the margin on sales fell this year.`, BEYOND, BOOKS, 'Explaining what the figures mean is interpreting, a later stage of accounting.'),
  (c: Cast) => workCase(`At ${c.firm}, ${c.other} sends the bank a note on how the year’s results support a loan.`, BEYOND, BOOKS, 'Passing information to a user is communicating, the last stage of accounting.'),
  (c: Cast) => workCase(`${c.other} enrols for a course on the theory, principles and methods that everyone who prepares accounts relies on.`, DISCIPLINE, BEYOND, 'The whole body of theory and practice is accountancy; accounting is a part of it.'),
  (c: Cast) => workCase(`${c.other} asks for one word that covers book-keeping, accounting and all the principles behind them.`, DISCIPLINE, BEYOND, 'Book-keeping is part of accounting, and accounting is part of accountancy, the widest of the three.'),
];

const judgeWork = byRules<string>([
  [/in the cash book|posts last week|entered in date order/, BOOKS],
  [/turns the ledger balances|explains to .* why the margin|sends the bank a note/, BEYOND],
  [/enrols for a course|one word that covers/, DISCIPLINE],
]);

export const mcqWorkTemplate = caseMcqTemplate({
  id: 'A01.mcq-bookkeeping-or-accounting',
  conceptId: 'c3',
  difficulty: 'medium',
  cases: workCases,
  hints: ['Is a record being made, or is a finished record being used?', 'Of the three words, accountancy is the widest and book-keeping the narrowest.'],
  judge: judgeWork,
});

// ---------------------------------------------------------------- c3: true/false on book-keeping and accounting

const bookItems = [
  (c: Cast) =>
    tf(
      `At ${c.firm}, book-keeping is concerned with recording the transactions, while accounting goes further and includes summarising, analysing and interpreting them.`,
      true,
      'Book-keeping is the recording stage; accounting includes book-keeping and goes on to summarise, analyse, interpret and communicate.',
      'Thought book-keeping and accounting are the same thing.',
      'Accounting begins where book-keeping ends and covers the later stages too.',
    ),
  (c: Cast) =>
    tf(
      `${c.owner} says that accounting is one part of book-keeping.`,
      false,
      'It is the other way round: book-keeping is one part of accounting, its recording stage.',
      'Reversed the relationship between book-keeping and accounting.',
      'Accounting is the wider process; book-keeping is the part of it that records.',
    ),
  (c: Cast) =>
    tf(
      `Without properly kept records, the accountant of ${c.firm} could not prepare reliable financial statements, because book-keeping is the base on which accounting is built.`,
      true,
      'Accounting works on the records produced by book-keeping; if the records are poor, the statements built on them are too.',
      'Thought accounting can do without book-keeping.',
      'The summarising and analysis stages need complete and accurate records to work on.',
    ),
  (c: Cast) =>
    tf(
      `At ${c.firm}, book-keeping calls for more analytical skill and judgment than accounting.`,
      false,
      'Book-keeping is largely routine recording; accounting needs greater analytical skill and judgment to summarise, analyse and interpret.',
      'Thought recording is the harder, more judgmental task.',
      'Interpreting results and choosing how to present them needs more judgment than routine recording.',
    ),
  (c: Cast) =>
    tf(
      `Accountancy is a wider word than accounting: it covers the whole body of theory and practice that ${c.other} studies to become an accountant.`,
      true,
      'Accountancy is the discipline as a whole; accounting is a part of it, and book-keeping a part of accounting.',
      'Took accountancy and accounting to be the same width.',
      'Accounting is the process carried out in a business; accountancy is the subject that process belongs to.',
    ),
  (c: Cast) =>
    tf(
      `At ${c.firm}, book-keeping ends with analysing and interpreting the financial statements.`,
      false,
      'Analysing and interpreting are stages of accounting; book-keeping stops at recording transactions and posting them to the ledger.',
      'Placed the analysis stage inside book-keeping.',
      'Book-keeping produces the records; analysing them is accounting work beyond it.',
    ),
  (c: Cast) =>
    tf(
      `When ${c.other} at ${c.firm} posts journal entries to the ledger, the work is still book-keeping.`,
      true,
      'Book-keeping covers recording transactions and grouping them in the ledger.',
      'Ended book-keeping at the journal.',
      'Posting only regroups what has been recorded, so it belongs to book-keeping.',
    ),
  (c: Cast) =>
    tf(
      `${c.owner} says that accounting is wider than accountancy, because accounting is done every day at ${c.firm}.`,
      false,
      'Accountancy is the wider term: it is the whole discipline, of which accounting is a part.',
      'Took the daily process to be wider than the subject.',
      'How often the work is done does not matter; accountancy takes in accounting and the principles behind it.',
    ),
];

const judgeBook = byRules<boolean>([
  [/book-keeping is concerned with recording the transactions, while accounting goes further/, true],
  [/says that accounting is one part of book-keeping/, false],
  [/book-keeping is the base on which accounting is built/, true],
  [/book-keeping calls for more analytical skill and judgment than accounting/, false],
  [/Accountancy is a wider word than accounting/, true],
  [/book-keeping ends with analysing and interpreting the financial statements/, false],
  [/posts journal entries to the ledger, the work is still book-keeping/, true],
  [/says that accounting is wider than accountancy/, false],
]);

export const tfBookkeepingTemplate = tfTemplate({
  id: 'A01.tf-bookkeeping',
  conceptId: 'c3',
  difficulty: 'easy',
  items: bookItems,
  hints: ['Book-keeping records; accounting records and then summarises, analyses, interprets and communicates.', 'Of the three words, accountancy is the widest.'],
  judge: judgeBook,
  version: 2,
});

export const basicsTemplates: Template[] = [
  mcqProcessStageTemplate,
  tfMeaningTemplate,
  mcqUserNeedTemplate,
  tfUsersTemplate,
  mcqWorkTemplate,
  tfBookkeepingTemplate,
] as Template[];

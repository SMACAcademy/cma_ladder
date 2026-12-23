/** A25 templates on the four frameworks of accounting (c1 to c5). */
import type { Template } from '../api';
import { no, topicKit, type Category, type Item, type Point, type Scene } from './A25.shared';

const { points, pairs, classify, matched, scenes } = topicKit('A25');

type Frame = 'con' | 'leg' | 'ins' | 'reg';

const FRAMES: Record<Frame, Category> = {
  con: { label: 'Conceptual framework', is: 'an objective or basic idea of financial reporting' },
  leg: { label: 'Legal framework', is: 'a requirement of an Act or of rules made under it' },
  ins: { label: 'Institutional framework', is: 'a standard developed by a professional institute' },
  reg: { label: 'Regulatory framework', is: 'a direction from the regulator of a market or sector' },
};

const FRAME_HINT = 'Ask who speaks: basic ideas, Parliament, a professional institute, or a sector’s regulator.';

// ---------------------------------------------------------------- c1: the four frameworks

const sources: Item<Frame>[] = [
  { text: '{F} is unsure how to treat a new kind of deal. {A} goes back to the meaning of an asset and the aims of financial statements.', cat: 'con', near: 'ins', because: 'Definitions of the elements and the aims of reporting are the basic ideas that make up the conceptual framework.' },
  { text: '{A} asks which qualities, such as relevance and comparability, make the accounts of {F} useful to a lender.', cat: 'con', near: 'ins', because: 'The qualities that make information useful are part of the conceptual framework.' },
  { text: '{A} explains to {B} that financial statements exist to help investors and lenders decide.', cat: 'con', near: 'leg', because: 'The purpose of financial statements is stated by the conceptual framework.' },
  { text: '{F} is a company. {A} arranges the items of its balance sheet as Schedule III to the Companies Act, 2013 requires.', cat: 'leg', near: 'ins', because: 'Schedule III is part of an Act, so the layout comes from the legal framework.' },
  { text: '{A} and {B} have no written terms, so they look in the Indian Partnership Act, 1932 to see how profit is shared.', cat: 'leg', near: 'con', because: 'The sharing rule is taken from an Act passed by the legislature: the legal framework.' },
  { text: '{A} prepares the yearly Statement of Account and Solvency of an LLP because the LLP Act, 2008 asks for it.', cat: 'leg', near: 'reg', because: 'The statement is required by an Act, which is the legal framework.' },
  { text: '{F} values its closing stock at the lower of cost and net realisable value, following the accounting standard on inventories.', cat: 'ins', near: 'leg', because: 'Accounting standards are developed by a professional institute: the institutional framework.' },
  { text: '{A} classifies factory overheads for {F} by following a Cost Accounting Standard.', cat: 'ins', near: 'reg', because: 'Cost Accounting Standards are developed by the Institute of Cost Accountants of India, so they belong to the institutional framework.' },
  { text: 'A listed company publishes its results every quarter in the form SEBI has laid down for listed entities.', cat: 'reg', near: 'leg', because: 'SEBI regulates the securities market, and what it asks of listed entities is the regulatory framework.' },
  { text: 'A bank treats a loan as non-performing by applying the norms the Reserve Bank of India has set for banks.', cat: 'reg', near: 'leg', because: 'The Reserve Bank regulates banks, so its norms are the regulatory framework.' },
  { text: 'An insurer changes the way it reports its business after a new direction from IRDAI.', cat: 'reg', near: 'leg', because: 'IRDAI regulates the insurance sector; its directions form part of the regulatory framework.' },
];

export const frameworkOfSource = classify({
  name: 'framework-of-source', concept: 'c1', difficulty: 'easy', hint: FRAME_HINT,
  ask: 'Which framework of accounting is at work here?', cats: FRAMES, items: sources,
});

const wholePoints: Point[] = [
  { right: 'It gives a common basis for recognising and measuring items.', wrong: 'It leaves each business to invent its own way of measuring items.', slip: 'Thought a framework gives complete freedom.', why: 'A framework is a shared set of ideas and rules, so different businesses measure items on a common basis.' },
  { right: 'It covers disclosure in the accounts as well as measurement.', wrong: 'It covers measurement and leaves disclosure out of its reach.', slip: 'Left disclosure out of the framework.', why: 'Recognition, measurement, presentation and disclosure are all guided by the frameworks.' },
  { right: 'It makes the accounts of two businesses easier to compare.', wrong: 'It makes the accounts of two businesses harder to compare.', slip: 'Missed the main benefit of common rules.', why: 'Accounts drawn up on the same basis can be compared.' },
  { right: 'It has four parts, and they work together.', wrong: 'It has four parts, and a business picks one of them.', slip: 'Treated the four frameworks as alternatives.', why: 'The frameworks support one another; a company meets the law, the standards and its regulator at the same time.' },
  { right: 'Its legal part comes from Acts and the rules under them.', wrong: 'Its legal part comes from standards written by accountants.', slip: 'Mixed up law and standards.', why: 'The legal framework is made of statutes; standards belong to the institutional framework.' },
  { right: 'Its institutional part comes from professional institutes.', wrong: 'Its institutional part comes from the regulators of markets.', slip: 'Mixed up institutes and regulators.', why: 'Institutes develop standards; regulators such as SEBI form the regulatory framework.' },
  { right: 'Its conceptual part holds the aims and basic ideas.', wrong: 'Its conceptual part holds the formats fixed by an Act.', slip: 'Mixed up ideas and legal formats.', why: 'Objectives, definitions and qualities of information are conceptual; formats fixed by an Act are legal.' },
  { right: 'It improves the quality of the reports users receive.', wrong: 'It matters to tax officers and to no other user.', slip: 'Narrowed the users to one.', why: 'Better and more uniform reports help every user: owners, lenders, investors and others.' },
];

export const frameworkMeaning = points({
  name: 'framework-meaning', concept: 'c1', difficulty: 'easy', hint: 'A framework is a support that every set of accounts rests on.',
  about: 'the framework of accounting', bank: wholePoints, find: 'right',
});

const mixed: Item<Frame>[] = [
  { text: 'Definition of a liability', cat: 'con', near: 'ins', because: 'Definitions of the elements of financial statements are conceptual.' },
  { text: 'Qualities of useful information', cat: 'con', near: 'ins', because: 'Relevance, reliability and similar qualities are conceptual.' },
  { text: 'Aim of general-purpose statements', cat: 'con', near: 'leg', because: 'The objective of reporting is conceptual.' },
  { text: 'Companies Act, 2013', cat: 'leg', near: 'reg', because: 'It is an Act of Parliament, so it is legal.' },
  { text: 'Indian Partnership Act, 1932', cat: 'leg', near: 'con', because: 'It is an Act, so it is legal.' },
  { text: 'Banking Regulation Act, 1949', cat: 'leg', near: 'reg', because: 'Its name has the word regulation, but it is an Act and so part of the legal framework.' },
  { text: 'Accounting standard on inventories', cat: 'ins', near: 'leg', because: 'Standards are developed by a professional institute.' },
  { text: 'Cost Accounting Standards', cat: 'ins', near: 'reg', because: 'They are developed by the Institute of Cost Accountants of India.' },
  { text: 'RBI norms on non-performing loans', cat: 'reg', near: 'leg', because: 'They are set by the regulator of banks.' },
  { text: 'SEBI’s disclosure rules for listed entities', cat: 'reg', near: 'ins', because: 'They are set by the regulator of the securities market.' },
  { text: 'IRDAI’s reporting directions to insurers', cat: 'reg', near: 'leg', because: 'They are set by the regulator of the insurance sector.' },
];

export const frameworkMatch = matched({
  name: 'framework-match', concept: 'c1', difficulty: 'complex', hint: FRAME_HINT,
  ask: 'Which of these is matched with the right framework of accounting?', cats: FRAMES, items: mixed,
});

// ---------------------------------------------------------------- c2: conceptual

const conceptualPoints: Point[] = [
  { right: 'It states what financial statements are meant to achieve.', wrong: 'It states the penalties for not keeping proper accounts.', slip: 'Took a matter of law for a concept.', why: 'Objectives are its starting point. Matters such as penalties are laid down by Acts.' },
  { right: 'It helps those who write accounting standards.', wrong: 'It is a short summary of the accounting standards in force.', slip: 'Took the ideas behind the standards for a digest of them.', why: 'Standard-setters build on its ideas, so that standards agree with one another.' },
  { right: 'It guides a preparer when no standard covers an item.', wrong: 'It is of no help when no standard covers an item.', slip: 'Thought guidance ends where the standards end.', why: 'Where no standard applies, a policy is chosen that fits the definitions and qualities it sets out.' },
  { right: 'It describes the qualities that make information useful.', wrong: 'It describes the duties of the auditor of a company.', slip: 'Brought in audit law.', why: 'Relevance, reliability and comparability are among the qualities it describes. Matters such as an auditor’s duties belong to law and auditing standards.' },
  { right: 'It is not itself an accounting standard.', wrong: 'It is the first of the accounting standards.', slip: 'Took the framework for a standard.', why: 'It lies behind the standards and does not set the treatment of any particular item.' },
  { right: 'It explains when an item should be recognised.', wrong: 'It lists the books that each trader must keep.', slip: 'Expected a list of books from a set of ideas.', why: 'It deals with recognition and measurement as ideas; which books must be kept is a matter for law and practice.' },
  { right: 'It helps when a standard allows a choice of policy.', wrong: 'It removes every choice of policy from the standards.', slip: 'Thought ideas leave no room for judgement.', why: 'Where a standard leaves a choice, its ideas help a preparer choose sensibly and consistently.' },
  { right: 'It defines elements such as assets, liabilities and income.', wrong: 'It fixes the rates at which each kind of income is taxed.', slip: 'Brought in tax law.', why: 'The elements of financial statements are defined in it. Matters such as tax rates come from tax law.' },
];

export const conceptualRole = points({
  name: 'conceptual-role', concept: 'c2', difficulty: 'easy', hint: 'Concepts are ideas and aims, not orders.',
  about: 'the conceptual framework', bank: conceptualPoints, find: 'right',
});

const conceptualScenes: Scene[] = [
  {
    text: '{A} is choosing how {F} should account for a deal that no accounting standard deals with. What should guide the choice?',
    correct: 'The definitions and qualities in the conceptual framework',
    wrong: [no('The treatment that gives the highest profit for the year', 'Let the result decide the policy.', 'A policy must give relevant and reliable information, whatever it does to profit.', true), no('The treatment a rival firm happens to use', 'Copied another business without a reason.', 'A rival’s habit is not a principle; the choice must rest on the basic ideas.'), no('No treatment: the deal is left out of the accounts', 'Left out a real transaction.', 'The lack of a standard does not make a transaction disappear.')],
    because: 'When no standard applies, the preparer turns to the ideas in the conceptual framework and picks a policy that agrees with them.',
  },
  {
    text: 'Two standards are being written by different teams. What keeps them from using the word “asset” in two senses?',
    correct: 'A common definition in the conceptual framework',
    wrong: [no('The format of the balance sheet laid down in an Act', 'Looked for a definition in a layout.', 'A format says where an item goes, not what it is.', true), no('The directions given by a sector’s regulator', 'Looked to a regulator for a general idea.', 'A regulator speaks to its own sector; the meaning of an asset is general.'), no('The policy notes published by a large company', 'Looked to one company’s accounts.', 'One company’s notes explain its own policies only.')],
    because: 'The conceptual framework defines the elements once, and every standard builds on that definition.',
  },
  {
    text: '{A} says the accounts of {F} should let a lender compare this year with last year. Which part of the conceptual framework is {A} using?',
    correct: 'A quality of useful information',
    wrong: [no('The definition of a liability', 'Mixed up an element with a quality.', 'A liability is an element of the balance sheet; being comparable is a quality of information.', true), no('The basis for measuring an asset', 'Mixed up measurement with a quality.', 'Measurement gives an amount; comparability describes how useful the information is.'), no('The test for recognising income', 'Mixed up recognition with a quality.', 'Recognition decides whether an item enters the accounts at all.')],
    because: 'Comparability is one of the qualities that make information useful.',
  },
  {
    text: '{A} asks whether a payment by {F} for staff training is an asset or an expense, and looks for the meaning of an asset. Which part of the conceptual framework helps?',
    correct: 'The definitions of the elements',
    wrong: [no('The objective of reporting', 'Went to the aim instead of the definition.', 'The objective says why statements are prepared, not what an asset is.', true), no('The quality of comparability', 'Took a quality for a definition.', 'Comparability does not say what an asset is.'), no('The list of users of accounts', 'Took the users for a definition.', 'Knowing who reads accounts does not settle what an asset is.')],
    because: 'Assets, liabilities, income and expenses are the elements, and the framework defines each of them.',
  },
  {
    text: 'A standard lets {F} choose between two ways of finding the cost of stock. How does the conceptual framework help?',
    correct: 'It points to the more useful way',
    wrong: [no('It forbids the use of either way', 'Thought ideas can cancel a standard.', 'The framework does not override a standard that allows both.', true), no('It requires a new choice every year', 'Forgot consistency.', 'A policy once chosen is followed consistently unless there is good reason to change.'), no('It requires the way that lowers tax', 'Let tax decide the policy.', 'Its aim is useful information, not a smaller tax bill.')],
    because: 'Where a standard leaves a choice, the qualities of useful information help the preparer decide.',
  },
  {
    text: 'A particular standard and the conceptual framework seem to differ on one item in the accounts of {F}. Which should {A} follow?',
    correct: 'The standard, which governs that item',
    wrong: [no('The conceptual framework, which overrides every standard', 'Ranked the ideas above the standard.', 'The framework is not a standard and does not override one.', true), no('Neither, so the item is left out', 'Dropped the item from the accounts.', 'A real item must still be accounted for.'), no('The average of the two amounts', 'Invented a middle figure.', 'An average follows neither source.')],
    because: 'The conceptual framework supports the standards; where a standard covers an item, the standard is followed.',
  },
  {
    text: '{A} is told that the accounts of {F} are prepared for users who cannot demand special reports. What is the name for such accounts in the conceptual framework?',
    correct: 'General-purpose financial statements',
    wrong: [no('Statutory statements of cost', 'Took cost records for financial statements.', 'Cost statements serve management or a specific law, not outside users in general.', true), no('Management accounts for the directors', 'Took internal reports for outside ones.', 'Managers can ask for any report they need, so their reports are made to order.'), no('Computations of taxable income', 'Took a tax working for a report to users.', 'A tax computation is made for the tax authority, which can ask for what it needs.')],
    because: 'Statements for users who must rely on what is published are called general-purpose financial statements.',
  },
  {
    text: 'Last year {F} treated repairs as an expense; this year it wants to treat the same repairs as an asset, only to show more profit. Which idea does this offend most?',
    correct: 'Information should be neutral and comparable',
    wrong: [no('Statements should be drawn up in rupees', 'Picked a rule that is not broken.', 'The currency is not in question.', true), no('Accounts should cover a period of twelve months', 'Picked the period instead of the policy.', 'The length of the period is the same in both years.'), no('Every entry should have two equal sides', 'Picked double entry.', 'Both treatments have a debit and a credit.')],
    because: 'Changing a treatment to push up profit makes the information biased, and the two years can no longer be compared.',
  },
];

export const conceptualUse = scenes({
  name: 'conceptual-use', concept: 'c2', difficulty: 'medium', hint: 'Think of aims, definitions and qualities.', bank: conceptualScenes,
});

export const conceptualPairs = pairs({
  name: 'conceptual-pairs', concept: 'c2', difficulty: 'complex', hint: 'Test each statement by itself before you look at the options.',
  about: 'the conceptual framework', bank: conceptualPoints,
});

// ---------------------------------------------------------------- c3: legal

type Statute = 'firm' | 'llp' | 'co' | 'bank' | 'ins';
const STATUTES: Record<Statute, Category> = {
  firm: { label: 'Indian Partnership Act, 1932', is: 'a matter between partners of an ordinary firm' },
  llp: { label: 'Limited Liability Partnership Act, 2008', is: 'a matter for a limited liability partnership' },
  co: { label: 'Companies Act, 2013', is: 'a matter for companies in general' },
  bank: { label: 'Banking Regulation Act, 1949', is: 'a matter special to banks' },
  ins: { label: 'Insurance Act, 1938', is: 'a matter special to insurers' },
};

const statuteItems: Item<Statute>[] = [
  { text: '{A} and {B} run a shop together as an ordinary firm and disagree about their shares of profit.', cat: 'firm', near: 'llp', because: 'An ordinary firm is governed by the Indian Partnership Act, 1932.' },
  { text: '{A} lends money to the ordinary firm in which {A} is a partner, and the deed does not mention interest on it.', cat: 'firm', near: 'co', because: 'The rule on interest when the deed is silent is in the Indian Partnership Act, 1932.' },
  { text: '{A} and {B} practise as designers through a body whose name ends in LLP, and it must file its yearly accounts.', cat: 'llp', near: 'firm', because: 'A limited liability partnership has its own Act, the LLP Act of 2008.' },
  { text: 'The partners of an LLP want to know which Act makes their body separate from themselves.', cat: 'llp', near: 'co', because: 'The LLP Act of 2008 makes an LLP a legal person separate from its partners.' },
  { text: 'A private limited company selling furniture wants the prescribed layout for its balance sheet.', cat: 'co', near: 'ins', because: 'Schedule III to the Companies Act, 2013 gives the layout for companies in general.' },
  { text: 'A public company making cement issues shares at a premium and needs the rule on how the premium may be used.', cat: 'co', near: 'llp', because: 'The use of a securities premium is dealt with by the Companies Act, 2013.' },
  { text: 'A manufacturing company spends on social projects and wants the law that requires it to spend and report on them.', cat: 'co', near: 'bank', because: 'Corporate social responsibility is a requirement of the Companies Act, 2013.' },
  { text: 'A company licensed to carry on banking wants the special forms for its balance sheet.', cat: 'bank', near: 'co', because: 'A company whose business is banking uses the forms in the Banking Regulation Act, 1949.' },
  { text: 'A company selling life cover wants the Act that is special to its line of business.', cat: 'ins', near: 'bank', because: 'Insurers have their own statute, the Insurance Act, 1938.' },
];

export const governingAct = classify({
  name: 'governing-act', concept: 'c3', difficulty: 'easy', hint: 'First name the kind of organisation, then its Act.',
  ask: 'Which Act should be looked at first?', cats: STATUTES, items: statuteItems,
});

const legalPoints: Point[] = [
  { right: 'It can fix the form in which a balance sheet is shown.', wrong: 'It has no say in the form of a balance sheet.', slip: 'Thought law stops at setting up the business.', why: 'Schedule III to the Companies Act, 2013, for example, lays down the form for companies.' },
  { right: 'It includes rules the government makes under an Act.', wrong: 'It leaves out rules the government makes under an Act.', slip: 'Counted the Act but not its rules.', why: 'Rules made under an Act have the force of law and are part of the legal framework.' },
  { right: 'It differs with the form of organisation.', wrong: 'It is the same for every form of organisation.', slip: 'Thought one Act covers every business.', why: 'Firms, LLPs and companies each have their own Act.' },
  { right: 'It can say how a certain transaction must be treated.', wrong: 'It never deals with the treatment of a transaction.', slip: 'Left the treatment of transactions to standards alone.', why: 'The Companies Act, for example, says how a securities premium may be used.' },
  { right: 'It sets fewer accounting rules for a sole trader than for a company.', wrong: 'It sets more accounting rules for a sole trader than for a company.', slip: 'Reversed the weight of the rules.', why: 'A sole proprietorship has no Act of its own, while a company’s accounts are closely governed.' },
  { right: 'It can require proper books of account to be kept.', wrong: 'It leaves a company free to keep no books at all.', slip: 'Thought book-keeping is optional for a company.', why: 'The Companies Act, 2013 requires every company to keep proper books of account.' },
  { right: 'It adds a special Act for a business such as banking.', wrong: 'It treats a bank as if it were an ordinary trader.', slip: 'Forgot the special statutes.', why: 'Banks, insurers and electricity companies have special statutes as well as the general law.' },
  { right: 'It is made by the legislature, not by accountants.', wrong: 'It is made by accountants, not by the legislature.', slip: 'Mixed up law and standards.', why: 'Statutes are passed by the legislature; accountants’ institutes develop standards.' },
];

export const legalRole = points({
  name: 'legal-role', concept: 'c3', difficulty: 'medium', hint: 'Look for the statement that is false.',
  about: 'the legal framework of accounting', bank: legalPoints, find: 'wrong',
});

// ---------------------------------------------------------------- c4: institutional

type Body = 'ca' | 'cma' | 'sebi' | 'rbi';
const BODIES: Record<Body, Category> = {
  ca: { label: 'Institute of Chartered Accountants of India', is: 'a standard on financial accounting' },
  cma: { label: 'Institute of Cost Accountants of India', is: 'a standard on cost accounting' },
  sebi: { label: 'Securities and Exchange Board of India', is: 'a rule for the securities market' },
  rbi: { label: 'Reserve Bank of India', is: 'a rule for banks' },
};
const bodyItems: Item<Body>[] = [
  { text: '{A} needs a standard on how a business should show depreciation in its financial statements.', cat: 'ca', near: 'cma', because: 'Standards on financial statements are developed by the Institute of Chartered Accountants of India.' },
  { text: '{A} needs a standard on valuing the closing stock shown in the balance sheet of {F}.', cat: 'ca', near: 'cma', because: 'The standard on inventories is an accounting standard, developed by the Institute of Chartered Accountants of India.' },
  { text: '{A} wants a standard on when {F} may recognise revenue in its Profit and Loss Account.', cat: 'ca', near: 'cma', because: 'Revenue recognition is covered by an accounting standard, developed by the Institute of Chartered Accountants of India.' },
  { text: '{A} wants a standard on disclosing the accounting policies {F} has followed.', cat: 'ca', near: 'cma', because: 'Disclosure of accounting policies is covered by an accounting standard, developed by the Institute of Chartered Accountants of India.' },
  { text: '{A} is preparing a cost statement and needs a standard on material cost.', cat: 'cma', near: 'ca', because: 'Standards for cost statements are developed by the Institute of Cost Accountants of India.' },
  { text: '{A} needs a standard on sharing out overheads in a cost statement of {F}.', cat: 'cma', near: 'ca', because: 'Overheads in a cost statement are covered by a Cost Accounting Standard of the Institute of Cost Accountants of India.' },
  { text: '{A} wants a standard on working out the capacity of a factory for costing.', cat: 'cma', near: 'ca', because: 'Capacity for costing is covered by a Cost Accounting Standard of the Institute of Cost Accountants of India.' },
  { text: '{A} wants a standard on employee cost for the cost records of {F}.', cat: 'cma', near: 'ca', because: 'Employee cost in cost records is covered by a Cost Accounting Standard of the Institute of Cost Accountants of India.' },
];

export const standardSetter = classify({
  name: 'standard-setter', concept: 'c4', difficulty: 'easy', hint: 'Is the subject a financial statement or a cost statement?',
  ask: 'Which body develops such a standard?', cats: BODIES, items: bodyItems,
});

const institutionalPoints: Point[] = [
  { right: 'Its standards make the accounts of different businesses comparable.', wrong: 'Its standards are meant to make each business’s accounts unique.', slip: 'Turned the aim of standards round.', why: 'The aim of a standard is a common treatment, so that accounts can be compared.' },
  { right: 'It includes standards on cost accounting as well as financial accounting.', wrong: 'It includes standards on financial accounting but none on cost accounting.', slip: 'Forgot Cost Accounting Standards.', why: 'The Institute of Cost Accountants of India develops Cost Accounting Standards.' },
  { right: 'India has two main sets of standards: Accounting Standards and Ind AS.', wrong: 'India has a single set of standards, used by every business.', slip: 'Forgot that two sets are in use.', why: 'Ind AS applies to certain companies; Accounting Standards apply to the rest.' },
  { right: 'Its standards draw on the ideas of the conceptual framework.', wrong: 'Its standards are written without any link to basic concepts.', slip: 'Cut the standards off from the ideas behind them.', why: 'The conceptual framework is the base on which standards are developed.' },
  { right: 'It is the work of professional institutes, not of a market regulator.', wrong: 'It is the work of a market regulator, not of professional institutes.', slip: 'Mixed up institutes and regulators.', why: 'Institutes develop standards; a market regulator such as SEBI belongs to the regulatory framework.' },
  { right: 'A standard becomes law for companies when the government notifies it.', wrong: 'A standard can never have the backing of law for companies.', slip: 'Thought standards and law never meet.', why: 'Standards for companies are notified by the Central Government as rules under the Companies Act, so the two frameworks meet.' },
  { right: 'A standard deals with recognition, measurement and disclosure of items.', wrong: 'A standard deals with the rate of tax to be paid on each item.', slip: 'Mixed up accounting standards and tax law.', why: 'A standard says how an item is recognised, measured and disclosed. Matters such as tax rates come from tax law.' },
  { right: 'Its standards cut down the number of ways an item may be treated.', wrong: 'Its standards add to the number of ways an item may be treated.', slip: 'Reversed the effect of standards.', why: 'Standards narrow the choice of treatments and so reduce confusion.' },
];

export const institutionalRole = points({
  name: 'institutional-role', concept: 'c4', difficulty: 'medium', hint: 'Institutes write standards. What are standards for?',
  about: 'the institutional framework in India', bank: institutionalPoints, find: 'right',
});

export const institutionalPairs = pairs({
  name: 'institutional-pairs', concept: 'c4', difficulty: 'complex', hint: 'Test each statement by itself before you look at the options.',
  about: 'the institutional framework in India', bank: institutionalPoints,
});

// ---------------------------------------------------------------- c5: regulatory

type Regulator = 'rbi' | 'sebi' | 'irdai' | 'pfrda' | 'cerc';
const REGULATORS: Record<Regulator, Category> = {
  rbi: { label: 'RBI', is: 'a matter for banks and the money market' },
  sebi: { label: 'SEBI', is: 'a matter for the securities market' },
  irdai: { label: 'IRDAI', is: 'a matter for insurers' },
  pfrda: { label: 'PFRDA', is: 'a matter for pension funds' },
  cerc: { label: 'CERC', is: 'a matter for electricity tariffs' },
};
const regulatorItems: Item<Regulator>[] = [
  { text: 'A bank wants to know when an overdue loan must be shown as non-performing.', cat: 'rbi', near: 'sebi', because: 'The Reserve Bank of India sets the norms for the loans of banks.' },
  { text: 'A lending institution checks how much must be provided on loans that have gone bad.', cat: 'rbi', near: 'irdai', because: 'Provisioning norms for lenders come from the Reserve Bank of India.' },
  { text: 'A company whose shares are traded on a stock exchange must publish quarterly results.', cat: 'sebi', near: 'rbi', because: 'The Securities and Exchange Board of India sets the reporting duties of listed entities.' },
  { text: 'A company offering its shares to the public for the first time must disclose financial facts in its offer document.', cat: 'sebi', near: 'rbi', because: 'Public issues of shares are regulated by the Securities and Exchange Board of India.' },
  { text: 'A mutual fund wants the rules on how it should value and report its investments.', cat: 'sebi', near: 'pfrda', because: 'Mutual funds are regulated by the Securities and Exchange Board of India.' },
  { text: 'A company selling health cover wants the rules on preparing its yearly returns.', cat: 'irdai', near: 'sebi', because: 'The Insurance Regulatory and Development Authority of India regulates insurers.' },
  { text: 'A life insurer checks what it must report about claims it has not yet paid.', cat: 'irdai', near: 'pfrda', because: 'Reporting by insurers is regulated by the Insurance Regulatory and Development Authority of India.' },
  { text: 'A manager of retirement savings under the National Pension System wants its reporting rules.', cat: 'pfrda', near: 'irdai', because: 'The Pension Fund Regulatory and Development Authority regulates pension funds.' },
  { text: 'A power producer supplying several States wants the terms on which its tariff is worked out.', cat: 'cerc', near: 'sebi', because: 'The Central Electricity Regulatory Commission sets the terms for such tariffs, which shape the producer’s cost records and accounts.' },
];

export const whichRegulator = classify({
  name: 'which-regulator', concept: 'c5', difficulty: 'easy', hint: 'Which sector is the entity in?',
  ask: 'Whose regulations apply?', cats: REGULATORS, items: regulatorItems,
});

const lawOrRegulation: Item<Frame>[] = [
  { text: '{A} reads the Banking Regulation Act, 1949 to find the form of a bank’s balance sheet.', cat: 'leg', near: 'reg', because: 'The word regulation is in its title, but it is an Act passed by the legislature, so it belongs to the legal framework.' },
  { text: '{A} reads the Insurance Act, 1938 to find what an insurer must do.', cat: 'leg', near: 'reg', because: 'This is an Act, so it belongs to the legal framework even though insurers also have a regulator.' },
  { text: '{A} reads the rules made by the Central Government under the Companies Act, 2013 on keeping accounts.', cat: 'leg', near: 'reg', because: 'Rules made by the government under an Act are part of the legal framework.' },
  { text: '{A} applies a circular from the Reserve Bank of India on income from bad loans.', cat: 'reg', near: 'leg', because: 'A circular from the regulator of banks belongs to the regulatory framework; it is not an Act.' },
  { text: '{A} checks what SEBI requires a listed company to tell the stock exchanges about its results.', cat: 'reg', near: 'leg', because: 'What the market regulator requires is the regulatory framework, on top of the Companies Act.' },
  { text: '{A} works out the cost records of a power company in the way the electricity commission’s tariff terms need.', cat: 'reg', near: 'ins', because: 'The commission is the regulator of the sector, so its terms are the regulatory framework.' },
  { text: '{A} follows the accounting standard on cash flow statements for {F}.', cat: 'ins', near: 'reg', because: 'A standard is developed by a professional institute: the institutional framework.' },
  { text: '{A} uses a Cost Accounting Standard to work out the cost of packing material.', cat: 'ins', near: 'reg', because: 'Cost Accounting Standards come from the Institute of Cost Accountants of India, which is an institute and not a sector regulator.' },
  { text: '{A} tests whether an amount meets the general definition of income before choosing a policy.', cat: 'con', near: 'ins', because: 'A general definition of an element is part of the conceptual framework, not of any single standard.' },
];

export const lawRegulationStandard = classify({
  name: 'law-regulation-or-standard', concept: 'c5', difficulty: 'medium', hint: 'An Act is law; a circular from a sector’s regulator is regulation.',
  ask: 'Which framework is being used?', cats: FRAMES, items: lawOrRegulation,
});

const regulatoryPoints: Point[] = [
  { right: 'It adds to what the law already requires of a business.', wrong: 'It takes the place of the law for a regulated business.', slip: 'Thought regulation replaces law.', why: 'A listed company, for example, follows the Companies Act and SEBI’s regulations together.' },
  { right: 'It bears most on businesses in sectors that have a regulator.', wrong: 'It bears equally on every business, whatever its sector.', slip: 'Thought every business has a sector regulator.', why: 'A bank or an insurer feels it strongly; a small unregulated trader hardly at all.' },
  { right: 'It can affect the figures in the accounts, not just their layout.', wrong: 'It can affect the layout of accounts but never the figures.', slip: 'Thought regulators deal with layout alone.', why: 'Norms on bad loans, for example, decide how much income and provision a bank shows.' },
  { right: 'It includes the directions of the RBI to banks.', wrong: 'It includes the standards of professional institutes.', slip: 'Mixed up regulators and institutes.', why: 'RBI directions are regulatory; the standards of institutes are the institutional framework.' },
  { right: 'One company may have to follow more than one regulator.', wrong: 'One company can come under one regulator at most.', slip: 'Assumed a single regulator for each company.', why: 'A listed bank, for example, answers to both the RBI and SEBI.' },
  { right: 'SEBI’s part in it concerns listed entities and the securities market.', wrong: 'SEBI’s part in it concerns pension funds and life insurers.', slip: 'Mixed up the sectors of the regulators.', why: 'SEBI looks after the securities market; insurers and pension funds have their own regulators.' },
  { right: 'It can change when a regulator issues new directions.', wrong: 'It can change only when Parliament amends an Act.', slip: 'Confused a regulator’s directions with an Act.', why: 'A regulator can revise its own directions; an Act is changed by the legislature.' },
  { right: 'It protects those who deal with a sector, such as depositors.', wrong: 'It exists to help regulated businesses keep facts private.', slip: 'Turned the purpose of regulation round.', why: 'Regulators protect depositors, investors and policyholders, largely by better reporting.' },
];

export const regulatoryPairs = pairs({
  name: 'regulatory-pairs', concept: 'c5', difficulty: 'complex', hint: 'Test each statement by itself before you look at the options.',
  about: 'the regulatory framework', bank: regulatoryPoints,
});

export const frameworkTemplates: Template[] = [
  frameworkOfSource, frameworkMeaning, frameworkMatch,
  conceptualRole, conceptualUse, conceptualPairs,
  governingAct, legalRole,
  standardSetter, institutionalRole, institutionalPairs,
  whichRegulator, lawRegulationStandard, regulatoryPairs,
] as Template[];

/** A25 templates on the forms of organisation and what each means for the accounts (c6 and c7). */
import { fact } from '@/content/facts';
import type { Template } from '../api';
import { no, topicKit, type Category, type Item, type Point, type Scene } from './A25.shared';

const { points, pairs, classify, matched, scenes } = topicKit('A25');

/** Interest a year on a partner’s loan when the deed is silent. */
const LOAN = `${fact('partnerLoanInterestPct', '2026-12-23')}%`;

type Form = 'sole' | 'firm' | 'llp' | 'co';
const FORMS: Record<Form, Category> = {
  sole: { label: 'Sole proprietorship', is: 'a business with one owner and no Act of its own' },
  firm: { label: 'Partnership firm', is: 'a business of partners under the Act of 1932' },
  llp: { label: 'Limited liability partnership', is: 'a partnership that is a legal person under the Act of 2008' },
  co: { label: 'Company', is: 'a legal person with share capital under the Companies Act' },
};

// ---------------------------------------------------------------- c6: sole proprietorship and partnership

const formScenes: Item<Form>[] = [
  { text: '{A} alone puts in the money, takes all the profit and bears all the loss of {F}.', cat: 'sole', near: 'co', because: 'One person owns the business and takes the whole result: a sole proprietorship.' },
  { text: 'The net profit of {F} is added to a single Capital Account, and money {A} takes for home use goes to a Drawings Account.', cat: 'sole', near: 'firm', because: 'A single capital account with drawings belongs to a business with one owner.' },
  { text: '{A} started {F} without registering under any business Act, and no Act fixes a form for its accounts.', cat: 'sole', near: 'firm', because: 'Only a sole proprietorship has no Act of its own.' },
  { text: '{A}, {B} and {C} share the profits of {F} as their deed says, and each is liable without limit for its debts.', cat: 'firm', near: 'llp', because: 'A deed between several owners with unlimited liability points to an ordinary partnership firm.' },
  { text: 'After the Profit and Loss Account, {F} prepares a Profit and Loss Appropriation Account showing salary to {A} and shares of profit. {A} is liable without limit for its debts.', cat: 'firm', near: 'llp', because: 'The account divides profit among partners, and liability without limit makes this an ordinary partnership firm.' },
  { text: '{A} and {B} keep a separate Capital Account for each of them. Their business is not a legal person apart from them.', cat: 'firm', near: 'llp', because: 'Several capital accounts, and no separate legal person, mean an ordinary partnership firm.' },
  { text: '{A} and {B} are partners, but the business is a legal person of its own and their liability is limited.', cat: 'llp', near: 'firm', because: 'Partners with limited liability in a separate legal person make a limited liability partnership.' },
  { text: 'Two partners file a Statement of Account and Solvency for their business every year.', cat: 'llp', near: 'co', because: 'This statement is asked of limited liability partnerships by the Act of 2008.' },
  { text: 'The owners hold shares, and part of the profit reaches them as dividend.', cat: 'co', near: 'llp', because: 'Shares and dividends belong to a company.' },
  { text: 'The balance sheet shows share capital and reserves, in the form set by Schedule III.', cat: 'co', near: 'llp', because: 'Schedule III to the Companies Act, 2013 is for companies.' },
];

export const nameTheForm = classify({
  name: 'name-the-form', concept: 'c6', difficulty: 'easy', hint: 'How many owners are there, and is their liability limited?',
  ask: 'Which form of organisation is this?', cats: FORMS, items: formScenes,
});

const solePoints: Point[] = [
  { right: 'The owner and the business are one in law but separate in the accounts.', wrong: 'The owner and the business are separate in law and in the accounts.', slip: 'Gave the business a legal life of its own.', why: 'The law sees one person; the entity concept still keeps the owner’s private affairs out of the business accounts.' },
  { right: 'Money taken for personal use is recorded as drawings.', wrong: 'Money taken for personal use is recorded as salary.', slip: 'Treated the owner as an employee.', why: 'The owner cannot be employed by the business; what is taken out reduces capital as drawings.' },
  { right: 'The whole net profit goes to one Capital Account.', wrong: 'The net profit is kept in a reserve until a dividend is declared.', slip: 'Used the language of a company.', why: 'There is a single owner, whose capital rises by the net profit.' },
  { right: 'The owner is liable for all its debts, without limit.', wrong: 'The owner is liable only up to the capital put in.', slip: 'Gave the owner limited liability.', why: 'The owner’s private property can be used to pay the debts of the business.' },
  { right: 'It has no special Act that sets the form of its accounts.', wrong: 'Its accounts must follow Schedule III to the Companies Act.', slip: 'Applied company law to a sole trader.', why: 'Schedule III is for companies; no Act fixes the form for a sole proprietorship.' },
  { right: 'Tax law may still require it to keep books and have them audited.', wrong: 'No law of any kind can require it to keep books.', slip: 'Forgot the reach of tax law.', why: 'When turnover or income crosses the limits in the income-tax law, books and an audit are needed.' },
  { right: 'It usually prepares Trading and Profit and Loss Accounts and a Balance Sheet.', wrong: 'It must prepare a Statement of Changes in Equity with its Balance Sheet.', slip: 'Added a statement that belongs to companies.', why: 'The trading and profit and loss accounts and the balance sheet are the final accounts of a sole trader.' },
  { right: 'It does not need a Profit and Loss Appropriation Account.', wrong: 'It needs a Profit and Loss Appropriation Account every year.', slip: 'Added a statement that belongs to a firm.', why: 'There is nobody to divide the profit with, so no appropriation account is needed.' },
];

export const soleTrader = points({
  name: 'sole-trader', concept: 'c6', difficulty: 'medium', hint: 'There is one owner and no Act of its own.',
  about: 'a sole proprietorship', bank: solePoints, find: 'right',
});

const deedScenes: Scene[] = [
  {
    text: '{A} put ₹ 6,00,000 and {B} put ₹ 3,00,000 into {F}. Their partnership deed does not say how profit is to be shared. How is it shared?',
    correct: 'Equally',
    wrong: [no('In the ratio 2:1', 'Shared profit in the ratio of capital.', 'When the deed is silent, the Indian Partnership Act, 1932 gives equal shares, whatever the capital.', true), no('As {A} decides, having the larger capital', 'Gave the larger investor the power to decide.', 'A larger capital gives no such right.'), no('In the ratio of the hours each partner works', 'Shared profit by effort.', 'The Act does not measure the work of partners.')],
    because: 'With no agreement on shares, the Indian Partnership Act, 1932 divides profits and losses equally.',
  },
  {
    text: '{A} lends ₹ 2,00,000 to {F}, a partnership firm in which {A} is a partner. The deed does not mention interest on such loans. What interest is allowed?',
    correct: `${LOAN} a year on the loan`,
    wrong: [no('No interest, because the deed does not mention it', 'Used the rule for capital on a loan.', `Interest on capital needs an agreement, but the Act itself allows ${LOAN} a year on a partner’s loan.`, true), no('Interest at the rate the banks charge', 'Used a market rate.', 'The Act fixes the rate for this case; it does not follow the banks.'), no('A share of profit instead of interest', 'Mixed up a loan with capital.', 'A loan earns interest and carries no share of profit.')],
    because: `The Indian Partnership Act, 1932 allows ${LOAN} a year on a partner’s advance beyond capital when nothing else is agreed.`,
  },
  {
    text: '{A} works full time in {F}, a partnership firm, and {B} does not. The deed is silent on pay for partners. Can {A} claim a salary?',
    correct: 'No, a salary needs an agreement',
    wrong: [no('Yes, because {A} works full time', 'Paid a partner for effort without an agreement.', 'Under the Act a partner is not paid for taking part in the business unless this is agreed.', true), no('Yes, but only half of a manager’s pay', 'Invented a compromise.', 'The Act gives no pay at all where nothing is agreed.'), no('Yes, but only in a year of loss', 'Tied the salary to a loss.', 'The result of the year makes no difference; an agreement is needed.')],
    because: 'With no agreement, no partner is entitled to pay for working in the business.',
  },
  {
    text: 'The deed of {F}, a partnership firm, says nothing about interest on capital. {A} has the larger capital and asks for interest at 8%. What is the position?',
    correct: 'No interest on capital is allowed',
    wrong: [no(`${LOAN} a year is allowed on capital`, 'Used the rule for a partner’s loan.', `The ${LOAN} is for a loan by a partner; capital earns interest only if this is agreed.`, true), no('8% a year is allowed on capital', 'Let one partner fix the rate.', 'A request by one partner is not an agreement.'), no('Interest is allowed on the extra capital only', 'Paid for the difference in capital.', 'The Act makes no such exception.')],
    because: 'Interest on capital is allowed only when the partners have agreed to it.',
  },
  {
    text: `The deed of {F} fixes interest on a partner’s loan at 9% a year. {B} says the Act allows only ${LOAN}. Which rate applies?`,
    correct: '9%, because the deed decides',
    wrong: [no(`${LOAN}, because the Act overrides the deed`, 'Put the default rule above the agreement.', 'The rate in the Act is for cases where the partners have agreed nothing.', true), no('The average of the two rates', 'Split the difference.', 'The Act and the deed are not averaged; the agreement is followed.'), no('No interest, because the two disagree', 'Cancelled both rules.', 'There is a valid agreement, so it is followed.')],
    because: 'The rules in the Act fill gaps. Where the deed speaks, the deed is followed.',
  },
  {
    text: '{A} and {B} share the profits of {F} in the ratio 3:2 under their deed. The deed says nothing about losses. How is a loss shared?',
    correct: 'In the ratio 3:2, like a profit',
    wrong: [no('Equally, because losses are not mentioned', 'Applied the rule for a silent deed to losses alone.', 'Losses follow the agreed profit ratio unless the partners decide otherwise.', true), no('By {A} alone, who has the larger share', 'Put the whole loss on one partner.', 'Every partner bears a share of a loss.'), no('In the ratio of private wealth', 'Looked outside the firm.', 'Private wealth does not fix the shares.')],
    because: 'An agreed ratio for profit is taken to apply to losses as well.',
  },
  {
    text: 'In the accounts of {F}, a partnership firm, where should an agreed salary to {A}, a partner, appear?',
    correct: 'In the Profit and Loss Appropriation Account',
    wrong: [no('In the Profit and Loss Account, with staff salaries', 'Treated a partner as an employee.', 'A partner’s salary is a way of dividing profit, not a cost of earning it.', true), no('In the Trading Account, with wages', 'Treated a partner as a worker.', 'Wages of workers are a cost of the goods; a partner’s salary is not.'), no('In the Balance Sheet, as an asset', 'Treated a division of profit as an asset.', 'Nothing of value is bought by it.')],
    because: 'What partners receive as partners is an appropriation of profit, shown in the Profit and Loss Appropriation Account.',
  },
  {
    text: 'What does {F}, a partnership firm of {A} and {B}, keep in place of the single Capital Account of a sole trader?',
    correct: 'A Capital Account for each partner',
    wrong: [no('One Capital Account for the firm as a whole', 'Joined the claims of the partners.', 'Each partner’s claim differs, so each needs an account.', true), no('A Share Capital Account', 'Used the account of a company.', 'A firm issues no shares.'), no('A Drawings Account in place of any capital', 'Took withdrawals for capital.', 'Drawings reduce capital; they do not replace it.')],
    because: 'Each partner’s investment, share of profit and withdrawals are followed in that partner’s own account.',
  },
];

export const silentDeed = scenes({
  name: 'silent-deed', concept: 'c6', difficulty: 'medium', hint: 'First ask what the deed says; only then turn to the Act.', bank: deedScenes,
});

const changeScenes: Scene[] = [
  {
    text: '{A}, a sole trader, takes {B} as a partner in {F}. Which change follows in the accounts?',
    correct: 'A capital account for each, and an appropriation account',
    wrong: [no('One joint capital account, and salary to both as an expense', 'Merged the partners’ claims.', 'Each partner has a claim of a different size, and partners’ pay is an appropriation.', true), no('A Share Capital Account, and dividend to both', 'Turned a firm into a company.', 'A firm has no shares and pays no dividend.'), no('No change, because the shop and goods are the same', 'Looked at the trade and not at the owners.', 'The trade is the same, but the owners’ claims must now be kept apart.')],
    because: 'With more than one owner, each claim needs its own capital account and the profit must be divided.',
  },
  {
    text: '{A} and {B} convert their ordinary firm, {F}, into a private limited company. What takes the place of their capital accounts?',
    correct: 'Share capital, with reserves shown separately',
    wrong: [no('Partners’ contribution, in the form for an LLP', 'Took the company for an LLP.', 'Contribution is the word for an LLP; a company has share capital.', true), no('A single Capital Account in the company’s name', 'Used the account of a sole trader.', 'A company’s owners are its shareholders, whose stake is share capital and reserves.'), no('A Drawings Account for each shareholder', 'Let shareholders draw money.', 'Shareholders cannot draw from a company; they may receive a dividend.')],
    because: 'The owners of a company hold shares, so its balance sheet shows share capital and reserves.',
  },
  {
    text: '{A} and {B}, partners in an ordinary firm, form an LLP to carry on the same business. Which new yearly duty do they take on?',
    correct: 'A Statement of Account and Solvency for the LLP',
    wrong: [no('A Statement of Changes in Equity for the LLP', 'Used a statement of companies.', 'That statement belongs to certain companies.', true), no('A quarterly result sent to SEBI', 'Treated the LLP as a listed company.', 'SEBI’s rules are for listed entities.'), no('None: an LLP follows the Act of 1932', 'Applied the wrong Act.', 'The Partnership Act of 1932 does not apply to an LLP; the Act of 2008 does.')],
    because: 'The LLP Act, 2008 requires a Statement of Account and Solvency each year.',
  },
  {
    text: '{F} is a company owned almost wholly by {A}. {A} takes ₹ 50,000 from its bank account for a family holiday. How does this differ from the same act by a sole trader?',
    correct: '{A} owes the money to the company',
    wrong: [no('It is drawings in both cases', 'Ignored the separate legal person.', 'A company is a person apart from its shareholders, so its money is not {A}’s to draw.', true), no('It is a business expense in both cases', 'Charged a private cost to the business.', 'A family holiday is private in both forms.'), no('It is a dividend, with no decision needed', 'Took any payment to an owner for dividend.', 'A dividend must be declared as company law requires.')],
    because: 'A company’s money belongs to the company, so an amount taken privately is due back from {A}.',
  },
  {
    text: 'Creditors of {F} cannot be paid from its assets. In which form of organisation can they still claim the private property of every owner?',
    correct: 'An ordinary partnership firm',
    wrong: [no('A limited liability partnership', 'Overlooked the word limited.', 'Partners of an LLP are liable only up to what they agreed to contribute.', true), no('A private limited company', 'Thought a private company has unlimited liability.', 'Private or public, the liability of its members is limited.'), no('A public limited company', 'Overlooked limited liability.', 'Shareholders lose at most what is due on their shares.')],
    because: 'Partners of an ordinary firm are liable without limit, together and singly.',
  },
  {
    text: '{A} looks at three statements of {F}: a Balance Sheet, a Statement of Profit and Loss and a Cash Flow Statement in Schedule III language. What can {A} conclude?',
    correct: '{F} is a company',
    wrong: [no('{F} is a limited liability partnership', 'Mixed up the two bodies with limited liability.', 'An LLP follows its own Act, not Schedule III.', true), no('{F} is a partnership firm', 'Missed the marks of company accounts.', 'A firm would show an appropriation of profit and partners’ capital.'), no('{F} is a sole proprietorship', 'Missed the marks of company accounts.', 'No Act sets the form of accounts of a sole trader.')],
    because: 'Schedule III to the Companies Act applies to companies alone.',
  },
  {
    text: 'Net profit is ₹ 4,00,000 in each of three businesses. Which entry shows that the business is a partnership firm?',
    correct: 'Profit moved to an appropriation account',
    wrong: [no('Profit moved straight to one Capital Account', 'Picked the entry of a sole trader.', 'One capital account means one owner.', true), no('Profit kept in reserves, with part paid as dividend', 'Picked the entry of a company.', 'Dividend is paid by a company.'), no('Profit moved to a Drawings Account', 'Mixed up profit and drawings.', 'Drawings are taken by an owner; profit is never put there.')],
    because: 'Dividing profit among partners is the work of the Profit and Loss Appropriation Account.',
  },
  {
    text: '{A} runs {F} alone and wants limited liability without a partner. Which form would give this, and what would it mean for the accounts?',
    correct: 'A one person company, with accounts under the Companies Act',
    wrong: [no('An LLP of {A} alone, with accounts under the LLP Act', 'Forgot that an LLP needs two partners.', 'A partnership of any kind needs at least two people.', true), no('A sole proprietorship, with accounts audited every year', 'Thought an audit limits liability.', 'A sole trader is liable without limit, whether the accounts are audited or not.'), no('A partnership firm with a relative, with accounts under a deed', 'Chose a form with unlimited liability.', 'Partners of an ordinary firm are liable without limit, and {A} wants no partner.')],
    because: 'The Companies Act, 2013 lets one person form a company, which is a separate legal person with limited liability.',
  },
];

export const changeOfForm = scenes({
  name: 'change-of-form', concept: 'c6', difficulty: 'complex', hint: 'Ask what happens to the owners’ claim when the form changes.', bank: changeScenes,
});

// ---------------------------------------------------------------- c7: LLP and company

const claimItems: Item<Form>[] = [
  { text: 'One Capital Account, less drawings', cat: 'sole', near: 'firm', because: 'One owner has one capital account.' },
  { text: 'Whole profit added to one owner’s capital', cat: 'sole', near: 'co', because: 'A sole trader’s profit goes whole to the owner’s capital, so nothing is appropriated or declared.' },
  { text: 'Unlimited liability of a single owner', cat: 'sole', near: 'firm', because: 'A sole trader bears every debt alone.' },
  { text: 'Partners’ capitals and unlimited liability', cat: 'firm', near: 'llp', because: 'In an ordinary firm the partners are liable without limit.' },
  { text: 'Appropriation of profit by a deed under the Act of 1932', cat: 'firm', near: 'llp', because: 'The Act of 1932 governs ordinary firms, whose deed fixes the division of profit.' },
  { text: 'Partners’ contribution in a separate legal person', cat: 'llp', near: 'firm', because: 'An LLP is a legal person, and what its partners put in is called contribution.' },
  { text: 'Yearly Statement of Account and Solvency', cat: 'llp', near: 'co', because: 'The LLP Act, 2008 asks for this statement.' },
  { text: 'Share capital, reserves and dividend', cat: 'co', near: 'llp', because: 'Shares and dividends are found in companies.' },
  { text: 'Balance sheet in the form of Schedule III', cat: 'co', near: 'llp', because: 'Schedule III belongs to the Companies Act, 2013.' },
  { text: 'Financial statements defined by the Companies Act, 2013', cat: 'co', near: 'firm', because: 'The Companies Act, 2013 says which statements make up the accounts of a company.' },
];

export const formMatch = matched({
  name: 'form-match', concept: 'c7', difficulty: 'complex', hint: 'Look for the owners’ claim and the Act behind each feature.',
  ask: 'Which feature is matched with the right form of organisation?', cats: FORMS, items: claimItems,
});

const partItems: Item<Form>[] = [
  { text: 'The yearly accounts are a Trading Account, a Profit and Loss Account and a Balance Sheet with one person’s capital.', cat: 'sole', near: 'firm', because: 'These are the final accounts of a trader with a single owner.' },
  { text: 'No yearly statement divides the profit, because all of it is added to the capital of {A}.', cat: 'sole', near: 'co', because: 'With one owner there is nothing to divide.' },
  { text: 'The yearly accounts include a Profit and Loss Appropriation Account, and the partners’ liability is unlimited.', cat: 'firm', near: 'llp', because: 'An appropriation account with unlimited liability means an ordinary firm.' },
  { text: 'The yearly accounts end with a Balance Sheet showing the capital of {A} and of {B}, whose deed comes under the Act of 1932.', cat: 'firm', near: 'llp', because: 'The Act of 1932 governs ordinary partnership firms.' },
  { text: 'The yearly accounts include a Balance Sheet showing the contribution of partners whose liability is limited.', cat: 'llp', near: 'firm', because: 'Partners with limited liability are found only in an LLP.' },
  { text: 'The yearly accounts come with a Statement of Account and Solvency to be filed with the Registrar.', cat: 'llp', near: 'co', because: 'This filing is a duty of LLPs under the Act of 2008.' },
  { text: 'The yearly accounts include a Statement of Profit and Loss in the form given by Schedule III.', cat: 'co', near: 'llp', because: 'Schedule III to the Companies Act, 2013 gives the forms for companies.' },
  { text: 'The yearly accounts include a Statement of Changes in Equity showing reserves and share capital.', cat: 'co', near: 'firm', because: 'Equity made of share capital and reserves is found in a company.' },
  { text: 'The yearly accounts have a note on the number of shares held by the largest owners.', cat: 'co', near: 'llp', because: 'Only a company has shares.' },
];

export const statementsByForm = classify({
  name: 'statements-by-form', concept: 'c7', difficulty: 'easy', hint: 'Which form uses words such as shares, contribution or appropriation?',
  ask: 'Which form of organisation has such accounts?', cats: FORMS, items: partItems,
});

const bodyPoints: Point[] = [
  { right: 'Both an LLP and a company are legal persons apart from their owners.', wrong: 'A company is a legal person apart from its owners, but an LLP is not.', slip: 'Treated an LLP as an ordinary firm.', why: 'The LLP Act, 2008 makes an LLP a body corporate, just as a company is one.' },
  { right: 'An LLP is governed by the LLP Act, 2008, not by the Act of 1932.', wrong: 'An LLP is governed by the Partnership Act of 1932, like any firm.', slip: 'Applied the Act for ordinary firms.', why: 'The Partnership Act of 1932 does not apply to LLPs.' },
  { right: 'A company shows its owners’ stake as share capital and reserves.', wrong: 'A company shows its owners’ stake as capital less drawings.', slip: 'Used a sole trader’s layout.', why: 'Shareholders do not draw money; their stake is share capital with the reserves built up.' },
  { right: 'A company’s balance sheet follows Schedule III.', wrong: 'An LLP’s balance sheet follows Schedule III.', slip: 'Applied company law to an LLP.', why: 'Schedule III is part of the Companies Act, 2013; an LLP uses the form under its own Act.' },
  { right: 'Dividend is a payment out of a company’s profit to shareholders.', wrong: 'Dividend is an expense in finding a company’s profit.', slip: 'Took a share of profit for a cost.', why: 'Dividend is an appropriation of profit after it has been earned.' },
  { right: 'Of the common forms, a company has the most rules on its accounts.', wrong: 'Of the common forms, a sole trader has the most rules on accounts.', slip: 'Reversed the weight of the rules.', why: 'The Companies Act governs books, statements and audit of companies in detail.' },
  { right: 'Partners of an LLP put in what the LLP Act calls contribution.', wrong: 'Partners of an LLP put in what the LLP Act calls share capital.', slip: 'Used the word for a company.', why: 'An LLP issues no shares; its partners make a contribution.' },
  { right: 'Every company must have its yearly accounts audited.', wrong: 'Only a listed company must have its yearly accounts audited.', slip: 'Limited audit to listed companies.', why: 'The Companies Act, 2013 requires an audit for every company, private or public.' },
];

export const llpAndCompany = points({
  name: 'llp-and-company', concept: 'c7', difficulty: 'medium', hint: 'Look for the statement that is false.',
  about: 'LLPs and companies', bank: bodyPoints, find: 'wrong',
});

export const llpCompanyPairs = pairs({
  name: 'llp-company-pairs', concept: 'c7', difficulty: 'complex', hint: 'Test each statement by itself before you look at the options.',
  about: 'LLPs and companies', bank: bodyPoints,
});

export const formTemplates: Template[] = [nameTheForm, soleTrader, silentDeed, changeOfForm, statementsByForm, formMatch, llpAndCompany, llpCompanyPairs] as Template[];

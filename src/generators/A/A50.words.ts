/** A50 word templates: what an LLP is, the places of its items in the two statements, audit, statements, and a partner who leaves. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A46.shared';

const NATURE: Fact[] = [
  fact('An LLP is a body corporate, separate from its partners.', 'An LLP is only a name for its partners taken together.', 'It can own property and owe debts in its own name.'),
  fact('An LLP needs at least two partners.', 'An LLP needs at least seven partners.', 'There is no highest number.'),
  fact('At least two designated partners of an LLP are individuals, and one of them is resident in India.', 'All designated partners of an LLP are individuals, and each of them is resident in India.', 'They answer for the duties that the Act lays on the LLP.'),
  fact('A partner of an LLP is not personally liable for the wrongful act of another partner.', 'A partner of an LLP is personally liable for the wrongful act of another partner.', 'Each partner answers only for wrongful acts done personally.'),
  fact('The Indian Partnership Act, 1932 does not apply to an LLP.', 'The Indian Partnership Act, 1932 applies to an LLP wherever its agreement is silent.', 'Gaps of the agreement are filled by the First Schedule to the LLP Act of 2008.'),
  fact('A change of partners does not end an LLP.', 'A change of partners ends an LLP, unless the agreement says otherwise.', 'It has perpetual succession.'),
  fact('If partners act with intent to defraud creditors, the liability of the LLP and of these partners is unlimited.', 'If partners act with intent to defraud creditors, their liability stays limited to the contribution.', 'The limit protects honest partners only.'),
];
const BOOKS: Fact[] = [
  fact('An LLP may keep its books on cash basis or on accrual basis.', 'An LLP has to keep its books on accrual basis.', 'The Act leaves the choice to the LLP, but asks for double entry.'),
  fact('An LLP keeps its books by the double entry system.', 'An LLP may keep its books by single entry if it is small.', 'Section 34 asks for double entry from every LLP.'),
  fact('An LLP has to keep its old books for eight years after they were made.', 'An LLP has to keep its old books for three years after they were made.', 'The rules on LLPs of 2009 fix this period.'),
  fact('The books of an LLP are kept at its registered office.', 'The books of an LLP are kept at the home of a designated partner.', 'There they can be inspected.'),
  fact('The Statement of Account and Solvency is signed by the designated partners.', 'The Statement of Account and Solvency is signed by the Registrar.', 'They declare that the LLP can pay its debts as they fall due.'),
  fact('The Statement of Account and Solvency is filed in Form 8.', 'The Statement of Account and Solvency is filed in Form 11.', 'Form 11 is used for the annual return.'),
  fact('Money contributed by the partners is shown within the partners’ funds.', 'Money contributed by the partners is shown as income of the year.', 'It is no result of the business.'),
  fact('A contribution may consist of money, property or services.', 'A contribution may consist of money only.', 'A contribution in kind is valued, and the value is shown in the accounts.'),
];

const trueOnes = factTemplate({ id: 'A50.true-about-an-llp', conceptId: 'c1', difficulty: 'easy', about: 'a limited liability partnership (LLP)', facts: [...NATURE, ...BOOKS.slice(7)], hints: ['The LLP stands between a firm and a company.'] });
const tfAll = tfTemplate({ id: 'A50.tf-books-and-statements', conceptId: 'c3', difficulty: 'easy', facts: [...BOOKS, ...NATURE.slice(1, 6)], hints: ['The LLP has its own Act with its own rules on accounts.'] });
const three = statementsTemplate({ id: 'A50.three-statements-on-books-and-partners', conceptId: 'c3', difficulty: 'complex', about: 'the books and the partners of an LLP', facts: [...BOOKS, ...NATURE.slice(2)], hints: ['Test each statement by itself.'] });

const forms = classifyTemplate<'llp' | 'firm' | 'both' | 'none'>({
  id: 'A50.firm-or-llp',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    llp: { label: 'Only for an LLP', means: 'An LLP is a legal person under the Act of 2008, with duties towards the Registrar.' },
    firm: { label: 'Only for a firm under the Act of 1932', means: 'In a firm the partners themselves carry the business and its debts.' },
    both: { label: 'For both of them', means: 'In some points the two Acts give the same rule.' },
    none: { label: 'For neither of them', means: 'What belongs to a company with shares is not found in a firm or an LLP.' },
  },
  ask: 'Compare a limited liability partnership (LLP) with an ordinary firm. For which of them does this hold?',
  hints: ['Who is the owner of the assets and the debtor of the debts?'],
  items: [
    item('The law makes the business a legal person, apart from its partners.', 'llp', 'both', 'It is incorporated by registration.'),
    item('A Statement of Account and Solvency has to be filed each year.', 'llp', 'both', 'An ordinary firm files no accounts with the Registrar.'),
    item('There must be two designated partners.', 'llp', 'firm', 'They answer for the duties under the Act.'),
    item('An annual return is filed in Form 11.', 'llp', 'none', 'It is due within sixty days from the end of the financial year.'),
    item('Every partner answers with private property for all debts of the business.', 'firm', 'both', 'Section 25 of the Act of 1932 makes the partners liable jointly and also severally.'),
    item('By law a partner’s loan bears 6% interest, although nothing is agreed.', 'firm', 'both', 'This rule stands in the Act of 1932 only.'),
    item('The business can start without being registered anywhere.', 'firm', 'both', 'A firm arises by agreement, and an LLP by incorporation.'),
    item('Without an agreement the partners share profits equally.', 'both', 'firm', 'Both Acts give this rule.'),
    item('Without an agreement no partner is paid for work in the business.', 'both', 'firm', 'Both Acts give this rule.'),
    item('Partners can fix their rights and duties by an agreement among themselves.', 'both', 'llp', 'The Acts fill only the gaps.'),
    item('The capital is divided into equity shares with a face value.', 'none', 'llp', 'Partners make contributions or have capitals, but no shares are issued.'),
    item('Dividends are declared at a yearly meeting of shareholders.', 'none', 'llp', 'Profits are divided among partners.'),
  ],
});

const places = classifyTemplate<'funds' | 'debt' | 'asset' | 'result'>({
  id: 'A50.place-in-the-statements',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    funds: { label: 'Partners’ funds', means: 'The partners’ funds hold contributions, current accounts, reserves and undivided profit.' },
    debt: { label: 'Liabilities and provisions', means: 'Liabilities and provisions are owed to others than the partners as owners.' },
    asset: { label: 'Assets', means: 'Assets are what the LLP owns or has to receive.' },
    result: { label: 'Income or expenditure of the year', means: 'Income and expenditure make the profit of the year.' },
  },
  ask: 'An LLP prepares its yearly statements. Where is this shown?',
  hints: ['Is it owned, owed to outsiders, owed to the partners as owners, or a part of the result?'],
  items: [
    item('Cash contributed by a new partner.', 'funds', 'result', 'It is money of the partners in the business.'),
    item('Surplus kept from the profits of earlier years.', 'funds', 'result', 'It is undivided profit.'),
    item('Credit balance of a partner’s current account.', 'funds', 'debt', 'It holds profit credited and not yet drawn.'),
    item('Amount due to suppliers of goods.', 'debt', 'result', 'These are trade payables.'),
    item('Provision for the tax on the profit of the year, as it stands at the end.', 'debt', 'funds', 'The tax still has to be paid.'),
    item('Overdraft from a bank, secured by stock.', 'debt', 'asset', 'It is a short-term borrowing.'),
    item('Computer software, less amortisation.', 'asset', 'result', 'It is an intangible asset with a remaining value.'),
    item('Goods unsold at the end of the year.', 'asset', 'funds', 'They are inventories at cost or a lower realisable value.'),
    item('Rent paid for the first month of the next year.', 'asset', 'result', 'It is a payment in advance.'),
    item('Fees earned for services to customers, less indirect tax.', 'result', 'asset', 'They are a part of the net turnover.'),
    item('Depreciation of machinery for the year.', 'result', 'asset', 'It is an expense, although no cash is paid.'),
    item('Interest paid on a bank loan.', 'result', 'debt', 'It is a cost of the year.'),
  ],
});

const audit = sceneTemplate({
  id: 'A50.audit-of-an-llp',
  conceptId: 'c4',
  difficulty: 'medium',
  conventions: ['Law as in force in December 2026.'],
  hints: ['The rules on LLPs of 2009 name a turnover and a contribution.'],
  scenes: [
    {
      stem: 'An LLP has a turnover of ₹ 28 lakh and contributions of ₹ 15 lakh. The agreement is silent on audit, and the partners want none. Must the accounts be audited under the LLP Rules?',
      correct: 'No, as both amounts are within the limits',
      wrong: [err('Yes, as every LLP has to be audited each year', 'Used the rule for companies.', 'The rules on LLPs exempt small amounts.', true), err('Yes, as the turnover is higher than ₹ 25 lakh', 'Compared the turnover with the limit for contributions.', 'For the turnover the limit is ₹ 40 lakh.'), err('No, as LLPs are never audited by law', 'Took the exemption for the rule.', 'Above the limits an audit is needed.')],
      why: 'The limits are a turnover of ₹ 40 lakh and a contribution of ₹ 25 lakh.',
    },
    {
      stem: 'An LLP has a turnover of ₹ 90 lakh and contributions of ₹ 60 lakh. All partners agree that no audit is needed. Is that enough?',
      correct: 'No, above both limits an audit is compulsory',
      wrong: [err('Yes, as an audit is a matter of the agreement', 'Put the agreement above the rules.', 'The partners may add an audit, but they cannot drop a compulsory one.', true), err('Yes, as the turnover is below ₹ 1 crore', 'Used a limit of another law.', 'The LLP Rules speak of ₹ 40 lakh.'), err('No, unless the Registrar of Firms agrees', 'Named an authority for ordinary firms.', 'No such consent is provided for.')],
      why: 'The turnover is higher than ₹ 40 lakh, and the contribution is higher than ₹ 25 lakh.',
    },
    {
      stem: 'An LLP needs an auditor for its accounts. Who can be appointed under the LLP Rules?',
      correct: 'A chartered accountant in practice',
      wrong: [err('Any partner who does not keep the books', 'Chose a person who is not independent.', 'The auditor comes from outside.', true), err('Any officer named by the Registrar', 'Gave the appointment to the authority.', 'The LLP appoints its auditor.'), err('Any graduate with three years of experience', 'Invented a qualification.', 'The rules ask for a professional in practice.')],
      why: 'Rule 24 allows only a chartered accountant in practice as auditor of an LLP.',
    },
    {
      stem: 'An LLP is in its third year and has to be audited. When is the auditor appointed by the designated partners?',
      correct: 'At least thirty days before the year ends',
      wrong: [err('Within thirty days after the year ends', 'Turned the time limit round.', 'The appointment comes before the end of the year.', true), err('On the day on which Form 8 is filed', 'Mixed up audit and filing.', 'The accounts have to be audited before they are filed.'), err('Once for a term of five years', 'Used the rule for companies.', 'In an LLP the auditor is appointed for each financial year.')],
      why: 'For each financial year the auditor is appointed at least thirty days before its end. In the first year any time before its end will do.',
    },
    {
      stem: 'An LLP within the audit limits has not appointed an auditor. The partners would still like to have the accounts audited. Is that possible?',
      correct: 'Yes, but then the audit follows the LLP Rules',
      wrong: [err('Yes, and any partner may then sign as auditor', 'Dropped the rules for a voluntary audit.', 'They apply to it as well.', true), err('No, a voluntary audit is forbidden to an LLP', 'Took an exemption for a ban.', 'Freedom from a duty is not a ban.'), err('No, it needs an order of the central government', 'Invented a consent.', 'The partners can decide it.')],
      why: 'If the partners decide on an audit, it has to be made in accordance with the rules.',
    },
    {
      stem: 'An LLP within both audit limits files its Statement of Account and Solvency without an audit. What do the partners add?',
      correct: 'A statement that they know their duties for the accounts',
      wrong: [err('Nothing, as unaudited statements need no remark', 'Left out a duty.', 'The rules ask for an acknowledgement.', true), err('A guarantee that they pay all debts of the LLP themselves', 'Gave up the limited liability.', 'No such promise is asked for.'), err('A report of the cost auditor on the cost records', 'Named a report of another law.', 'It has nothing to do with this exemption.')],
      why: 'The partners acknowledge their responsibility for the books and for the preparation of the statement.',
    },
    {
      stem: 'An LLP files its Statement of Account and Solvency 200 days late. Who is liable to a penalty under section 34?',
      correct: 'The LLP and every designated partner',
      wrong: [err('The LLP only', 'Left out the persons in charge.', 'The section names the designated partners as well.', true), err('Every partner of the LLP', 'Included partners without this duty.', 'The section names designated partners.'), err('The auditor and the LLP', 'Made the auditor answer for the filing.', 'Filing is a duty of the LLP.')],
      why: 'Since 1 April 2022 the penalty is ₹ 100 a day, with a maximum for the LLP and for each designated partner.',
    },
    {
      stem: 'An LLP files its annual return in Form 11 and Form 8 on time, but has kept no proper books. What can follow under section 34?',
      correct: 'A fine for the LLP and for the designated partners',
      wrong: [err('Nothing, as both forms were filed on time', 'Looked at the filing only.', 'Keeping books is a duty of its own.', true), err('The daily penalty of ₹ 100, as for late filing', 'Mixed up two failures.', 'That is for a statement that is not filed in time.'), err('The LLP turns into an ordinary firm', 'Invented a consequence.', 'The LLP stays a body corporate.')],
      why: 'For the LLP the fine is ₹ 25,000 to ₹ 5,00,000, and for a designated partner ₹ 10,000 to ₹ 1,00,000.',
    },
  ],
});

const leaving = sceneTemplate({
  id: 'A50.a-partner-leaves-an-llp',
  conceptId: 'c6',
  difficulty: 'medium',
  conventions: ['Unless something else is said, the LLP agreement has no rule on the point.'],
  hints: ['Section 24 of the LLP Act deals with partners who cease to be partners.'],
  scenes: [
    {
      stem: 'Asha wants to leave an LLP. The agreement has no rule on it. What does Asha have to do?',
      correct: 'Give the other partners thirty days’ notice in writing',
      wrong: [err('Obtain an order of a court to dissolve the LLP', 'Took the rules for ending a firm.', 'The LLP goes on.', true), err('Find a buyer who takes over the whole contribution', 'Used the way in which a shareholder leaves.', 'No buyer is needed.'), err('Wait until the financial year of the LLP has ended', 'Invented a waiting time.', 'The notice may be given at any time.')],
      why: 'Without an agreement a partner may leave after a notice of not less than thirty days to the others.',
    },
    {
      stem: 'Bala leaves an LLP. A supplier delivered goods on credit two months earlier and has not been paid. What is the effect on this debt?',
      correct: 'The LLP still owes it, as before',
      wrong: [err('Bala has to pay the share that falls to Bala', 'Used the rule for an ordinary firm.', 'The debt was never a debt of the partners.', true), err('It falls due at once for all partners', 'Treated the leaving as an end of the LLP.', 'The LLP goes on.'), err('It is deducted in full from the amount due to Bala', 'Charged one partner with it.', 'Only the share in profits and losses counts for the payment.')],
      why: 'An obligation of the LLP is its own obligation. A change of partners does not touch it.',
    },
    {
      stem: 'Charu has left an LLP. A customer was never told and still takes Charu for a partner. When does Charu stop being a partner towards this customer?',
      correct: 'When the customer or the Registrar has been given notice',
      wrong: [err('When the other partners have agreed to it', 'Looked at the inner side only.', 'An outsider cannot know of it.', true), err('When the amount due to Charu has been paid', 'Linked it with the payment.', 'The payment concerns the partners and the LLP.'), err('When two years have passed since the last sale', 'Invented a time limit.', 'Notice decides, and not time.')],
      why: 'Section 24 protects a person who deals with the LLP and has no notice of the change.',
    },
    {
      stem: 'A partner of an LLP dies. The agreement has no rule on it. Who receives the contribution and the share in accumulated profits?',
      correct: 'The person entitled to the partner’s share, such as an heir',
      wrong: [err('Nobody, as the share passes to the other partners', 'Let the others gain by the death.', 'The right to the payment goes to those who are entitled to the share.', true), err('Nobody, as the LLP is dissolved by the death', 'Used the rule for a firm.', 'The LLP goes on.'), err('The Registrar, who keeps it for the creditors', 'Gave the authority a part it does not have.', 'The Registrar only receives the notice of the change.')],
      why: 'A person entitled to the share because of death or insolvency takes the place of the former partner for the payment.',
    },
    {
      stem: 'Deepak leaves an LLP and claims the right to take part in its management until the last instalment is paid. Is that right?',
      correct: 'No, a former partner has no right to interfere',
      wrong: [err('Yes, until the whole amount due is paid', 'Kept the rights of a partner alive.', 'The claim for money is what remains.', true), err('Yes, if the contribution was the largest one', 'Made it depend on the amount.', 'It does not matter.'), err('No, and the claim for the money is lost as well', 'Took away the payment too.', 'The amount due stays payable.')],
      why: 'After leaving, the partner has a claim to money, but no part in the management.',
    },
    {
      stem: 'A partner joins an LLP, and another one leaves. What has the LLP to do towards the Registrar?',
      correct: 'File a notice of the change within thirty days',
      wrong: [err('Apply for a new certificate of incorporation', 'Treated the LLP as a new body.', 'It is the same LLP as before.', true), err('Nothing until the next annual return is due', 'Waited for the yearly return.', 'A change is reported by itself.'), err('Ask for consent before the change is made', 'Made the change depend on an authority.', 'The partners decide, and the Registrar is informed.')],
      why: 'Section 25 asks for a notice within thirty days when a person becomes or ceases to be a partner.',
    },
    {
      stem: 'The agreement of an LLP says that a partner who leaves receives the contribution only. Farida leaves and asks for a share of the accumulated profits under section 24. Who is right?',
      correct: 'The LLP, as the agreement goes first here',
      wrong: [err('Farida, as the Act cannot be changed by an agreement', 'Took a rule for gaps as a fixed rule.', 'Section 24 applies unless the agreement provides otherwise.', true), err('Farida, as profits always belong to all partners', 'Argued without the agreement.', 'The partners may agree on another payment.'), err('The LLP, as a former partner never receives profits', 'Gave a wrong reason.', 'Without the agreement the share would be due.')],
      why: 'The Act gives the two amounts only if the agreement does not provide otherwise.',
    },
    {
      stem: 'After a partner has left, only one partner remains in an LLP and carries on the business alone for ten months, knowing this. What can follow?',
      correct: 'Personal liability for debts made after the first six months',
      wrong: [err('Personal liability for all debts since the LLP was formed', 'Went back too far.', 'Only debts of a certain time count.', true), err('No liability, as an LLP can have one partner', 'Forgot the lowest number.', 'An LLP needs two partners.'), err('No liability, as long as the forms are filed in time', 'Linked it with the filing.', 'The number of partners matters here.')],
      why: 'The Act gives six months to find a second partner. After that the sole partner who knows of it answers for the new debts.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueOnes, forms, places, audit, leaving, three].map((t) => twoMarks(t)), twoMarks(tfAll)];

/** A29 word templates on frameworks, concepts and conventions: which source decides, what a principle does in a hard case, and policy against estimate. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c1: frameworks

const SOURCES: Fact[] = [
  fact('The legal framework decides the form in which a company presents its Balance Sheet.', 'The conceptual framework decides the form in which a company presents its Balance Sheet.', 'Schedule III to the Companies Act, 2013 gives companies their form.'),
  fact('An accounting standard may offer a choice between two methods.', 'An accounting standard leaves one method only in every case.', 'Cost formulas for stock are an example: AS 2 permits FIFO and weighted average.'),
  fact('An Act of Parliament comes before an accounting standard if the two conflict.', 'An accounting standard comes before an Act of Parliament if the two conflict.', 'A standard is made under the law and cannot override it.'),
  fact('The conceptual framework helps where no standard deals with a transaction.', 'The conceptual framework replaces the standard that deals with a transaction.', 'It gives aims and definitions from which a sensible policy can be worked out.'),
  fact('A regulator can ask the entities it supervises for more disclosures than the Act requires.', 'A regulator can release the entities it supervises from the Act.', 'Its directions work within the law and add to it.'),
  fact('Two companies can be under different sets of accounting standards.', 'All companies in India are under one and the same set of accounting standards.', 'Some companies follow Ind AS. The others follow the Accounting Standards of the Rules of 2021.'),
  fact('An accounting policy that breaks a standard is not cured by a note that describes it.', 'An accounting policy that breaks a standard is cured by a note that describes it.', 'Disclosure explains a treatment. It does not make a wrong treatment right.'),
  fact('A bank follows the general principles of accounting as well as the directions of the RBI.', 'A bank follows the directions of the RBI in place of the general principles of accounting.', 'The directions deal with matters special to banks, such as loans that are not repaid.'),
];
const sources = factTemplate({ id: 'A29.true-sources-of-rules', conceptId: 'c1', difficulty: 'easy', about: 'the sources of accounting rules', facts: SOURCES, hints: ['Who made the rule, and what may it change?'] });

const RULE_SCENES: Scene[] = [
  {
    stem: 'A company finds that no accounting standard deals with one of its transactions. How does it choose a policy?',
    correct: 'From the aims of the conceptual framework and similar cases',
    wrong: [
      err('From the policy that gives the highest profit', 'Let the result decide.', 'The policy should give a true and fair view, whatever the profit.', true),
      err('From the policy that a tax return would need', 'Took tax rules for accounting rules.', 'Tax has aims of its own.'),
      err('It waits until a standard has been issued', 'Took silence for permission to do nothing.', 'The transaction has happened and must be shown.'),
    ],
    why: 'The conceptual framework gives aims and definitions, and standards on similar matters show how they are used.',
  },
  {
    stem: 'A company thinks that one requirement of an accounting standard does not suit it, and uses its own method. The auditor asks for a note. What must the note contain?',
    correct: 'The deviation, its reasons and its effect in money',
    wrong: [
      err('Only the name of the method that was used', 'Thought a name is enough.', 'A reader must see how far the figures are affected.', true),
      err('A promise to follow the standard next year', 'Took a promise for a disclosure.', 'It tells nothing about the figures of this year.'),
      err('The consent of all the shareholders', 'Thought owners can excuse the company from a standard.', 'The duty comes from the law and not from the owners.'),
    ],
    why: 'Section 129 of the Companies Act asks for the deviation, the reasons and the financial effect. The auditor may still report on it.',
  },
  {
    stem: 'A finance manager says: “A standard and the Companies Act differ on this point, so we may pick either.” What is the right reply?',
    correct: 'The Act is followed, since it stands above the standard',
    wrong: [
      err('The standard is followed, since it is more detailed', 'Ranked rules by their detail.', 'Detail does not give a rule more power.', true),
      err('Either may be used, if a note names the choice', 'Agreed that there is a choice.', 'A conflict with the law is not a choice of policy.'),
      err('Neither is followed, since they cancel out', 'Let two rules remove each other.', 'The transaction needs a treatment, and the law gives one.'),
    ],
    why: 'Standards draw their force from the law. Where both speak, the law decides.',
  },
  {
    stem: 'The shares of a company are listed. Its accountant has followed the Companies Act and the standards. What else has to be checked?',
    correct: 'The reporting requirements of SEBI',
    wrong: [
      err('The directions of IRDAI on insurers', 'Chose the regulator of a different business.', 'IRDAI supervises insurance.', true),
      err('Nothing, as the Act is complete', 'Overlooked the regulatory framework.', 'Listed companies have duties to the capital market too.'),
      err('The deed that its founders signed', 'Thought of a partnership.', 'A company has a memorandum and articles, and these do not set reporting to investors.'),
    ],
    why: 'SEBI regulates the capital market, and listed companies report to investors as it requires.',
  },
  {
    stem: 'A partnership firm wants accounts that an outside investor can compare with those of others. The Partnership Act says little about it. What serves the purpose best?',
    correct: 'Following accounting standards and stating the policies',
    wrong: [
      err('Using Schedule III to the Companies Act as the only guide', 'Took a form for a set of principles.', 'The Schedule gives a layout for companies. It does not deal with most questions of measurement.', true),
      err('Using the policies that the partners have agreed, without naming them', 'Kept the reader in the dark.', 'An outsider cannot compare figures without the policies behind them.'),
      err('Using receipts and payments alone, as they are certain', 'Preferred certainty to a full picture.', 'Debts, stock and unpaid expenses would be missing.'),
    ],
    why: 'Common principles make accounts comparable, and the policies tell the reader which methods were chosen.',
  },
  {
    stem: 'A company grants loans and is supervised by the RBI. A direction requires a certain provision on overdue loans. The managers think a smaller one is enough. What is right?',
    correct: 'At least the provision of the direction is made',
    wrong: [
      err('The smaller provision is made and explained in a note', 'Took a duty for a choice.', 'A note does not free the company from the direction.', true),
      err('The average of the two amounts is provided', 'Looked for a middle way.', 'An average meets neither the direction nor the estimate.'),
      err('No provision is made until a loan is lost', 'Forgot prudence.', 'Expected losses are provided for, and the direction says so too.'),
    ],
    why: 'A regulator can set a minimum for those it supervises. The managers may provide more.',
  },
  {
    stem: 'A trader who owns a shop alone asks whether Schedule III to the Companies Act binds the shop. What is right?',
    correct: 'No, but the general principles still guide the accounts',
    wrong: [
      err('Yes, as the Schedule binds every business', 'Applied company law to everyone.', 'The Schedule is a part of an Act on companies.', true),
      err('No, so any method will do each year', 'Took freedom from a form for freedom from principles.', 'Without consistent principles the profit means little, even to the owner.'),
      err('Yes, as soon as the shop has employees', 'Made up a condition.', 'The legal form decides, and not the number of employees.'),
    ],
    why: 'No Act gives a sole trader a form of Balance Sheet. Concepts and conventions still make the figures useful.',
  },
  {
    stem: 'A company that follows Ind AS and a company that follows the Accounting Standards show different figures for similar goodwill. What is the likely reason?',
    correct: 'The two sets of standards treat goodwill differently',
    wrong: [
      err('One of the two companies must have made an error', 'Expected one treatment for all.', 'Both can be right under their own set.', true),
      err('Ind AS leaves each company free to choose', 'Took Ind AS for a guideline.', 'Ind AS binds the companies to which it applies.'),
      err('Goodwill is outside the scope of all standards', 'Overlooked the rules on goodwill.', 'Both sets deal with it.'),
    ],
    why: 'Goodwill from an amalgamation is amortised under AS 14. Under Ind AS it is tested for impairment and not amortised.',
  },
  {
    stem: 'The directors want to leave a large loss out of the accounts and to mention it in their speech to the shareholders. Which answer is right?',
    correct: 'The loss belongs in the accounts, whatever the speech says',
    wrong: [
      err('The speech is enough, as all shareholders can hear it', 'Took a speech for a disclosure.', 'The accounts must give a true and fair view by themselves.', true),
      err('The loss may be left out if the auditor is told', 'Thought the auditor can excuse it.', 'The auditor would have to report the omission.'),
      err('The loss may wait until a year with more profit', 'Moved a loss to suit the result.', 'Each year bears its own losses.'),
    ],
    why: 'The law asks for accounts that give a true and fair view. A statement elsewhere does not repair them.',
  },
];
const rules = sceneTemplate({ id: 'A29.which-rule-is-followed', conceptId: 'c1', difficulty: 'medium', scenes: RULE_SCENES, hints: ['The law stands first. Standards and regulators work under it, and the ideas help where rules are silent.'] });

const FRAME_FACTS: Fact[] = [
  fact('Accounting standards for companies draw their force from the Companies Act.', 'Accounting standards for companies draw their force from the conceptual framework.', 'They are notified in Rules under the Act.'),
  fact('A company discloses the financial effect if it deviates from an accounting standard.', 'A company needs to disclose only the name of the standard from which it deviates.', 'Section 129 asks for the deviation, the reasons and the effect.'),
  fact('Under AS 1, a company that does not assume going concern has to say so.', 'Under AS 1, a company that assumes going concern has to say so each year.', 'The reader takes the basic assumptions for granted. Only a departure is news.'),
  fact('Companies keep their books on the accrual basis and by double entry.', 'Companies may choose between the cash basis and the accrual basis for their books.', 'Section 128 of the Companies Act requires it.'),
  fact('Generally accepted principles change as business and opinion change.', 'Generally accepted principles are fixed laws that do not change.', 'They grow from practice, research and rules, and are revised from time to time.'),
  fact('An accounting standard aims at accounts that can be compared.', 'An accounting standard aims at the lowest profit that can be defended.', 'Fewer alternatives make the accounts of different entities comparable.'),
  fact('Cost Accounting Standards come from the Institute of Cost Accountants of India.', 'Cost Accounting Standards come from the Reserve Bank of India.', 'They deal with cost statements, and the regulator of banks has no part in them.'),
  fact('Substance over form is one of the considerations of AS 1 in choosing policies.', 'Substance over form is one of the three fundamental assumptions of AS 1.', 'The assumptions are going concern, consistency and accrual. Prudence, substance over form and materiality guide the choice of policies.'),
];
const frameStatements = statementsTemplate({ id: 'A29.statements-on-frameworks', conceptId: 'c1', difficulty: 'complex', about: 'the frameworks of accounting', facts: FRAME_FACTS, hints: ['Judge each statement alone. Ask who made the rule and what it requires.'] });

// ---------------------------------------------------------------- c2: concepts

const behindTheEntry = classifyTemplate({
  id: 'A29.principle-behind-an-entry',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: 'Which principle is the main reason?',
  hints: ['Ask what question the bookkeeper had to answer: whose, when, whether earned, or whether the business goes on.'],
  cats: {
    entity: { label: 'Entity concept', means: 'This concept separates the business from its owner.' },
    accrual: { label: 'Accrual concept', means: 'This concept puts incomes and expenses in the period to which they belong, whenever money moves.' },
    real: { label: 'Realisation concept', means: 'This concept asks whether an income has been earned yet.' },
    going: { label: 'Going concern concept', means: 'This concept assumes that the business will continue.' },
  },
  items: [
    item('School fees of the owner’s child, paid from the shop’s bank account, are debited to Drawings.', 'entity', 'accrual', 'The fees are a private matter of the owner.'),
    item('A shop pays interest to its own owner on capital and enters it like interest to a lender.', 'entity', 'accrual', 'The business can owe something to its owner, as it is treated as a separate unit.'),
    item('The owner’s flat above the shop does not appear in the Balance Sheet of the shop.', 'entity', 'going', 'It belongs to the owner in private, and the business does not use it.'),
    item('Electricity used in March is an expense of March, although the bill is paid in May.', 'accrual', 'real', 'The power was used in March. The date of payment does not matter.'),
    item('An insurance premium paid in January for twelve months is split between two years.', 'accrual', 'going', 'Each year bears the cover that it has used.'),
    item('Interest earned up to 31 March is entered, although the bank pays it in June.', 'accrual', 'real', 'The interest has grown with time and belongs to the old year.'),
    item('A signed order for goods that will be delivered next month is not entered as a sale.', 'real', 'accrual', 'Nothing has been delivered, so no income has been earned.'),
    item('An advance from a customer is shown as a liability until the goods are delivered.', 'real', 'entity', 'Money alone does not make an income. The firm still owes the goods.'),
    item('The rise in the price of unsold goods is not taken to profit.', 'real', 'going', 'The gain is earned when the goods are sold.'),
    item('A machine is written off over its useful life and not valued at the price for scrap.', 'going', 'accrual', 'The business expects to use the machine until the end of its life.'),
    item('Packing material printed with the firm’s name is kept at cost, although nobody else would buy it.', 'going', 'real', 'The business will go on and will use the material.'),
    item('A firm that will be closed in May shows its assets at the amounts that a quick sale would bring.', 'going', 'accrual', 'The usual assumption has failed here, so the values based on it are given up.'),
  ],
});

const WITHOUT: [string, string][] = [
  ['Entity concept', 'The rent of the owner’s home lowers the profit of the shop'],
  ['Periodicity', 'The profit is known only when the business has ended'],
  ['Money measurement', 'Tonnes, hours and vehicles stand in one list and cannot be added up'],
  ['Realisation concept', 'Orders received raise the profit before any goods leave'],
  ['Matching concept', 'The cost of goods sold in March is charged when the bill is paid in May'],
  ['Consistency', 'The result jumps because the method of depreciation is new each year'],
  ['Cost concept', 'The value of a machine rises with each new price list of its maker'],
  ['Full disclosure', 'A large claim against the firm is known to the directors only'],
  ['Going concern', 'Every machine is shown at its scrap value in every Balance Sheet'],
];
const without = matchTemplate({ id: 'A29.match-principle-and-damage', conceptId: 'c2', difficulty: 'medium', intro: 'Match each principle with what could happen if nobody followed it.', heads: ['Principle', 'What could happen'], hints: ['Ask what the principle protects.'], pairs: WITHOUT });

const HARD: Scene[] = [
  {
    stem: 'In March a firm sells goods and gives a guarantee for one year. It expects repairs of about 2% of the sales. When is this cost charged?',
    correct: 'In March, by an estimate',
    wrong: [
      err('In the months in which the repairs are done', 'Followed the payments.', 'The duty to repair arose with the sale.', true),
      err('Evenly over the twelve months of the guarantee', 'Spread it like a prepaid cost.', 'No benefit comes in over these months. The income was earned in March.'),
      err('It is not charged, but mentioned in a note', 'Took an expected cost for a remote one.', 'Repairs are expected and can be estimated.'),
    ],
    why: 'Matching puts a cost beside the income that caused it, and prudence does not wait for the repairs.',
  },
  {
    stem: 'The founder of a company is its most valuable person and falls ill. The profits will suffer. Why is no loss entered?',
    correct: 'A person’s skill cannot be measured in money',
    wrong: [
      err('The founder is a separate person from the company', 'Chose the entity concept.', 'The machines of others matter to a company as well. The question here is one of measurement.', true),
      err('The illness will be over before the books are closed', 'Relied on a guess.', 'Nobody knows this, and it would not matter.'),
      err('Losses are not entered before they are paid', 'Took the books for a cash record.', 'Losses are entered when they arise and can be measured.'),
    ],
    why: 'Only what can be measured in money enters the books. A note to the owners may still be useful.',
  },
  {
    stem: 'A publisher receives ₹ 12,00,000 in January for a magazine that will be sent every month from January to December. How much is income of the year that ends on 31 March?',
    correct: '₹ 3,00,000',
    wrong: [
      err('₹ 12,00,000', 'Took the money for the income.', 'Nine issues are still to be sent.', true),
      err('Nothing, before all issues are sent', 'Waited for the end of the contract.', 'Each issue earns its own share.'),
      err('₹ 9,00,000', 'Took the part that is still owed.', 'This is the liability on 31 March.'),
    ],
    why: 'Three of twelve issues were sent by 31 March, and each earns ₹ 1,00,000.',
  },
  {
    stem: 'A factory owner puts a private car into the business as capital. It cost ₹ 9,00,000 four years ago and is now worth ₹ 5,00,000. At what amount does the business enter it?',
    correct: '₹ 5,00,000, its value now',
    wrong: [
      err('₹ 9,00,000, the cost to the owner', 'Took the cost of another entity.', 'The business is separate from the owner and received a car worth ₹ 5,00,000.', true),
      err('Nothing, as no money was paid', 'Asked for a payment.', 'The business gets an asset and owes capital for it.'),
      err('₹ 4,00,000, the value that has been lost', 'Entered the fall in value.', 'The loss was a private one, before the business had the car.'),
    ],
    why: 'For the business, the cost of the car is the capital that it credits to the owner.',
  },
  {
    stem: 'A company buys a site for ₹ 80,00,000. A year later similar sites sell for ₹ 1,10,00,000. The company uses the cost model. What does the Balance Sheet show?',
    correct: '₹ 80,00,000, with no gain in profit',
    wrong: [
      err('₹ 1,10,00,000, with a gain in profit', 'Took a price rise for an income.', 'Nothing has been sold, so no gain is realised.', true),
      err('₹ 95,00,000, the middle of both values', 'Looked for a middle way.', 'An average is neither cost nor value.'),
      err('₹ 80,00,000, less depreciation for a year', 'Wrote off land.', 'Freehold land normally has an unlimited useful life.'),
    ],
    why: 'Under the cost model, assets stay at cost. AS 10 also permits a revaluation model, but this company has not chosen it.',
  },
  {
    stem: 'A firm transfers goods to its own branch at cost plus 25%. All of them are still at the branch on 31 March. What about the 25%?',
    correct: 'It is taken out, as no outsider has bought',
    wrong: [
      err('It is profit, as the branch keeps its own books', 'Treated the branch as a customer.', 'A branch is a part of the same entity.', true),
      err('It is profit, as the goods have left the head office', 'Took a movement for a sale.', 'The firm cannot earn from itself.'),
      err('It is a loss, until the branch has sold the goods', 'Turned the added amount round.', 'The goods are still worth their cost.'),
    ],
    why: 'By the entity and realisation concepts, a gain needs a sale to someone outside.',
  },
  {
    stem: 'A company sells its building to a finance company for ₹ 50,00,000 and must buy it back after a year for ₹ 55,00,000. It goes on using the building. What has happened in substance?',
    correct: 'A loan of ₹ 50,00,000 secured on the building',
    wrong: [
      err('A sale at a price of ₹ 50,00,000', 'Looked at the paper only.', 'The company keeps the use and has to take the building back.', true),
      err('A purchase at a price of ₹ 55,00,000', 'Looked at the second half only.', 'The company had the building all the time.'),
      err('A lease with a rent of ₹ 5,00,000', 'Took the extra payment for rent.', 'The sum has to be paid back in full, as with a loan.'),
    ],
    why: 'Substance over form: the ₹ 5,00,000 is the price for having the money for a year.',
  },
  {
    stem: 'A shop has run for two months, and the owner asks for its “true profit so far”. Why can the answer be an estimate only?',
    correct: 'A period cuts through unfinished business',
    wrong: [
      err('Two months are too short for double entry', 'Doubted the method of entry.', 'Double entry works from the first day.', true),
      err('Profit exists only when the money is banked', 'Went back to the cash basis.', 'Profit is earned with the sales.'),
      err('The owner and the shop are one person in law', 'Chose a question of law.', 'For accounts the shop is a separate unit anyway.'),
    ],
    why: 'Useful lives, doubtful debts and unsold goods have to be judged before their end is known. This is the price of periodic accounts.',
  },
  {
    stem: 'A firm pays ₹ 6,00,000 for a machine. The seller would have asked ₹ 7,50,000 from others. At what amount is the machine entered?',
    correct: '₹ 6,00,000, the amount paid',
    wrong: [
      err('₹ 7,50,000, with a gain of ₹ 1,50,000', 'Took a good bargain for an income.', 'Buying does not earn a profit.', true),
      err('₹ 7,50,000, with a debt of ₹ 1,50,000', 'Made up a debt.', 'Nothing more is owed to the seller.'),
      err('₹ 6,75,000, a fair amount between both', 'Looked for a middle way.', 'Cost is what the firm gave up.'),
    ],
    why: 'The cost concept uses the price of the transaction itself. It can be checked, and a list price cannot.',
  },
];
const hard = sceneTemplate({ id: 'A29.principles-in-hard-cases', conceptId: 'c2', difficulty: 'complex', scenes: HARD, hints: ['Look at the business as a separate unit. Then ask what has been earned, and in which period.'] });

// ---------------------------------------------------------------- c3: conventions

const CONVENTIONS: Fact[] = [
  fact('Consistency allows a new method if it gives a better picture.', 'Consistency forbids a new method for the whole life of a firm.', 'AS 5 allows a change for a better presentation, or if a law or a standard asks for it.'),
  fact('An amount can be material because of its nature, even if it is small.', 'An amount can be material only because of its size.', 'A small payment to a director may matter to readers.'),
  fact('Prudence provides for losses that are expected.', 'Prudence provides for losses only when they have been paid.', 'A loss that is likely lowers the profit that can be counted on.'),
  fact('Prudence does not permit secret reserves.', 'Prudence permits secret reserves in good years.', 'Understating assets on purpose misleads the reader as much as overstating them.'),
  fact('What is material for a small shop may be immaterial for a large company.', 'What is material for a small shop is material for a large company too.', 'The question is whether the item could change a decision of the readers.'),
  fact('Full disclosure includes bad news about the business.', 'Full disclosure ends where news would harm the business.', 'Readers need the facts that matter, whether pleasant or not.'),
  fact('Consistency makes the years of one firm comparable.', 'Consistency makes all firms use the same methods.', 'Each firm keeps to its own methods. Common methods come from standards.'),
  fact('A stapler that lasts five years can be charged as an expense at once.', 'A stapler that lasts five years has to be depreciated over five years.', 'By materiality, the cost of keeping a record would exceed its use.'),
];
const conventions = factTemplate({ id: 'A29.true-conventions', conceptId: 'c3', difficulty: 'easy', about: 'accounting conventions', facts: CONVENTIONS, hints: ['Think of the reader. What would mislead?'] });

const change = classifyTemplate({
  id: 'A29.policy-estimate-or-error',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: 'A company follows AS 5. What is this?',
  hints: ['Is it a new way of measuring, a new judgement with the same way, an old mistake, or simply a new event?'],
  cats: {
    policy: { label: 'A change of accounting policy', means: 'A change of policy needs a new principle or basis for the same kind of item.' },
    estimate: { label: 'A change of accounting estimate', means: 'A change of estimate keeps the basis and needs new information that changes a judgement.' },
    prior: { label: 'A prior period item', means: 'A prior period item needs an error or an omission in the accounts of an earlier year.' },
    none: { label: 'None of these: a new event', means: 'This label is for something that happens for the first time or is new in substance.' },
  },
  items: [
    item('The cost of stock was found by FIFO. From this year it is found by weighted average.', 'policy', 'estimate', 'FIFO and weighted average are two bases for the same stock.'),
    item('Land was carried at cost. From this year it is carried at revalued amounts.', 'policy', 'estimate', 'Cost and revaluation are two models for the same asset.'),
    item('A long building contract was entered on completion. A new standard asks for income by stages, and the company follows it.', 'policy', 'none', 'The same kind of contract is measured on a new basis.'),
    item('A machine was expected to last ten years. Engineers now expect seven in all.', 'estimate', 'prior', 'The old life was a fair judgement at the time. New facts have changed it.'),
    item('Customers pay more slowly, and the provision for doubtful debts rises from 2% to 4%.', 'estimate', 'policy', 'Debts are still provided for in the same way, with a new rate.'),
    item('A tax demand that was estimated at ₹ 3,00,000 last year is settled at ₹ 3,40,000.', 'estimate', 'prior', 'The first figure was a fair estimate with the facts of that time.'),
    item('A purchase invoice of ₹ 90,000 of last year was mislaid and never entered.', 'prior', 'estimate', 'The purchase belonged to last year and was left out.'),
    item('The stock of last year was added up wrongly by ₹ 1,00,000.', 'prior', 'estimate', 'An error in adding is no judgement. Nothing new has come to light except the slip.'),
    item('Last year’s depreciation was worked out on a wrong cost by mistake.', 'prior', 'estimate', 'The right cost was in the books. It was a slip and not a judgement.'),
    item('A company that had no pension scheme starts one and begins to charge its cost.', 'none', 'policy', 'There was no earlier policy, since there was no scheme.'),
    item('A trading company starts to let out offices for the first time and enters the rent by months.', 'none', 'policy', 'A policy for a new kind of transaction replaces nothing.'),
    item('A flood destroys stock that was not insured.', 'none', 'prior', 'The loss arises this year from an event of this year.'),
  ],
});

const JUDGE: Scene[] = [
  {
    stem: 'A company with a profit of ₹ 40 crore finds a wrong posting of ₹ 900 between two expense accounts, after the accounts are printed. What is sensible?',
    correct: 'Correct it in the new year, without new accounts',
    wrong: [
      err('Print the accounts again, since they contain an error', 'Took every error to be material.', 'No reader would decide differently because of ₹ 900.', true),
      err('Leave it unmentioned and tell the clerk to hide it', 'Took immaterial for secret.', 'The books are corrected in the usual way.'),
      err('Charge it to capital, to keep it out of profit', 'Used capital for a repair.', 'Both accounts are expenses, so profit is right.'),
    ],
    why: 'Materiality: an item matters if it could influence the readers.',
  },
  {
    stem: 'A company has a profit of ₹ 40 crore. It has paid ₹ 6 lakh as rent to a firm owned by one of its directors. The accountant wants to drop this as immaterial. What is right?',
    correct: 'It is disclosed, as its nature matters to the readers',
    wrong: [
      err('It is dropped, as it is small beside the profit', 'Judged by size only.', 'Dealings with persons close to the company are of interest whatever their size.', true),
      err('It is entered as drawings of the director', 'Took rent for a private payment.', 'The company has used the premises.'),
      err('It is disclosed only if the rent was too high', 'Made the price the condition.', 'The readers should be able to judge the price for themselves.'),
    ],
    why: 'Materiality depends on nature as well as on amount.',
  },
  {
    stem: 'In a very good year a company writes its stock down to half of its cost, “to be careful”. The stock could be sold with a profit. What is wrong?',
    correct: 'Prudence does not allow assets to be understated on purpose',
    wrong: [
      err('Nothing, as a lower value is the safer one', 'Took caution for a free hand.', 'The profit of this year is hidden, and the next year looks too good.', true),
      err('The write-down should have been charged to capital', 'Kept the loss out of profit.', 'There is no loss at all.'),
      err('Stock should have been raised to its selling price', 'Went to the other extreme.', 'The profit is earned only with the sale.'),
    ],
    why: 'Stock is shown at the lower of cost and net realisable value. Here this is the cost.',
  },
  {
    stem: 'A company is sued for ₹ 20 lakh. Its lawyer thinks that it will probably have to pay about ₹ 12 lakh. It is also suing a supplier and will probably win ₹ 15 lakh. What enters the accounts?',
    correct: 'A provision of ₹ 12 lakh, and no income',
    wrong: [
      err('An income of ₹ 3 lakh, the balance of the two cases', 'Set a hoped-for gain against a likely loss.', 'The two cases are separate, and the gain is not yet realised.', true),
      err('A provision of ₹ 20 lakh, and no income', 'Took the claim for the estimate.', 'The best estimate of the payment is ₹ 12 lakh.'),
      err('Nothing, as both cases are still open', 'Waited for the end.', 'A payment that is probable and can be estimated is provided for.'),
    ],
    why: 'Prudence treats losses and gains differently: likely losses are provided for, and likely gains wait.',
  },
  {
    stem: 'A company changes its method for stock this year. Its reason: “The new method shows a higher profit, and we need a bank loan.” Is the change allowed?',
    correct: 'No, as the reason is not a better presentation',
    wrong: [
      err('Yes, if the new method is used from now on', 'Thought that later consistency repairs it.', 'AS 5 asks for a proper reason for the change itself.', true),
      err('Yes, if the bank is told about it', 'Took consent of a reader for a reason.', 'The change would still mislead all other readers.'),
      err('No, as a method can never be changed', 'Took consistency for a ban.', 'A change for a better presentation is possible.'),
    ],
    why: 'A policy is changed if a law or standard requires it, or if the accounts become more appropriate. A wish for profit is neither.',
  },
  {
    stem: 'A company changes a policy for a good reason. The effect on this year’s profit is ₹ 8 lakh, which is material. What do readers have to be told?',
    correct: 'The change and its effect of ₹ 8 lakh',
    wrong: [
      err('Only the new policy, in the list of policies', 'Left the effect out.', 'Without the amount the reader cannot compare the two years.', true),
      err('Nothing, as the reason was a good one', 'Took a good reason for a disclosure.', 'The figures of the two years still rest on different bases.'),
      err('Only that profits of the two years differ', 'Stated the obvious.', 'The reader needs to know how much comes from the new policy.'),
    ],
    why: 'Consistency and disclosure work together: a break in the methods is allowed, but it has to be visible.',
  },
  {
    stem: 'A company buys 200 waste baskets for ₹ 300 each. They will last for about eight years. The company’s profit is ₹ 25 crore. What is the usual treatment?',
    correct: 'They are charged to profit at once',
    wrong: [
      err('They are depreciated over eight years', 'Applied the long life strictly.', 'The records would cost more than they are worth to any reader.', true),
      err('They are kept at cost until they are thrown away', 'Kept a used-up cost as an asset.', 'Even strict accounts would write them off by degrees.'),
      err('They are charged to profit when all are worn out', 'Moved the cost to the last year.', 'All eight years have the use of them.'),
    ],
    why: 'Materiality permits a simple treatment where the exact one would change nothing for the reader.',
  },
  {
    stem: 'After 31 March, but before the accounts are approved, a company decides to close one of its three factories. The accounts of 31 March are otherwise ready. What does full disclosure ask for?',
    correct: 'The decision is reported to the readers',
    wrong: [
      err('Nothing, as the decision was taken after 31 March', 'Stopped at the year end.', 'Owners judge the future of the company, and this decision changes it.', true),
      err('All assets of the company are shown at scrap value', 'Gave up going concern for the whole company.', 'Two factories go on.'),
      err('The sales of that factory are taken out of the year', 'Changed the past.', 'The sales of the year took place.'),
    ],
    why: 'The figures of 31 March stay, but a material event of this kind has to be made known.',
  },
  {
    stem: 'A company provides for doubtful debts of ₹ 5 lakh. A director says that the convention of prudence “always gives a lower profit”. What is right?',
    correct: 'Too much provision this year makes a later profit too high',
    wrong: [
      err('Yes, each provision lowers the profits of all years', 'Forgot that provisions come back.', 'What is not needed is credited to a later year.', true),
      err('No, as provisions do not touch the profit at all', 'Took a provision for a note.', 'The provision is charged to the Profit and Loss Account.'),
      err('Yes, and the lowest profit is the best measure', 'Took low for right.', 'Readers need a fair profit, and not the lowest.'),
    ],
    why: 'An estimate moves profit between years. Caution is used where facts are uncertain, and not to push the profit down.',
  },
];
const judge = sceneTemplate({ id: 'A29.conventions-in-judgement', conceptId: 'c3', difficulty: 'medium', scenes: JUDGE, hints: ['What would a careful reader need, and what would mislead?'] });

export const principleTemplates: Template[] = [sources, rules, frameStatements, behindTheEntry, without, hard, conventions, change, judge].map((t) => twoMarks(t as Template));

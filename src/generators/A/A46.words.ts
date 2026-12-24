/** A46 word templates: how a firm ends, the order of payment, where each item goes, and the rules on insolvent partners. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A46.shared';

const LAW: Fact[] = [
  fact('Dissolution of a firm ends the partnership between all the partners.', 'Dissolution of a firm ends the partnership of one partner, and the others go on.', 'Section 39 speaks of all the partners. When only one leaves, the firm may go on after a change of partners.'),
  fact('A partnership at will can be dissolved by a written notice of one partner to all the others.', 'A partnership at will can be dissolved only if all the partners agree in writing.', 'Section 43 gives this right to any partner.'),
  fact('A partner’s loan to the firm is repaid before any capital.', 'A partner’s loan to the firm is repaid together with the capitals.', 'Section 48 puts advances of partners after outside debts and before capital.'),
  fact('As a rule, partners stay liable to outsiders for later acts of a partner until public notice of the dissolution is given.', 'As a rule, partners are free from liability for later acts of a partner as soon as they agree on the dissolution.', 'Section 45 protects people who do not know that the firm has ended.'),
  fact('A loss on dissolution is met first out of profits, and then out of capital.', 'A loss on dissolution is met first by the partners from their private means, and then out of capital.', 'Section 48 asks the partners to pay in only when profits and capital are used up.'),
  fact('If the firm’s business becomes unlawful, the firm is dissolved by law.', 'If the firm’s business becomes unlawful, the firm goes on until a partner gives notice.', 'Section 41 makes this dissolution compulsory.'),
  fact('If all partners of a firm except one are declared insolvent, the firm is dissolved by law.', 'If all partners of a firm except one are declared insolvent, the last one can carry on the firm alone.', 'Section 41 makes this dissolution compulsory. A partnership needs at least two partners.'),
];
const INSOLVENT: Fact[] = [
  fact('Under Garner v Murray a deficiency is borne in the ratio of the last agreed capitals.', 'Under Garner v Murray a deficiency is borne in the profit-sharing ratio.', 'The court treated the deficiency as something other than a loss of the business.'),
  fact('Under Garner v Murray the solvent partners bring in their own shares of the loss on realisation in cash.', 'Under Garner v Murray the solvent partners bring in the deficiency of the insolvent partner in cash.', 'Cash is added for the loss only. The deficiency lowers their capitals.'),
  fact('Under Garner v Murray a solvent partner with a debit balance bears no part of the deficiency.', 'Under Garner v Murray a solvent partner with a debit balance bears the largest part of the deficiency.', 'The deficiency follows the capitals, and a debit balance is not a capital.'),
  fact('An agreement of the partners on deficiencies comes before the rule in Garner v Murray.', 'The rule in Garner v Murray applies even if the partners have agreed otherwise.', 'The case fills a gap when nothing has been agreed.'),
  fact('With fluctuating capitals, reserves are added before the ratio for a deficiency is found.', 'With fluctuating capitals, the ratio for a deficiency is found from the balance sheet, before any reserve is added.', 'The last agreed capital is the balance before the result of the realisation, but after all earlier profits.'),
];
const ALL: Fact[] = [
  fact('When all partners are insolvent, the creditors of the firm may be paid only in part.', 'When all partners are insolvent, the creditors of the firm are still paid in full.', 'Nobody is left who can pay in what is missing.'),
  fact('A partner’s private property pays that partner’s private debts first.', 'A partner’s private property pays the debts of the firm first.', 'Section 49 gives the firm’s creditors only what is left of it.'),
  fact('The firm’s property pays the debts of the firm first.', 'The firm’s property pays the private debts of the partners first.', 'Under section 49 private creditors may reach only a partner’s share in what is left.'),
  fact('What creditors lose when all partners are insolvent is moved to a Deficiency Account.', 'What creditors lose when all partners are insolvent is debited to the Realisation Account.', 'It is no result of selling the assets. The Deficiency Account closes the creditors’ and the capital accounts.'),
];

const trueLaw = factTemplate({ id: 'A46.true-about-dissolution', conceptId: 'c1', difficulty: 'easy', about: 'the dissolution of a firm (Indian Partnership Act, 1932)', facts: [...LAW, ...ALL.slice(1, 3)], hints: ['Think of who is protected: outsiders first, then partners who lent money, then capital.'] });
const tfAll = tfTemplate({ id: 'A46.tf-insolvent-partners', conceptId: 'c6', difficulty: 'easy', facts: [...ALL, ...INSOLVENT], hints: ['Ask who can still pay, and which debts come first.'] });
const three = statementsTemplate({ id: 'A46.three-statements-on-insolvency', conceptId: 'c4', difficulty: 'complex', about: 'insolvent partners and the settlement of a firm', facts: [...INSOLVENT, ...ALL, ...LAW.slice(2, 3)], hints: ['Keep the loss on realisation apart from the deficiency of a partner.'] });

const grounds = classifyTemplate<'agree' | 'event' | 'notice' | 'court'>({
  id: 'A46.how-the-firm-ends',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    agree: { label: 'By agreement of the partners', means: 'Here all partners want the end of the firm, or their contract provides for it (section 40).' },
    event: { label: 'By an event named in the Act', means: 'Some events end the firm unless the partners have agreed otherwise (section 42).' },
    notice: { label: 'By notice in a partnership at will', means: 'One partner may end a partnership at will by a written notice (section 43).' },
    court: { label: 'By order of the court', means: 'A partner may ask the court for it on certain grounds (section 44).' },
  },
  ask: 'In which way does the firm end?',
  conventions: ['The deed says nothing about these events, unless the question tells you.'],
  hints: ['Who or what brings the firm to its end: all partners, one partner, an event or a judge?'],
  items: [
    item('All four partners want to retire and decide together to close the business.', 'agree', 'notice', 'All of them consent.'),
    item('The deed lets the partners close the firm if sales fall below a stated level, and they do so.', 'agree', 'event', 'They act under a contract between them.'),
    item('Three partners built one bridge together, and the bridge is finished.', 'event', 'agree', 'A firm set up for one undertaking ends when it is completed.'),
    item('The firm was set up for five years, and the five years are over.', 'event', 'agree', 'A firm for a fixed term ends when the term expires.'),
    item('One of three partners dies.', 'event', 'court', 'Death of a partner ends the firm if nothing else is agreed.'),
    item('One of four partners is declared insolvent by the authority that decides on insolvency.', 'event', 'court', 'The insolvency itself ends the firm if nothing else is agreed. No partner has to sue for it.'),
    item('No term was agreed. One partner writes to the others that the firm shall end on 30 June.', 'notice', 'agree', 'No consent of the others is needed.'),
    item('No term was agreed. A partner who has lost interest sends all the others a letter that ends the firm.', 'notice', 'court', 'One partner may do this in a partnership at will, and no reason is needed.'),
    item('A partner has become permanently unable to work for the firm. Another partner sues for the end of the firm.', 'court', 'event', 'Permanent incapacity is a ground on which a judge may dissolve the firm.'),
    item('The business can only be carried on at a loss. The partners cannot agree, and one of them sues.', 'court', 'agree', 'A lasting loss is a ground on which a judge may dissolve the firm.'),
    item('One partner breaks the deed again and again, and another goes to the judge.', 'court', 'notice', 'Repeated breach of the agreement is a ground for a decision of the judge.'),
  ],
});

const places = classifyTemplate<'dr' | 'cr' | 'cap' | 'none'>({
  id: 'A46.where-is-it-entered-on-dissolution',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    dr: { label: 'Debit side of the Realisation Account', means: 'The debit side holds the book values of assets, what is paid to creditors and the expenses.' },
    cr: { label: 'Credit side of the Realisation Account', means: 'The credit side holds outside debts, provisions and what the assets bring.' },
    cap: { label: 'Capital accounts of the partners', means: 'Balances that belong to the partners, or that they bear, go straight to their capitals.' },
    none: { label: 'None of these accounts', means: 'Some items stay in an account of their own, or need no entry at all.' },
  },
  ask: 'A firm is dissolved and closes its books. Where is this item entered?',
  conventions: ['Cash and bank stay in their own account. Capitals are fluctuating.'],
  hints: ['Is it an asset to be sold, a debt to an outsider, or a claim of the partners themselves?'],
  items: [
    item('Closing the ledger account of machinery with its book value.', 'dr', 'cr', 'Every asset to be sold is moved to the debit side.'),
    item('Goodwill that stands among the assets of the last balance sheet.', 'dr', 'cap', 'It is an asset with a book value like any other.'),
    item('Money paid to a creditor whose claim was not in the books.', 'dr', 'none', 'Settling a debt costs money, recorded or not.'),
    item('Expenses of selling the assets, paid by the firm for its own account.', 'dr', 'cap', 'They are a cost of the realisation.'),
    item('Closing the ledger account of trade creditors with its book value.', 'cr', 'dr', 'Outside debts are moved to the credit side.'),
    item('The provision for doubtful debts.', 'cr', 'dr', 'It has a credit balance, and the debtors were moved at their full amount.'),
    item('Money received for a computer that had been written off.', 'cr', 'none', 'It is a gain of the realisation although the book value is nothing.'),
    item('The agreed value of a car that a partner takes over.', 'cr', 'dr', 'The value is credited here, and the capital of the partner is debited.'),
    item('The general reserve.', 'cap', 'cr', 'It is profit kept back, so it belongs to the partners and is no debt.'),
    item('The debit balance of the Profit and Loss Account.', 'cap', 'dr', 'It is an old loss of the partners and cannot be sold.'),
    item('Advertising expense that was carried forward among the assets.', 'cap', 'dr', 'It has no value to realise, so the partners write it off.'),
    item('A loan that a partner gave to the firm.', 'none', 'cr', 'It is no outside debt. It is repaid from the bank out of its own account.'),
    item('A creditor accepts stock of the firm in full settlement; both accounts have already been closed to realisation.', 'none', 'dr', 'The stock is on the debit side and the debt on the credit side, so nothing is left to enter.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A46.entries-with-partners',
  conceptId: 'c3',
  difficulty: 'medium',
  conventions: ['All assets and outside debts have already been moved to the Realisation Account. Payments go through the bank.'],
  hints: ['Two questions decide the entry: does the realisation gain or lose, and does the claim of the partner rise or fall?'],
  scenes: [
    {
      stem: 'Asha takes over the debtors of the firm at an agreed value. What is entered?',
      correct: 'Debit Asha’s Capital; credit Realisation',
      wrong: [err('Debit Realisation; credit Asha’s Capital', 'Turned the entry round.', 'Asha receives something of value, so the claim of Asha falls.', true), err('Debit Asha’s Capital; credit Debtors', 'Used an account that is closed.', 'The debtors have already been moved to realisation.'), err('Debit Bank; credit Realisation', 'Recorded a payment in money.', 'Asha pays with a part of the capital, and no money comes in.')],
      why: 'The agreed value is what the debtors bring. Asha pays for them with a part of the capital.',
    },
    {
      stem: 'Bala agrees to pay a bank loan of the firm out of private money. What is entered?',
      correct: 'Debit Realisation; credit Bala’s Capital',
      wrong: [err('Debit Bala’s Capital; credit Realisation', 'Treated the debt like an asset.', 'Bala takes on a burden, so the claim of Bala rises.', true), err('Debit Bank Loan; credit Bala’s Capital', 'Used an account that is closed.', 'The loan has already been moved to realisation.'), err('No entry, as the firm pays nothing', 'Overlooked that Bala settles a debt of the firm.', 'Bala has to be credited for the payment.')],
      why: 'The firm is freed from a debt at the cost of Bala, who is credited with the agreed amount.',
    },
    {
      stem: 'Charu carries out the realisation for a fixed sum and bears its expenses. Charu pays these expenses from private money. What is entered for the expenses?',
      correct: 'No entry; only the fixed sum is recorded',
      wrong: [err('Debit Realisation; credit Charu’s Capital', 'Charged the expenses to the firm.', 'The fixed sum already pays for them.', true), err('Debit Charu’s Capital; credit Bank', 'Recorded a payment by the firm.', 'The money did not come from the bank account of the firm.'), err('Debit Realisation; credit Bank', 'Overlooked the agreement.', 'Charu bears the expenses, and the firm paid nothing.')],
      why: 'Charu bears the expenses and pays them. The firm has nothing to do with them.',
    },
    {
      stem: 'Deepa carries out the realisation for a fixed sum and bears its expenses. The firm pays these expenses from its bank account. What is entered for this payment?',
      correct: 'Debit Deepa’s Capital; credit Bank',
      wrong: [err('Debit Realisation; credit Bank', 'Charged the expenses to the firm.', 'The agreement puts them on Deepa. The firm only laid out the money.', true), err('Debit Realisation; credit Deepa’s Capital', 'Mixed up the fixed sum and the payment.', 'This is the entry for the fixed sum itself.'), err('No entry, as Deepa bears the expenses', 'Overlooked that money left the bank.', 'The firm paid for Deepa and has to charge the amount.')],
      why: 'The firm pays a cost of Deepa, so the claim of Deepa falls by this amount.',
    },
    {
      stem: 'A typewriter that is not in the books is taken over by Eshan at an agreed price. What is entered?',
      correct: 'Debit Eshan’s Capital; credit Realisation',
      wrong: [err('No entry, as it is not in the books', 'Left the gain out.', 'The typewriter belongs to all partners, so Eshan has to pay for it.', true), err('Debit Realisation; credit Eshan’s Capital', 'Turned the entry round.', 'Eshan receives something of value.'), err('Debit Typewriter; credit Eshan’s Capital', 'Brought the asset into the books for Eshan.', 'The firm gives it away, and Eshan is charged for it.')],
      why: 'An unrecorded asset is a gain for all partners. It is credited to realisation like any other asset that is taken over.',
    },
    {
      stem: 'Farhan has a loan account with a credit balance, and enough capital. All outside debts are paid. What is entered when the loan is repaid?',
      correct: 'Debit Farhan’s Loan; credit Bank',
      wrong: [err('Debit Realisation; credit Bank', 'Treated the loan as an outside debt.', 'The loan was not moved to realisation. It is closed in its own account.', true), err('Debit Farhan’s Capital; credit Bank', 'Paid back capital instead.', 'The loan comes before the capital and has its own account.'), err('Debit Farhan’s Loan; credit Realisation', 'Showed the loan as a gain.', 'The loan is paid in money, and nobody gives it up.')],
      why: 'The loan stands in its own account and is paid from the bank before any capital.',
    },
    {
      stem: 'Gopal owes the firm money that was lent to Gopal. The loan account has a debit balance, and Gopal has a large capital. How is the loan settled?',
      correct: 'Debit Gopal’s Capital; credit Loan to Gopal',
      wrong: [err('Debit Realisation; credit Loan to Gopal', 'Treated it as an asset to be sold.', 'The debtor is a partner, and the amount can be set off in full.', true), err('Debit Loan to Gopal; credit Gopal’s Capital', 'Turned the entry round.', 'This would raise what the firm owes to Gopal.'), err('Debit Bank; credit Gopal’s Capital', 'Recorded money that did not come in.', 'Nothing is paid; two balances of the same person are set off.')],
      why: 'Gopal owes the loan and has a claim for the capital. The one is set off against the other.',
    },
    {
      stem: 'After all entries the capital account of Hema, who is solvent, has a debit balance. What happens?',
      correct: 'Hema pays in: debit Bank, credit Hema’s Capital',
      wrong: [err('The others bear it: debit their Capitals, credit Hema’s Capital', 'Treated Hema as insolvent.', 'Hema can pay, so the others do not lose anything.', true), err('It is a loss: debit Realisation, credit Hema’s Capital', 'Charged a private debt to all partners.', 'The balance is owed by Hema alone.'), err('Hema is paid: debit Hema’s Capital, credit Bank', 'Read a debit as a credit.', 'A debit balance is owed to the firm.')],
      why: 'A debit balance is a debt of the partner to the firm. A solvent partner has to pay it.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueLaw, grounds, places, scenes, three].map((t) => twoMarks(t)), twoMarks(tfAll)];

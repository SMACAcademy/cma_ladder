/** A46.d4: theory. What stays out of the Realisation Account, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Name three balances of the last balance sheet that are not moved to the Realisation Account when a firm is dissolved, and say what is done with each.',
    heading: 'Balances that stay out of the Realisation Account',
    points: [
      { short: 'cash and bank', point: '**Cash and bank.** They need not be realised. All money received and paid passes through this account, and it closes last. Only when the business is sold with its cash are they moved too.', guide: 'cash and bank stay open and close last' },
      { short: 'reserves and undivided profits', point: '**Reserves and undivided profits.** They belong to the partners and are no debt to outsiders. They are credited to the capitals in the profit-sharing ratio.', guide: 'reserves credited to the capitals in the profit ratio' },
      { short: 'an old loss or an expense carried forward', point: '**An old loss or an expense carried forward.** Nothing can be received for it. It is debited to the capitals in the profit-sharing ratio.', guide: 'old losses debited to the capitals in the profit ratio' },
      { short: 'a loan from a partner', point: '**A loan from a partner.** It ranks after outside debts and before capital. It is repaid out of the bank from its own account.', guide: 'loan from a partner repaid from its own account before capital' },
      { short: 'the capital and current accounts', point: '**Capital and current accounts of the partners.** Current accounts are closed to the capitals. These take the result of the realisation and are then settled in cash.', guide: 'current accounts to capitals, and capitals settled at the end' },
    ],
  },
  contrasts: [
    {
      ask: 'a Revaluation Account and a Realisation Account',
      points: [
        { point: '**Occasion.** A Revaluation Account is used when the partners or their shares change and the business goes on. A Realisation Account is used when the business is closed or sold.', guide: 'change of partners against closing or sale' },
        { point: '**Content.** The first records only the changes in value. The second takes the whole book values of assets and outside debts, and then what is received and paid for them.', guide: 'changes in value against whole book values and proceeds' },
      ],
      watch: 'After a revaluation the assets stay in the books. After a realisation no asset is left.',
    },
    {
      ask: 'a loss on realisation and the deficiency of an insolvent partner',
      points: [
        { point: '**Source.** The loss on realisation comes from the business: assets and debts were settled for less than expected. The deficiency is what one partner owes and cannot pay.', guide: 'result of the business against a debt that one partner cannot pay' },
        { point: '**Who bears it.** The loss is shared by all partners in the profit-sharing ratio. The deficiency is borne by the solvent partners only: as the deed says, or under Garner v Murray in the ratio of the last agreed capitals.', guide: 'all partners in the profit ratio against solvent partners by deed or capitals' },
      ],
      watch: 'The insolvent partner too is debited with a share of the loss on realisation. That is why the deficiency is larger than the old balance.',
    },
  ],
  claims: [
    {
      say: 'My capital account shows a debit balance, but I am solvent. Under Garner v Murray I must bear my part of the deficiency of our insolvent partner.',
      points: [
        { point: '**The rule.** Under Garner v Murray a deficiency is borne in the ratio of the last agreed capitals. A partner with a debit balance has no capital, so no part of it falls on this partner.', guide: 'deficiency follows capitals, and a debit balance is none' },
        { point: '**What is still due.** This partner has to pay in the debit balance and the share of the loss on realisation. A different agreement in the deed would come before the rule.', guide: 'own balance and share of the loss are still payable, and the deed comes first' },
      ],
    },
    {
      say: 'I lent the firm money besides my capital. I rank with the suppliers, so we must share the cash in proportion.',
      points: [
        { point: '**The order.** Section 48 of the Partnership Act puts the debts to third parties first. The advance of a partner comes after them, and before the capitals.', guide: 'outside debts first, then advances of partners, then capital' },
        { point: '**Applied here.** The suppliers are paid in full before anything goes to the loan. If several partners have lent money, they share what is left in proportion to their loans.', guide: 'suppliers in full first; lending partners share in proportion' },
      ],
    },
  ],
  watch: 'Say what is done with each balance. A bare list of names earns less.',
};

export const theoryUnit = unitsFor('A46')(4, 'Theory: closing the books of a firm', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });

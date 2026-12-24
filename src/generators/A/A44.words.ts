/** A44 word templates: how a partner retires, what the law gives, where the entries go, and how the claim is met. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A42.shared';

const LAW: Fact[] = [
  fact('A partner may retire with the consent of all the other partners.', 'A partner may retire if most of the other partners consent.', 'Section 32 asks for the consent of all, unless the partners have agreed on another way.'),
  fact('In a partnership at will a partner may retire by a written notice to all the others.', 'In a partnership at will a partner may retire by telling one of the others.', 'Section 32 asks for a notice in writing to all the other partners.'),
  fact('A retired partner stays liable for debts of the firm made before the retirement.', 'A retired partner is free at once from debts of the firm made before the retirement.', 'Only an agreement with the creditor and the partners who go on can release that partner from them.'),
  fact('Until public notice is given, a retired partner may be liable for later acts of the firm.', 'Even without public notice, a retired partner is never liable for later acts of the firm.', 'People who deal with the firm must be told of the change.'),
  fact('A retired partner may carry on a competing business, if nothing else is agreed.', 'A retired partner may not carry on a competing business, even if nothing is agreed.', 'Section 36 allows it, but not under the name of the firm and not by asking its old customers.'),
];
const CLAIM: Fact[] = [
  fact('Section 37 gives a retired partner a choice between a share of profit and interest at 6%.', 'Section 37 gives a retired partner both a share of profit and interest at 6%.', 'The claims are alternatives.'),
  fact('Section 37 gives way to an agreement of the partners on the unpaid amount.', 'Section 37 overrides an agreement of the partners on the unpaid amount.', 'It applies only when there is no contract to the contrary.'),
  fact('Section 37 covers the time during which the share is unpaid and used in the business.', 'Section 37 covers the time before the retirement as well.', 'Until the retirement the partner shares profits in the usual way.'),
  fact('The share of profit under section 37 depends on the use of the unpaid amount.', 'The share of profit under section 37 is always the old profit-sharing ratio.', 'The person is no longer a partner; what counts is the property that the others go on using.'),
];
const ENTRIES: Fact[] = [
  fact('A partner who retires is paid for goodwill by those who gain the share.', 'A partner who retires is paid for goodwill by all partners in the old ratio.', 'The partners who stay take over future profits, so they pay in the gaining ratio.'),
  fact('A loss on revaluation is borne by the retiring partner too.', 'A loss on revaluation is borne only by the partners who stay.', 'The values fell while all of them were partners.'),
  fact('An unpaid balance of a retired partner is moved to a loan account.', 'An unpaid balance of a retired partner stays in the capital account.', 'The person is now a creditor of the firm and not an owner.'),
  fact('Interest on the loan of a retired partner is a charge against profit.', 'Interest on the loan of a retired partner is an appropriation of profit.', 'It is paid to an outsider, and must be met even in a year of loss.'),
  fact('If all partners who stay gain, their gains add up to the share of the retiring partner.', 'If all partners who stay gain, their gains add up to their own old shares.', 'What one gives up is what the others receive.'),
];

const trueLaw = factTemplate({
  id: 'A44.true-about-retirement', conceptId: 'c3', difficulty: 'easy', about: 'the retirement of a partner', facts: [...ENTRIES, ...LAW.slice(0, 3)],
  hints: ['Up to the retirement all partners share gains and losses. After it the person is a creditor.'],
});
const tfClaim = tfTemplate({ id: 'A44.tf-section-37', conceptId: 'c5', difficulty: 'easy', facts: [...CLAIM, ...LAW], hints: ['Before the retirement the person was a partner. What is this person to the firm afterwards, and what do outsiders know of it?'] });
const three = statementsTemplate({
  id: 'A44.three-statements-on-retirement', conceptId: 'c5', difficulty: 'complex', about: 'a partner who has retired, and the Indian Partnership Act, 1932', facts: [...CLAIM, ...LAW, ...ENTRIES.slice(2, 4)],
  hints: ['The agreement of the partners comes first. The Act fills the gaps.'],
});

const places = classifyTemplate<'cr' | 'dr' | 'charge' | 'none'>({
  id: 'A44.effect-on-the-retiring-partner',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    cr: { label: 'It is credited: the claim rises', means: 'A credit stands for something that belongs to the retiring partner.' },
    dr: { label: 'It is debited: the claim falls', means: 'A debit stands for something that this partner has to bear or has already received.' },
    charge: { label: 'It is an expense of the firm after the retirement', means: 'Costs that arise after the retirement are met by the partners who go on.' },
    none: { label: 'It concerns only the partners who stay', means: 'Some entries are made only between the partners who stay.' },
  },
  ask: 'A partner retires on 31 March 2026, and no balance is paid on that day. How does this item affect the account of the retiring partner?',
  conventions: ['The date of the retirement is the last day of the year. Goodwill is not kept in the books.'],
  hints: ['Did it arise before or after the retirement? To whom does it belong?'],
  items: [
    item('The partner’s share of the general reserve.', 'cr', 'dr', 'It is past profit that was kept back.'),
    item('The partner’s share of the goodwill of the firm.', 'cr', 'none', 'The partner gives up a part of the future profits and is paid for it.'),
    item('The partner’s share of a rise in the value of land.', 'cr', 'dr', 'The value rose while the partner was in the firm.'),
    item('Salary of the partner for March 2026, allowed by the deed and unpaid.', 'cr', 'charge', 'It was earned before the retirement.'),
    item('The partner’s share of an old loss in the balance sheet.', 'dr', 'cr', 'The loss was made while the partner was in the firm.'),
    item('Interest on the partner’s drawings up to the retirement.', 'dr', 'cr', 'The partner owes it to the firm.'),
    item('A car of the firm that the partner takes over at an agreed price.', 'dr', 'cr', 'A part of the claim is met with the car.'),
    item('The partner’s share of a larger provision for doubtful debts.', 'dr', 'none', 'It is a loss on revaluation.'),
    item('Interest for April 2026 on the loan account of the partner.', 'charge', 'cr', 'It is the cost of using the money after the retirement.'),
    item('Rent of the shop for April 2026.', 'charge', 'dr', 'It belongs to the time after the retirement.'),
    item('Cash that another partner brings to fit the capital to the new ratio.', 'none', 'cr', 'The new capitals are a matter of those who go on.'),
    item('The new ratio in which the others share the profit of April 2026.', 'none', 'charge', 'The retired partner has no part in this profit.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A44.settling-with-the-retiring-partner',
  conceptId: 'c4',
  difficulty: 'medium',
  conventions: ['Capitals fluctuate. All payments go through the bank, and goodwill is not kept in the books.'],
  hints: ['What was the claim before, and in which account does it stand after the entry?'],
  scenes: [
    {
      stem: 'All entries have been made, and a balance is due to Asha, who has retired. The firm will pay it in three years. What is entered on the day of the retirement?',
      correct: 'Debit Asha’s Capital; credit Asha’s Loan',
      wrong: [err('Debit Asha’s Loan; credit Asha’s Capital', 'Turned the entry round.', 'The capital account is closed and the loan is opened with a credit balance.', true), err('Debit Asha’s Capital; credit Bank', 'Recorded a payment.', 'Nothing is paid on this day.'), err('Nothing, as no money is paid', 'Left an outsider among the capitals.', 'Asha is no longer an owner, so the balance becomes a loan.')],
      why: 'Asha is now a creditor of the firm. The balance leaves the capital account and becomes a loan.',
    },
    {
      stem: 'Interest is due on the loan account of Bala, who retired a year ago. It will be paid with the next part of the loan. What is entered at the year end?',
      correct: 'Debit Interest on Loan; credit Bala’s Loan',
      wrong: [err('Debit Appropriation Account; credit Bala’s Loan', 'Treated the interest as a share of profit.', 'Bala is not a partner any more, so the interest is an expense.', true), err('Debit Bala’s Loan; credit Interest on Loan', 'Turned the entry round.', 'The firm owes the interest to Bala.'), err('Debit Interest on Loan; credit Bala’s Capital', 'Used an account that has been closed.', 'The claim of Bala stands in the loan account.')],
      why: 'The interest is an expense of the firm, and it is added to what is owed to Bala.',
    },
    {
      stem: 'Charu and Deepa pay the retiring partner Eshan out of their own pockets, two thirds and one third, and not through the firm. What is entered in the books of the firm?',
      correct: 'Debit Eshan’s Capital; credit Charu’s and Deepa’s Capital',
      wrong: [err('Debit Eshan’s Capital; credit Bank', 'Recorded money that did not leave the firm.', 'Charu and Deepa paid with their own money.', true), err('Nothing, as the firm did not pay', 'Overlooked that the claim has changed hands.', 'Eshan has no claim any more; Charu and Deepa have taken it over.'), err('Debit Charu’s and Deepa’s Capital; credit Eshan’s Capital', 'Turned the entry round.', 'The claim of Eshan ends, so that account is debited.')],
      why: 'The two buy the claim of Eshan. It passes from the capital account of Eshan to theirs.',
    },
    {
      stem: 'Farhan retires and takes over some furniture of the firm in part payment, at its value in the books. What is entered for the furniture?',
      correct: 'Debit Farhan’s Capital; credit Furniture',
      wrong: [err('Debit Furniture; credit Farhan’s Capital', 'Turned the entry round.', 'The furniture leaves the firm, and the claim of Farhan becomes smaller.', true), err('Debit Revaluation; credit Furniture', 'Treated it as a loss.', 'The value is the same as in the books, and Farhan pays for it with a part of the claim.'), err('Debit Farhan’s Capital; credit Bank', 'Recorded a payment in money.', 'Farhan receives furniture, and not money.')],
      why: 'A part of the claim is settled with an asset.',
    },
    {
      stem: 'Gopal, Hema and Irfan share profits equally. Irfan retires, and the share goes to Gopal and Hema equally. What is entered for the share of Irfan in the goodwill?',
      correct: 'Debit Gopal and Hema equally; credit Irfan',
      wrong: [err('Debit Goodwill; credit all three equally', 'Brought the whole goodwill into the books.', 'No goodwill is kept in the books, so only the share of Irfan is adjusted.', true), err('Debit Irfan; credit Gopal and Hema equally', 'Turned the entry round.', 'Irfan gives up the share and is paid for it.'), err('Debit all three equally; credit Goodwill', 'Wrote off goodwill that is not in the books.', 'This would be the entry for old goodwill in the books.')],
      why: 'Those who gain a share pay the one who gives it up.',
    },
    {
      stem: 'After all entries the capital account of Jaya, who retires, shows a debit balance. What does this mean?',
      correct: 'Jaya has to pay this amount to the firm',
      wrong: [err('The firm has to pay this amount to Jaya', 'Read a debit as a credit.', 'A debit balance of a capital account is owed by the partner.', true), err('The other partners always bear it as a loss', 'Gave up the claim too early.', 'It is a claim of the firm against Jaya.'), err('There is a mistake, as this cannot happen', 'Took a rare case for an impossible one.', 'Large drawings or losses can use up the capital.')],
      why: 'Drawings and losses were larger than the capital and the other credits, so Jaya owes the difference.',
    },
    {
      stem: 'Kiran retires, and Latha and Mohan agree to pay a sum above the balance of the capital account after revaluation and reserves. What does the extra sum stand for?',
      correct: 'Kiran’s share in the goodwill of the firm',
      wrong: [err('A loss of the firm for the year', 'Took it as an expense.', 'The two get something for it: a larger part of the future profits.', true), err('Interest for the time after the retirement', 'Took it as the price of waiting.', 'The sum is agreed for the retirement itself.'), err('A gift that is not entered in the books', 'Saw no reason for the payment.', 'It is debited to Latha and Mohan in the gaining ratio.')],
      why: 'Everything in the books has already been shared. What is paid above it is for goodwill that is not in the books.',
    },
    {
      stem: 'Nisha retires. A part of the claim is paid from the bank at once, and the rest is left with the firm for two years. Which accounts are credited?',
      correct: 'Bank, and Nisha’s Loan Account',
      wrong: [err('Bank, and Nisha’s Capital Account', 'Left the rest in the capital account.', 'The capital account is debited in full and closed.', true), err('Nisha’s Capital Account, and Bank Loan', 'Mixed up the lender.', 'Nisha gives the credit, and not a bank.'), err('Nisha’s Loan Account only', 'Left out the payment.', 'Money leaves the bank, so that account is credited.')],
      why: 'Nisha’s Capital Account is debited with the whole claim. One part goes out of the bank, and the other becomes a loan.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueLaw, places, scenes, three].map((t) => twoMarks(t)), twoMarks(tfClaim)];

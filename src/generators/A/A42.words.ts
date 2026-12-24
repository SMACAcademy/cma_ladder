/**
 * A42 word templates: the rules without a deed (c1), charge or appropriation (c2), fixed and fluctuating capitals (c3),
 * the time that drawings are out (c4), guarantees (c5) and past adjustments (c6). Every bank is our own.
 */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A42.shared';

// ---------------------------------------------------------------- c1: the deed, and the Act without one

const SILENT: Fact[] = [
  fact('Partners who have agreed nothing about profits share them equally.', 'Partners who have agreed nothing about profits share them in the ratio of capitals.', 'The Act looks to equal shares when the partners are silent.'),
  fact('Partners who have agreed nothing about losses bear them equally.', 'Partners who have agreed nothing about losses bear them in the ratio of capitals.', 'Losses follow the same rule as profits.'),
  fact('A partner who works full time has a salary only if it is agreed.', 'A partner who works full time has a right to a fair salary.', 'Taking part in the business gives no claim to pay by itself.'),
  fact('Interest on capital is allowed only if the partners have agreed to it.', 'Interest on capital is allowed at 6% a year if nothing is agreed.', 'The 6% of the Act is for money advanced beyond the agreed capital.'),
  fact('Money lent to the firm by a partner earns 6% a year if no rate is agreed.', 'Money lent to the firm by a partner earns nothing if no rate is agreed.', 'It is an advance beyond the capital, and the Act fixes the rate.'),
  fact('Interest on drawings is charged only if the partners have agreed to it.', 'Interest on drawings is charged at 6% a year if nothing is agreed.', 'The Act has no rule that charges a partner for drawings.'),
  fact('Interest on capital that is agreed is payable only out of profits, unless the deed says more.', 'Interest on capital that is agreed is payable in a year of loss too, whatever the deed says.', 'The Act limits it to profits; partners may agree to make it a charge.'),
  fact('A partnership deed may be oral, though a written one avoids disputes.', 'A partnership deed must be written and registered to be valid.', 'A partnership rests on an agreement, and the law does not ask for a written one.'),
];

const trueSilent = factTemplate({
  id: 'A42.true-without-a-deed', conceptId: 'c1', difficulty: 'easy', about: 'partners and the Indian Partnership Act, 1932', facts: SILENT,
  hints: ['When the partners are silent the Act gives very little: equal shares, and interest on one kind of money.'],
});
const tfSilent = tfTemplate({ id: 'A42.tf-without-a-deed', conceptId: 'c1', difficulty: 'easy', facts: SILENT, hints: ['Has something been agreed? If not, what does the Act fix?'] });

const APPROPRIATION: Fact[] = [
  fact('Interest on a partner’s loan is charged before the profit is appropriated.', 'Interest on a partner’s loan is an appropriation of profit.', 'The partner is a lender here, so the interest is an expense of the firm.'),
  fact('Rent for a partner’s own building used by the firm is a charge against profit.', 'Rent for a partner’s own building used by the firm is an appropriation of profit.', 'The partner receives it as a landlord.'),
  fact('A salary to a partner appears in the Profit and Loss Appropriation Account.', 'A salary to a partner appears among the expenses of the Profit and Loss Account.', 'It is a way of sharing profit among partners.'),
  fact('Interest on drawings raises the profit that is left to share.', 'Interest on drawings lowers the profit that is left to share.', 'Partners pay it to the firm.'),
  fact('A transfer to general reserve is made before the rest of the profit is shared.', 'A transfer to general reserve is made after the profit has been shared.', 'What goes to reserve is kept back from all the partners.'),
  fact('A manager’s commission is an expense, though it depends on the profit.', 'A manager’s commission is an appropriation, as it depends on the profit.', 'The manager is an employee and not an owner.'),
];

const threeRules = statementsTemplate({
  id: 'A42.three-statements-on-appropriation', conceptId: 'c2', difficulty: 'complex', about: 'the profit of a partnership', facts: [...APPROPRIATION, ...SILENT.slice(3, 7)],
  hints: ['Ask in which role the partner receives the money: owner, lender or landlord?'],
});

// ---------------------------------------------------------------- c2: where an item goes

const place = classifyTemplate<'charge' | 'debit' | 'credit' | 'neither'>({
  id: 'A42.charge-or-appropriation',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    charge: { label: 'In the Profit and Loss Account, as a charge', means: 'A charge is an expense of the firm that is met whether or not there is a profit.' },
    debit: { label: 'On the debit side of the Appropriation Account', means: 'The debit side of the Appropriation Account shows how the owners divide the profit.' },
    credit: { label: 'On the credit side of the Appropriation Account', means: 'The credit side holds the net profit and what partners owe to the firm for the year.' },
    neither: { label: 'In neither of the two accounts', means: 'Money that partners put in or take out is neither an expense nor a share of profit.' },
  },
  ask: 'Where is this item entered?',
  conventions: ['The deed allows every item named, and makes none of the payments to partners as owners a charge against profit.'],
  hints: ['Is it paid to an outsider, to a partner as an owner, or to a partner as a lender or landlord?'],
  items: [
    item('Interest on a loan that a partner gave to the firm.', 'charge', 'debit', 'The partner is a lender here.'),
    item('Rent for a godown that belongs to a partner.', 'charge', 'debit', 'The partner is a landlord here.'),
    item('Commission of a manager who is not a partner.', 'charge', 'debit', 'The manager is an employee.'),
    item('Interest on the firm’s bank overdraft.', 'charge', 'debit', 'It is paid to an outsider.'),
    item('Salary of a partner who looks after the shop.', 'debit', 'charge', 'It divides the profit among the owners.'),
    item('Interest on the capital of the partners.', 'debit', 'charge', 'It rewards the owners for capital, out of the profit.'),
    item('Commission of a partner on the net profit.', 'debit', 'charge', 'It goes to an owner as an owner.'),
    item('A transfer to general reserve.', 'debit', 'neither', 'A part of the profit is kept in the firm.'),
    item('Interest charged to partners on their drawings.', 'credit', 'debit', 'The partners owe it to the firm.'),
    item('The net profit of the year, brought from the Profit and Loss Account.', 'credit', 'charge', 'It is the amount to be appropriated.'),
    item('Cash that a partner drew for household expenses.', 'neither', 'charge', 'It is debited to the partner’s own account.'),
    item('Further capital brought in by a partner.', 'neither', 'credit', 'It is credited to the partner’s Capital Account.'),
    item('Repayment of a loan that a partner had given.', 'neither', 'charge', 'It clears a debt of the firm; only the interest is an expense.'),
  ],
});

// ---------------------------------------------------------------- c3: fixed or fluctuating

const accounts = classifyTemplate<'capital' | 'dr' | 'cr' | 'other'>({
  id: 'A42.account-when-capitals-are-fixed',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    capital: { label: 'The partner’s Capital Account', means: 'Under the fixed method the Capital Account changes only when capital is brought in or withdrawn for good.' },
    cr: { label: 'The Current Account, on the credit side', means: 'The credit side of the Current Account takes what the year adds to the partner’s claim.' },
    dr: { label: 'The Current Account, on the debit side', means: 'The debit side of the Current Account takes what lowers the partner’s claim.' },
    other: { label: 'The partner’s Loan Account', means: 'Money lent to the firm, and interest on it that is still due, are kept apart from the ownership accounts.' },
  },
  ask: 'The firm keeps fixed capitals. In which account of the partner is this entered?',
  conventions: ['Interest due on a partner’s loan is added to the loan until it is paid.'],
  hints: ['Is it lasting capital, a matter of the year, or a loan?'],
  items: [
    item('Further capital brought in at the start of the year.', 'capital', 'cr', 'It raises the lasting capital.'),
    item('A part of the capital taken back for good, with the consent of all.', 'capital', 'dr', 'It lowers the lasting capital, unlike drawings.'),
    item('A car that a new partner contributes as capital.', 'capital', 'cr', 'Capital may come in as an asset.'),
    item('Interest on capital for the year.', 'cr', 'capital', 'It is a matter of the year, though it is worked out on the capital.'),
    item('Share of the profit of the year.', 'cr', 'capital', 'The fixed capital does not move with profits.'),
    item('Salary due to the partner under the deed.', 'cr', 'other', 'It is added to what the firm owes the partner for the year.'),
    item('Drawings in cash during the year.', 'dr', 'capital', 'Drawings in expectation of profit do not touch the fixed capital.'),
    item('Goods taken from the shop for the household.', 'dr', 'capital', 'They are drawings too.'),
    item('Interest on drawings.', 'dr', 'cr', 'The partner owes it to the firm.'),
    item('Share of the loss of the year.', 'dr', 'capital', 'The fixed capital does not move with losses.'),
    item('Money lent to the firm for one year at 9%.', 'other', 'capital', 'It has to be repaid, and it is not capital.'),
    item('Interest that is due and unpaid on money lent to the firm.', 'other', 'cr', 'It belongs with the loan.'),
  ],
});

// ---------------------------------------------------------------- c4: how long the money was out

const months = matchTemplate({
  id: 'A42.match-drawings-and-months',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'A partner draws equal sums through the year, and interest on drawings is counted by months. Match each habit with the average time for which the drawings are out by the year end.',
  heads: ['Drawings', 'Average time'],
  pairs: [
    ['On the first day of each month', '6½ months'],
    ['In the middle of each month', '6 months'],
    ['On the last day of each month', '5½ months'],
    ['On the first day of each quarter', '7½ months'],
    ['On the last day of each quarter', '4½ months'],
    ['On the first day of each half-year', '9 months'],
    ['On the last day of each half-year', '3 months'],
  ],
  hints: ['Add the time of the first drawing to that of the last, and halve it.'],
});

// ---------------------------------------------------------------- c5 and c6

const GUARANTEE: Fact[] = [
  fact('A partner with a guaranteed minimum still takes the larger share in a good year.', 'A partner with a guaranteed minimum never takes more than the minimum.', 'The promise sets a floor and not a ceiling.'),
  fact('The shortfall of a guarantee is borne by those who gave the promise.', 'The shortfall of a guarantee is borne by all partners, the protected one included.', 'A partner cannot pay for a promise made to that same partner.'),
  fact('The firm’s total profit is not changed by a guarantee among partners.', 'The firm’s total profit falls by the shortfall of a guarantee among partners.', 'One partner receives what others give up.'),
  fact('If one partner alone gave a guarantee, the other partners keep their full shares.', 'If one partner alone gave a guarantee, the other partners still bear a part of it.', 'Only the partner who made the promise is bound by it.'),
  fact('If the firm guarantees a share and says no more, the others bear a shortfall in their own ratio.', 'If the firm guarantees a share and says no more, the others bear a shortfall equally.', 'It lowers their shares of profit, so it follows the ratio in which they share between themselves.'),
  fact('Fees that a partner promised to earn, and did not, are charged to that partner.', 'Fees that a partner promised to earn, and did not, are written off by the firm.', 'The partner guaranteed them to the firm, so the firm’s profit is made good.'),
];
const PAST: Fact[] = [
  fact('A past error in sharing profit can be put right by one entry between partners.', 'A past error in sharing profit can be put right only by opening the old accounts.', 'The total profit was right, so only the partners’ accounts have to change.'),
  fact('In a past adjustment, a partner who received too little is credited.', 'In a past adjustment, a partner who received too little is debited.', 'The credit raises what the firm owes that partner.'),
  fact('With fixed capitals, past adjustments go through the current accounts.', 'With fixed capitals, past adjustments go through the capital accounts.', 'They concern the profits of past years and not lasting capital.'),
  fact('The debits of a past adjustment equal its credits.', 'The debits of a past adjustment equal the profit shared wrongly.', 'What some partners received too much is what the others lack.'),
];

const trueGuarantee = factTemplate({
  id: 'A42.true-guarantee-and-past-years', conceptId: 'c5', difficulty: 'medium', about: 'guarantees and past adjustments', facts: [...GUARANTEE, ...PAST],
  hints: ['Neither of them changes the total profit of the firm.'],
});

const OMITTED = 'Interest on capital that the deed allows was left out, and the whole profit was shared.';
const scenes = sceneTemplate({
  id: 'A42.who-is-debited-for-a-past-error',
  conceptId: 'c6',
  difficulty: 'medium',
  conventions: ['Capitals are fixed. The profit of the year was large enough for every item.'],
  hints: ['Who received more than the deed gives?', 'Compare the share in the omitted item with the share in the profit.'],
  scenes: [
    {
      stem: `Asha and Bala have capitals in the ratio 3:1 and share profits equally. ${OMITTED} How is it put right?`,
      correct: 'Debit Bala and credit Asha',
      wrong: [err('Debit Asha and credit Bala', 'Turned the entry round.', 'Asha has three quarters of the interest but got only half of the money as profit.', true), err('Debit the firm’s profit and credit both partners', 'Gave the interest out of the profit of this year.', 'The money was already given to the partners as profit.'), err('No entry, as capitals are not part of profit', 'Thought that the ratio of capitals does not matter.', 'Interest would have been shared 3:1, and the profit was shared equally.')],
      why: 'Asha should have had 3/4 of the interest, and received 1/2 of it as profit. Bala received the excess and is debited.',
    },
    {
      stem: `Gopal and Hema have equal capitals and share profits equally. ${OMITTED} How is it put right?`,
      correct: 'No entry is needed, as nothing would change',
      wrong: [err('Credit both partners with the interest', 'Gave the interest a second time.', 'The money has already gone out as profit, half to each.', true), err('Debit Hema and credit Gopal', 'Looked for a partner who had lost.', 'Interest and profit are both shared equally here.'), err('Debit Gopal and credit Hema', 'Looked for a partner who had lost.', 'Interest and profit are both shared equally here.')],
      why: 'Each partner should have had half of the interest and received half of the same amount as profit.',
    },
    {
      stem: 'Irfan and Jaya share profits 3:2. A salary due to Jaya under the deed was left out, and the whole profit was shared. How is it put right?',
      correct: 'Debit Irfan and credit Jaya with 3/5 of it',
      wrong: [err('Debit Irfan and credit Jaya with all of it', 'Forgot what Jaya had received.', 'Jaya already got 2/5 of the salary as a share of profit.', true), err('Debit Jaya and credit Irfan with 2/5 of it', 'Turned the entry round.', 'Jaya received too little.'), err('Debit Irfan and credit Jaya with 2/5 of it', 'Took the part that Jaya had received.', 'What Jaya still lacks is the part that Irfan received, 3/5.')],
      why: 'Irfan received 3/5 of the salary as profit, which should have gone to Jaya.',
    },
    {
      stem: 'Kiran and Latha share profits 2:1. Interest on their drawings, the same amount for each, was never charged. How is it put right?',
      correct: 'Debit Latha and credit Kiran',
      wrong: [err('Debit both partners with the interest', 'Stopped at the charge.', 'The interest would have come back to them as profit.', true), err('Debit Kiran and credit Latha', 'Turned the entry round.', 'Kiran would have paid one half and got back two thirds.'), err('No entry, as both pay the same amount', 'Overlooked the ratio of profits.', 'They pay equally but share the gain 2:1.')],
      why: 'Each would have paid half of the interest. Kiran would have got back 2/3 of it and Latha 1/3, so Latha gained by the omission.',
    },
    {
      stem: 'Mohan, Nisha and Omkar agreed to share profits 2:2:1. The profit was shared equally. How is it put right?',
      correct: 'Debit Omkar, and credit Mohan and Nisha',
      wrong: [err('Debit Mohan and Nisha, and credit Omkar', 'Turned the entry round.', 'Omkar received 1/3 instead of 1/5, which is too much.', true), err('Debit Mohan, and credit Nisha and Omkar', 'Did not work out the shares.', 'Mohan received 1/3 instead of 2/5, which is too little.'), err('Debit Nisha, and credit Mohan and Omkar', 'Did not work out the shares.', 'Nisha received 1/3 instead of 2/5, which is too little.')],
      why: 'Omkar received 1/3 and should have had 1/5. Mohan and Nisha received 1/3 each and should have had 2/5.',
    },
    {
      stem: 'Priya and Rahul have capitals in the ratio 2:1 and share profits 2:1. Interest on capital was allowed at 8% in place of 10%. How is it put right?',
      correct: 'No entry is needed, as the two ratios agree',
      wrong: [err('Debit Rahul and credit Priya', 'Took the partner with the larger capital for the loser.', 'Priya lacks 2/3 of the interest but got 2/3 of it as profit.', true), err('Debit Priya and credit Rahul', 'Took the partner with the smaller capital for the loser.', 'Rahul lacks 1/3 of the interest but got 1/3 of it as profit.'), err('Credit both partners with the missing 2%', 'Gave the interest a second time.', 'That money has already been shared as profit.')],
      why: 'What was missing as interest was received as profit in the same proportion.',
    },
    {
      stem: 'Sonal and Tarun share profits equally. Sonal had promised the firm fees of a certain amount and earned less, but the shortfall was never charged. How is it put right?',
      correct: 'Debit Sonal and credit Tarun with half of it',
      wrong: [err('Debit Sonal and credit Tarun with all of it', 'Forgot that Sonal shares the added profit.', 'The shortfall raises the profit, and half of it is Sonal’s own.', true), err('Debit Tarun and credit Sonal with half of it', 'Turned the entry round.', 'Sonal gave the promise and has to pay.'), err('Debit both partners with half of it each', 'Took it as a loss of the firm.', 'Sonal guaranteed the fees to the firm.')],
      why: 'Sonal pays the whole shortfall in and gets half of it back as profit. Tarun lacks the other half.',
    },
    {
      stem: 'Uma and Vinod agreed to share profits 3:2 from 1 April, but the profit of the year was shared in their old ratio of 1:1. How is it put right?',
      correct: 'Debit Vinod and credit Uma',
      wrong: [err('Debit Uma and credit Vinod', 'Turned the entry round.', 'Uma received 1/2 and should have had 3/5.', true), err('No entry, as the new ratio starts next year', 'Moved the date of the change.', 'The new ratio was agreed from 1 April, so it covers this year.'), err('Credit both partners with the difference', 'Forgot the other side of the entry.', 'What one partner lacks, the other has received.')],
      why: 'Uma should have had 3/5 of the profit in place of 1/2, and Vinod 2/5 in place of 1/2.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueSilent, threeRules, place, accounts, months, trueGuarantee, scenes].map((t) => twoMarks(t)), tfSilent];

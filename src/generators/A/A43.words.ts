/** A43 word templates: who gives up a share, how goodwill is found and recorded, and where the changes on an admission are entered. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A42.shared';

const methods = matchTemplate({
  id: 'A43.match-goodwill-methods',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each way of valuing goodwill with what it does.',
  heads: ['Method', 'What it does'],
  pairs: [
    ['Average profit', 'Multiplies a usual year’s profit by the agreed number of years'],
    ['Weighted average profit', 'Lets the later years count for more than the earlier ones'],
    ['Super profit', 'Multiplies the profit above the normal return by a number of years'],
    ['Annuity', 'Takes the present value of the extra profits of some years'],
    ['Capitalisation of average profit', 'Compares the capital that a profit deserves with the net assets'],
    ['Capitalisation of super profit', 'Divides the extra profit by the normal rate of return'],
  ],
  hints: ['Ask what is multiplied, or what is divided: the whole profit, or only the extra part?'],
});

const PREMIUM: Fact[] = [
  fact('A premium for goodwill is credited to the partners who give up a share.', 'A premium for goodwill is credited to all partners, the newcomer included.', 'It is the price of the share they give up.'),
  fact('Goodwill that a firm has built up itself is not brought into its books.', 'Goodwill that a firm has built up itself is entered as an asset on every admission.', 'AS 26 does not let a firm record goodwill made by itself, as no price was paid for it.'),
  fact('A premium paid privately to the old partners is not entered in the books of the firm.', 'A premium paid privately to the old partners is credited to the general reserve of the firm.', 'The money never comes into the firm.'),
  fact('Old goodwill in the books is written off among the old partners in their old ratio.', 'Old goodwill in the books is written off among all partners in the new ratio.', 'It was recorded while the old partners shared in the old ratio.'),
  fact('A premium that the old partners take out again leaves the cash of the firm unchanged.', 'A premium that the old partners take out again lowers the cash that the firm had before.', 'The same money comes in and goes out.'),
  fact('An old partner who gains a share on an admission is debited for goodwill.', 'An old partner who gains a share on an admission is credited for goodwill.', 'That partner buys a share, just as the newcomer does.'),
  fact('If the newcomer brings no premium, the newcomer’s account is debited with the share of goodwill.', 'If the newcomer brings no premium, the old partners lose their claim to it.', 'The debt for the share bought is set against the newcomer’s capital or current account.'),
];
const VALUES: Fact[] = [
  fact('Reserves built up before an admission belong to the old partners in their old ratio.', 'Reserves built up before an admission belong to all partners in the new ratio.', 'They are profits earned before the newcomer joined.'),
  fact('An old debit balance of profit and loss is charged to the old partners only.', 'An old debit balance of profit and loss is charged to all partners in the new ratio.', 'The loss was made before the newcomer joined.'),
  fact('A profit on revaluation goes to the old partners in their old ratio.', 'A profit on revaluation goes to the old partners in their sacrificing ratio.', 'The values rose while the old ratio held.'),
  fact('After a memorandum revaluation the assets stay in the books at their old values.', 'After a memorandum revaluation the assets appear in the books at their new values.', 'The changes are entered in the partners’ accounts and written back in the new ratio.'),
  fact('A debt that was never recorded lowers the profit on revaluation.', 'A debt that was never recorded raises the profit on revaluation.', 'It has to be met by the old partners, in whose time it arose.'),
];

const trueGoodwill = factTemplate({
  id: 'A43.true-about-premium-and-goodwill', conceptId: 'c3', difficulty: 'easy', about: 'goodwill when a partner is admitted', facts: PREMIUM,
  hints: ['A premium is a price. Who sells a share, and who buys one?'],
});
const statements = statementsTemplate({
  id: 'A43.three-statements-on-an-admission', conceptId: 'c5', difficulty: 'complex', about: 'the admission of a partner', facts: [...VALUES, ...PREMIUM.slice(1, 6)],
  hints: ['What arose before the admission belongs to the old partners in the old ratio.'],
});

const places = classifyTemplate<'dr' | 'cr' | 'old' | 'new'>({
  id: 'A43.where-is-it-entered-on-admission',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    dr: { label: 'Revaluation Account, debit side', means: 'The debit side of the Revaluation Account takes the losses in value.' },
    cr: { label: 'Revaluation Account, credit side', means: 'The credit side of the Revaluation Account takes the gains in value.' },
    old: { label: 'Capital accounts of the old partners', means: 'Items go straight to the old partners when they already hold a balance or a price for them.' },
    new: { label: 'Capital account of the new partner', means: 'The account of the new partner takes what that partner puts into the firm as capital.' },
  },
  ask: 'A partner is admitted, and the books are brought to the new values. Where is the other side of this item entered?',
  conventions: ['No memorandum account is used, and goodwill is not kept in the books.'],
  hints: ['Is it a change in value, an old balance of the partners, or something that the newcomer brings?'],
  items: [
    item('A fall in the value of machinery.', 'dr', 'cr', 'The asset is worth less than the books say.'),
    item('A larger provision for doubtful debts.', 'dr', 'cr', 'Less is expected from the debtors.'),
    item('A bill for electricity that was never recorded.', 'dr', 'old', 'A new debt appears.'),
    item('An increase in the amount owed to creditors.', 'dr', 'cr', 'The firm owes more than the books say.'),
    item('A rise in the value of land.', 'cr', 'old', 'The asset is worth more than the books say.'),
    item('Investments that had been left out of the books.', 'cr', 'new', 'An asset of the firm appears.'),
    item('A creditor who will not claim the debt any more.', 'cr', 'dr', 'The firm owes less.'),
    item('The balance of the general reserve.', 'old', 'cr', 'It is past profit, already in the books at the right amount.'),
    item('A debit balance of the Profit and Loss Account.', 'old', 'dr', 'It is an old loss, and not a change in value.'),
    item('Premium for goodwill that the newcomer pays into the firm.', 'old', 'new', 'It is the price of the shares given up.'),
    item('A delivery van that the newcomer brings as capital.', 'new', 'cr', 'It is a contribution, and not a gain of the firm.'),
    item('Cash that the newcomer brings as capital.', 'new', 'old', 'It is the claim of the newcomer alone.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A43.how-is-the-premium-recorded',
  conceptId: 'c3',
  difficulty: 'medium',
  conventions: ['No goodwill is kept in the books after the change. Capitals fluctuate. The old partners keep their old ratio between themselves unless the question says otherwise.'],
  hints: ['Did money come into the firm? Did it leave again?', 'Who gives up a share, and who gains one?'],
  scenes: [
    {
      stem: 'Charu joins Asha and Bala and pays them the premium for goodwill directly, outside the firm. What is entered in the books of the firm for the premium?',
      correct: 'Nothing is entered',
      wrong: [err('Bank is debited and the old partners credited', 'Recorded money that never reached the firm.', 'The payment was made between the partners themselves.', true), err('Charu is debited and the old partners credited', 'Adjusted through the capitals what was already paid.', 'Charu has settled the premium, so nothing is owed for it.'), err('Goodwill is debited and Charu credited', 'Brought goodwill into the books.', 'The firm bought nothing, and Charu contributed nothing to it by this payment.')],
      why: 'The money passed from one partner to the others and never belonged to the firm.',
    },
    {
      stem: 'Farhan is admitted by Deepa and Eshan. Farhan brings the premium in cash, and it stays in the business. Which entry follows the receipt of the money?',
      correct: 'Debit Premium for Goodwill; credit Deepa and Eshan',
      wrong: [err('Debit Premium for Goodwill; credit Farhan', 'Treated the premium as capital of the newcomer.', 'The premium pays the old partners for the share given up.', true), err('Debit Goodwill; credit Deepa and Eshan', 'Brought goodwill into the books as an asset.', 'The money is the asset; it is credited to those who gave up a share.'), err('Debit Deepa and Eshan; credit Bank', 'Recorded a withdrawal.', 'The money stays in the business.')],
      why: 'The premium received is transferred to the partners who give up a share, in the sacrificing ratio.',
    },
    {
      stem: 'Irfan is admitted by Gopal and Hema but cannot bring the share of goodwill. What is entered?',
      correct: 'Debit Irfan; credit Gopal and Hema',
      wrong: [err('Debit Goodwill; credit Gopal and Hema', 'Raised goodwill in the books for its full value.', 'Goodwill is not kept in the books, so the share is settled between the partners.', true), err('Debit Gopal and Hema; credit Irfan', 'Turned the entry round.', 'Irfan is the one who receives a share.'), err('Nothing, as no money was paid', 'Left the old partners without payment.', 'They give up a share, and the debt of Irfan is recorded.')],
      why: 'Irfan owes the price of the share. It is set against the account of Irfan and credited to those who gave up the share.',
    },
    {
      stem: 'Latha is admitted by Jaya and Kiran and brings two thirds of the premium due. How is the missing third treated?',
      correct: 'It is debited to Latha, and credited like the rest',
      wrong: [err('It is left out, and the old partners get less', 'Gave up a part of the price.', 'The old partners give up the full share, so they are paid in full.', true), err('It is debited to Goodwill, and credited to Latha', 'Raised an asset and credited the debtor.', 'Latha owes the missing part.'), err('It is debited to the old partners in their old ratio', 'Charged those who should receive it.', 'They are to be credited with the full premium.')],
      why: 'What Latha does not pay in cash is owed by Latha. The old partners are credited with the whole premium.',
    },
    {
      stem: 'Omkar joins Mohan and Nisha. The old partners draw half of the premium that Omkar brought. Which entry records the drawing?',
      correct: 'Debit Mohan and Nisha; credit Bank',
      wrong: [err('Debit Premium for Goodwill; credit Bank', 'Took the drawing out of the premium account.', 'The premium was already credited to the two partners; now they draw from their own accounts.', true), err('Debit Omkar; credit Bank', 'Charged the newcomer.', 'The old partners take the money.'), err('Debit Bank; credit Mohan and Nisha', 'Turned the entry round.', 'Money leaves the firm.')],
      why: 'The premium was credited to the old partners. What they take out is debited to them.',
    },
    {
      stem: 'Priya, Rahul and Sonal shared profits equally. When Tarun joins, Rahul keeps the old share, Sonal’s share becomes larger and Priya’s becomes smaller. Tarun pays a premium in cash. Who is debited for goodwill?',
      correct: 'Sonal',
      wrong: [err('Priya', 'Debited the partner who gives up a share.', 'Priya sells a part of the share, and is credited.', true), err('Rahul', 'Debited the partner whose share does not change.', 'Rahul neither gives up nor gains anything.'), err('No one, as only Tarun gains a share', 'Overlooked the old partner who gains.', 'Sonal’s share has grown too.')],
      why: 'Sonal gains a share as Tarun does, and has to pay for it. Priya alone is credited.',
    },
    {
      stem: 'Zoya joins Vinod and Yash. The profits have been no higher than normal, and all agree that the firm has no goodwill. Zoya brings only capital. What is entered for goodwill?',
      correct: 'Nothing, as there is nothing to pay for',
      wrong: [err('Zoya is debited with a share of the capital', 'Looked for a premium where there is none.', 'Without super profit no one pays for joining.', true), err('The old partners are debited in their old ratio', 'Wrote off goodwill that is not in the books.', 'There is no goodwill to write off.'), err('The capital of Zoya is shared by the old partners', 'Mixed up capital and premium.', 'The capital brought in belongs to Zoya.')],
      why: 'A premium pays for profits above the normal. Where there are none, the newcomer brings only capital.',
    },
    {
      stem: 'Deepa and Farhan have goodwill in their books, bought with an earlier business. Hema now joins, and the partners want no goodwill in the books any more. What is entered for the old goodwill?',
      correct: 'Debit Deepa and Farhan; credit Goodwill',
      wrong: [err('Debit Deepa, Farhan and Hema; credit Goodwill', 'Charged a part of it to the newcomer.', 'The old goodwill was an asset of the two old partners only.', true), err('Debit Goodwill; credit Deepa and Farhan', 'Raised goodwill instead of writing it off.', 'An asset that leaves the books is credited.'), err('Debit Hema; credit Goodwill', 'Charged all of it to the newcomer.', 'Hema pays for a share by the premium, and not by this entry.')],
      why: 'The asset is taken out of the books at the cost of those who owned it, in their old ratio.',
    },
  ],
});

const HIDDEN: Fact[] = [
  fact('Hidden goodwill is found from the capital that the newcomer brings for a share.', 'Hidden goodwill is found from the profits of the last three years.', 'If one share is worth so much, the whole firm can be worked out from it.'),
  fact('To find hidden goodwill, the newcomer’s capital is counted among the capitals of the firm.', 'To find hidden goodwill, the newcomer’s capital is left out of the capitals of the firm.', 'The value found for the whole firm includes what the newcomer brings.'),
  fact('For hidden goodwill, reserves are first added to the capitals of the old partners.', 'For hidden goodwill, reserves in the balance sheet are left out of account.', 'The reserves belong to the old partners, though they are not yet in their capitals.'),
  fact('There is no hidden goodwill if the newcomer’s capital is only in proportion to the others.', 'There is hidden goodwill whenever a newcomer brings capital.', 'Goodwill shows only when the new capital points to more than the capitals that are there.'),
  fact('When capitals follow the new ratio, a partner with too little capital brings in cash or is debited in the current account.', 'When capitals follow the new ratio, a partner with too little capital has to accept a smaller share of profit.', 'The capital is fitted to the ratio, and not the ratio to the capital.'),
];
const tfHidden = tfTemplate({ id: 'A43.tf-hidden-goodwill', conceptId: 'c4', difficulty: 'easy', facts: HIDDEN, hints: ['What does the price of one share say about the whole firm?'] });

export const wordTemplates: Template[] = [...[methods, trueGoodwill, places, scenes, statements].map((t) => twoMarks(t)), twoMarks(tfHidden)];

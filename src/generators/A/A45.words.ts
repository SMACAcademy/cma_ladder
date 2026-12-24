/** A45 word templates: the rights of the estate, the entries after a death, and the ways of recording a joint life policy. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A42.shared';

const ESTATE: Fact[] = [
  fact('The estate of a deceased partner has a share in the profit up to the date of death.', 'The estate of a deceased partner has a share in the profit of the whole year of the death.', 'With the death the person stops being a partner.'),
  fact('The death of a partner dissolves the firm unless the partners have agreed to go on.', 'The death of a partner dissolves the firm, whatever the partners have agreed.', 'Section 42 leaves the point to the contract between the partners.'),
  fact('If the firm goes on, the estate is not liable for acts of the firm after the death.', 'If the firm goes on, the estate is liable for its acts until public notice of the death is given.', 'Section 35 frees the estate from later acts. Public notice is needed for a retirement, and not for a death.'),
  fact('The profit up to a death may be estimated before the accounts of the year are ready.', 'The profit up to a death can only be found when the accounts of the year are ready.', 'Partners can agree on a basis, such as time or sales, so that the claim is settled early.'),
  fact('A reserve in the books on the date of death belongs to all partners in the old ratio.', 'A reserve in the books on the date of death belongs to the survivors alone.', 'It is profit that was kept back while all of them were partners.'),
  fact('Section 37 covers the unpaid share of a deceased partner as well.', 'Section 37 covers a retired partner only, and not the estate of a deceased one.', 'It speaks of every partner who has died or has left the firm in another way.'),
  fact('The survivors pay for the deceased partner’s goodwill in the ratio in which they gain.', 'The survivors pay for the deceased partner’s goodwill equally, whatever they gain.', 'Each of them pays for the part of the share that is taken over.'),
];
const POLICY: Fact[] = [
  fact('The money from a joint life policy of the firm belongs to all partners in the old ratio.', 'The money from a joint life policy of the firm belongs to the estate of the deceased partner alone.', 'The firm took out the policy and paid the premiums.'),
  fact('A joint life policy pays the full sum assured on the first death among the partners.', 'A joint life policy pays only the deceased partner’s share of the sum assured.', 'It is one policy on several lives, and it matures when one of them ends.'),
  fact('The surrender value is what the insurer pays if the policy is given up early.', 'The surrender value is what the insurer pays when a partner dies.', 'On a death the sum assured is due, which is much larger.'),
  fact('If the premiums were charged to profit, the policy is not among the assets in the books.', 'If the premiums were charged to profit, the policy stands among the assets at the sum of the premiums.', 'A cost that has been charged to profit leaves no asset behind.'),
  fact('Under the surrender value method, the premium less the rise in value is charged to profit.', 'Under the surrender value method, the whole premium is charged to profit every year.', 'The part of the premium that adds to the value of the policy stays in the policy account.'),
  fact('Under the reserve method, an amount equal to the premium is set aside out of profit.', 'Under the reserve method, an amount equal to the surrender value is set aside out of profit every year.', 'It is an appropriation, credited to the Joint Life Policy Reserve.'),
  fact('On a retirement, a joint life policy counts at its surrender value.', 'On a retirement, a joint life policy counts at the sum assured.', 'Nobody has died, so the insurer does not have to pay yet.'),
];

const trueEstate = factTemplate({
  id: 'A45.true-about-the-estate', conceptId: 'c1', difficulty: 'easy', about: 'the death of a partner', facts: ESTATE,
  hints: ['Up to the day of the death the person is a partner. After it the estate is a creditor.'],
});
const tfPolicy = tfTemplate({ id: 'A45.tf-joint-life-policy', conceptId: 'c5', difficulty: 'easy', facts: POLICY, hints: ['Who paid for the policy, and has the event happened that it insures?'] });
const three = statementsTemplate({
  id: 'A45.three-statements-on-death-and-policy', conceptId: 'c5', difficulty: 'complex', about: 'the death of a partner and joint life policies', facts: [...POLICY, ...ESTATE],
  hints: ['Take the statements one by one. Compare each with the entry that it would lead to.'],
});

const methods = matchTemplate({
  id: 'A45.match-policy-accounts',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each account with what is entered in it for a joint life policy.',
  heads: ['Account', 'What is entered'],
  pairs: [
    ['Profit and Loss Account, policy not kept as an asset', 'The whole premium of the year'],
    ['Profit and Loss Account, surrender value method', 'The premium less the rise in the surrender value'],
    ['Profit and Loss Appropriation Account, reserve method', 'An amount equal to the premium, set aside'],
    ['Joint Life Policy Reserve, balance at the year end', 'A credit equal to the policy’s value among the assets'],
    ['Joint Life Policy Account, on a death', 'The sum assured, on the credit side'],
    ['Capital accounts, on a death', 'The balance of the policy account, in the old ratio'],
  ],
  hints: ['Two of the three methods keep the policy among the assets. Only one of these also has a reserve.'],
});

const value = classifyTemplate<'sum' | 'sv' | 'prem' | 'none'>({
  id: 'A45.amount-that-counts-for-the-policy',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    sum: { label: 'The sum assured', means: 'It becomes due on the first death, or at the end of the policy.' },
    sv: { label: 'The surrender value', means: 'It is the worth of a policy that still runs.' },
    prem: { label: 'The premium of the year', means: 'It is the yearly price of the policy, paid by the firm.' },
    none: { label: 'No amount, as nothing is entered', means: 'It is right only where no value moves in the books.' },
  },
  ask: 'Which amount is entered in the books of the firm for this?',
  conventions: ['The firm has a joint life policy on the lives of all partners.'],
  hints: ['Has a partner died? If not, what is the policy worth now, and is this worth in the books already?'],
  items: [
    item('A partner dies, and the claim against the insurer is entered.', 'sum', 'sv', 'The death is the event that is insured.'),
    item('The policy reaches its last day with all partners alive, and the insurer pays.', 'sum', 'sv', 'A policy that has run its full time is paid in full.'),
    item('A partner retires. The premiums were charged to profit, and the value of the policy is now adjusted between the partners.', 'sv', 'sum', 'The policy still runs, and its worth is not in the books.'),
    item('A partner is admitted. The premiums were charged to profit, and the old partners are to be credited with the worth of the policy.', 'sv', 'none', 'The old partners paid for this value through lower profits.'),
    item('The firm gives the policy up while all partners are alive, and the insurer pays.', 'sv', 'sum', 'This is the amount paid for a policy that is ended early.'),
    item('The balance of the policy account at the year end under the reserve method.', 'sv', 'prem', 'Both the policy and the reserve are kept at the worth of the policy.'),
    item('The yearly charge to profit in a firm that does not keep the policy as an asset.', 'prem', 'sv', 'The whole cost of the year is an expense.'),
    item('The yearly appropriation to the Joint Life Policy Reserve.', 'prem', 'sv', 'As much is set aside as was paid to the insurer.'),
    item('The payment to the insurer in April, debited to the policy account.', 'prem', 'none', 'Money leaves the bank for the policy.'),
    item('At the year end the surrender value has gone up. The firm does not keep the policy as an asset.', 'none', 'sv', 'The policy is not in the books, so a change in its worth is not entered.'),
    item('A partner retires. The policy goes on and is in the books at its present surrender value, without a reserve.', 'none', 'sv', 'The value is already part of the net assets, and so of the capitals.'),
    item('One of the partners pays privately for an extra policy on the own life, for the own family.', 'none', 'prem', 'The policy does not belong to the firm.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A45.entries-after-a-death',
  conceptId: 'c4',
  difficulty: 'medium',
  conventions: ['Capitals fluctuate. All payments go through the bank, and goodwill is not kept in the books.'],
  hints: ['Which claim changes, and is the profit of the year already known?'],
  scenes: [
    {
      stem: 'Asha dies on 31 July 2026. The share in the profit since 1 April is estimated and credited at once. Which account is debited?',
      correct: 'Profit and Loss Suspense Account',
      wrong: [err('Bank Account', 'Took the estimate for a payment.', 'No money moves with this entry.', true), err('General Reserve Account', 'Used profit of earlier years.', 'The profit in question belongs to the year of the death.'), err('Executor’s Account', 'Debited the one who receives.', 'The estate gets the share, so this side is credited.')],
      why: 'The accounts of the year are not closed yet. The estimate waits in a suspense account until they are.',
    },
    {
      stem: 'All entries up to the death of Bala have been made, and the capital account shows a credit balance. What is entered next?',
      correct: 'Debit Bala’s Capital; credit Bala’s Executor',
      wrong: [err('Debit Bala’s Executor; credit Bala’s Capital', 'Turned the entry round.', 'The capital account is closed, and the claim of the executor is opened with a credit.', true), err('Debit Bala’s Capital; credit the survivors’ Capital', 'Gave the claim to the survivors.', 'It belongs to the estate of Bala.'), err('Nothing until the firm has the money to pay', 'Waited for the payment.', 'The claim exists from the day of the death.')],
      why: 'The executor represents the estate, which is now a creditor of the firm.',
    },
    {
      stem: 'Charu dies. The firm has a joint life policy whose premiums were charged to profit. The insurer accepts the claim but has not paid yet. What is entered?',
      correct: 'Debit Policy Money Receivable; credit all partners’ Capital',
      wrong: [err('Debit Policy Money Receivable; credit Charu’s Executor', 'Gave the whole money to the estate.', 'The policy belongs to the firm, so every partner has a share.', true), err('Debit Policy Money Receivable; credit Profit and Loss', 'Treated the money as income of the year.', 'It is credited to the partners directly, in the old ratio, with Charu among them.'), err('Nothing until the insurer pays', 'Waited for the money.', 'The claim has been accepted, so it is an asset of the firm.')],
      why: 'The insurer owes the sum assured, and it belongs to all partners in the old ratio.',
    },
    {
      stem: 'A part of the claim of Deepa’s executor is still unpaid at the year end, and interest on it is due. What is entered for the interest?',
      correct: 'Debit Interest; credit Deepa’s Executor',
      wrong: [err('Debit Profit and Loss Appropriation; credit Deepa’s Executor', 'Treated the interest as a division of profit.', 'The estate is a creditor, so the interest is an expense.', true), err('Debit Deepa’s Executor; credit Interest', 'Turned the entry round.', 'The firm owes the interest to the estate.'), err('Debit Interest; credit Deepa’s Capital', 'Used an account that has been closed.', 'The claim stands in the executor’s account.')],
      why: 'The interest is an expense of the firm and adds to what it owes to the executor.',
    },
    {
      stem: 'Eshan dies on 31 August 2026. For the months since 1 April a loss is estimated. What is entered for the share of Eshan?',
      correct: 'Debit Eshan’s Capital; credit Profit and Loss Suspense',
      wrong: [err('Debit Profit and Loss Suspense; credit Eshan’s Capital', 'Made the entry for a profit.', 'A loss lowers the claim of the estate.', true), err('Nothing, as an estate does not bear losses', 'Freed the estate from the loss.', 'Eshan was a partner in these months and shares their loss.'), err('Debit Eshan’s Capital; credit Bank', 'Recorded a payment.', 'No money moves with this entry.')],
      why: 'Up to the death Eshan shares losses as well as profits.',
    },
    {
      stem: 'The share of a deceased partner in the profit up to the death was debited to Profit and Loss Suspense. At the year end the profit of the whole year is known and stands in the Appropriation Account. What is done with the suspense account?',
      correct: 'Debit Profit and Loss Appropriation; credit Suspense',
      wrong: [err('Debit the Executor; credit Suspense', 'Took the share back from the estate.', 'The estate keeps its share.', true), err('It is carried forward as an asset for good', 'Left the suspense account open.', 'It only had to wait for the profit of the year.'), err('Debit Bank; credit Suspense', 'Expected a payment.', 'Nobody pays this amount to the firm.')],
      why: 'The share given to the estate comes out of the profit of the year. The survivors divide the rest.',
    },
    {
      stem: 'Farhan, Gopal and Hema are partners with a general reserve in the books. Hema dies. What is entered for the reserve, if it is not kept?',
      correct: 'Debit General Reserve; credit all three partners’ Capital',
      wrong: [err('Debit General Reserve; credit Hema’s Capital', 'Gave the whole reserve to the estate.', 'Farhan and Gopal have a share in it too.', true), err('Debit General Reserve; credit Farhan’s and Gopal’s Capital', 'Left out the estate.', 'The profits were kept back while Hema was a partner.'), err('Debit all three partners’ Capital; credit General Reserve', 'Turned the entry round.', 'A reserve is a credit balance, so it is debited when it is divided.')],
      why: 'It is profit of earlier years and belongs to all three in the old ratio.',
    },
    {
      stem: 'Irfan has died. Jaya and Kiran go on, and the share of Irfan passes to them. What is entered for the share of Irfan in the goodwill?',
      correct: 'Debit Jaya and Kiran as they gain; credit Irfan’s Capital',
      wrong: [err('Debit Irfan’s Capital; credit Jaya and Kiran as they gain', 'Turned the entry round.', 'The estate gives up the share and is paid for it.', true), err('Debit Goodwill; credit Irfan’s Capital', 'Brought goodwill into the books.', 'No goodwill is kept in the books here.'), err('Nothing, as goodwill ends with the death', 'Overlooked the value of the business.', 'The firm goes on, and so do its extra profits.')],
      why: 'The survivors take over the share in the future profits and pay for it in the gaining ratio.',
    },
    {
      stem: 'The insurer pays the policy money, which was entered as due when Latha died. What is entered now?',
      correct: 'Debit Bank; credit Policy Money Receivable',
      wrong: [err('Debit Bank; credit all partners’ Capital', 'Credited the partners a second time.', 'They were credited when the claim was entered.', true), err('Debit Latha’s Executor; credit Bank', 'Mixed up the receipt with a payment.', 'The money comes in from the insurer.'), err('Debit Policy Money Receivable; credit Bank', 'Turned the entry round.', 'Money comes into the bank, and the claim ends.')],
      why: 'The claim against the insurer turns into money.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueEstate, methods, value, scenes, three].map((t) => twoMarks(t)), twoMarks(tfPolicy)];

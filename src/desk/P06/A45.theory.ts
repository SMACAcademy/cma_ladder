/** A45.d4: theory. The ways of recording a joint life policy or the claim of the estate, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Name three amounts, besides the balance of the Capital Account, that may be due to the estate of a partner who has died within the year, and say how each is found.',
    heading: 'What may be due to the estate',
    points: [
      { short: 'the share of the profit up to the death', point: '**Profit up to the death.** The profit since the last balance sheet is estimated by time or by sales. The share is credited, and Profit and Loss Suspense is debited.', guide: 'share of the profit since the last balance sheet, estimated by time or by sales' },
      { short: 'the share of the goodwill', point: '**Goodwill.** The goodwill of the firm is valued as the deed says. The old share of the partner is credited, and the survivors are debited in the gaining ratio.', guide: 'old share of the goodwill, paid by the survivors as they gain' },
      { short: 'the share of the policy money', point: '**Policy money.** If the firm has a joint life policy, the money above the value in the books is shared by all partners. The estate receives the old share of it.', guide: 'old share of the joint life policy money, less what is already in the books' },
      { short: 'the share of reserves and of the revaluation', point: '**Reserves and revaluation.** Reserves and the result of a revaluation arose before the death. They are shared by all partners in the old ratio.', guide: 'reserves and the result of the revaluation in the old ratio' },
      { short: 'interest on capital and salary up to the death', point: '**Interest on capital and salary.** If the deed gives them, they are due for the part of the year up to the death, and not for the whole year.', guide: 'interest on capital and salary, if agreed, up to the date of death' },
    ],
  },
  contrasts: [
    {
      ask: 'the basis of time and the basis of sales for the profit up to a death',
      points: [
        { point: '**Method.** By time, the profit of a usual year is taken for the part of the year that has passed. By sales, last year’s rate of profit on sales is applied to the sales up to the death.', guide: 'part of a year’s profit against rate of profit applied to the sales' },
        { point: '**Where it fits.** Time fits a business that earns evenly through the year. Sales fit a business with seasons, where an even spread would give a wrong share.', guide: 'even business against business with seasons' },
      ],
      watch: 'On the basis of sales, do not multiply by the months again.',
    },
    {
      ask: 'the surrender value and the sum assured of a joint life policy',
      points: [
        { point: '**Meaning.** The surrender value is what the insurer pays if the firm gives up the policy early. The sum assured is what it pays on the first death or at the end of the policy.', guide: 'payment for a policy given up early against payment on a death or at the end' },
        { point: '**Use.** The surrender value is used in the balance sheet and when partners join, retire or change their ratio. The sum assured is used when a partner has died.', guide: 'surrender value for the balance sheet and other changes, sum assured on a death' },
      ],
      watch: 'The surrender value is not deducted on a death if the policy is not in the books.',
    },
    {
      ask: 'the surrender value method and the reserve method for a joint life policy',
      points: [
        { point: '**Source of the premium.** Under the surrender value method, the part of the premium that adds no value is charged to profit. Under the reserve method, an amount equal to the premium is appropriated out of profit.', guide: 'charge of a part of the premium against appropriation of the whole of it' },
        { point: '**Balance sheet.** Both show the policy among the assets at surrender value. Only the reserve method also shows a Joint Life Policy Reserve of the same amount on the other side.', guide: 'policy alone against policy and an equal reserve' },
      ],
      watch: 'On a death the reserve is moved to the policy account before the balance is shared.',
    },
  ],
  claims: [
    {
      say: 'Our partner has died, so the money of the joint life policy goes to the family alone.',
      points: [
        { point: '**Whose policy it is.** The firm took out the policy and paid the premiums. The money therefore belongs to the firm, and so to all partners.', guide: 'the policy belongs to the firm, which paid the premiums' },
        { point: '**How it is shared.** All partners are credited in the old ratio. The estate receives the share of the partner who has died, and the survivors receive theirs.', guide: 'all partners share in the old ratio, the estate among them' },
      ],
    },
    {
      say: 'Our partner died in August. We close the books in March, so until then nothing can be said about the profit due to the estate.',
      points: [
        { point: '**An estimate is enough.** The share up to the death can be estimated at once, by time or by sales, as the deed says. The executor need not wait for the final accounts.', guide: 'the profit can be estimated at once by time or by sales' },
        { point: '**The entry.** Profit and Loss Suspense is debited and the partner is credited. At the year end the suspense account is closed against the profit of the year.', guide: 'Profit and Loss Suspense debited, and closed at the year end' },
      ],
    },
    {
      say: 'We have not paid the estate for a year and used its money in the business. Nothing was agreed, so nothing more than the old claim is due.',
      points: [
        { point: '**The rule.** Section 37 of the Partnership Act covers the estate of a deceased partner. If nothing else is agreed, more than the old claim is due for the time of waiting.', guide: 'section 37 covers the estate if nothing else is agreed' },
        { point: '**The choice.** The executor may choose interest at 6% a year on the unpaid amount, or the share of profit that comes from its use. The two are not added.', guide: 'choice between 6% a year and the profit from the use of the money' },
      ],
    },
  ],
  watch: 'Say how each amount is found. A bare list of names earns less.',
};

export const theoryUnit = unitsFor('A45')(4, 'Theory: the estate and the policy', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });

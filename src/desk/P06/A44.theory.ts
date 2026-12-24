/** A44.d4: theory. What is due to a partner who retires, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Name three amounts, besides the balance of the Capital Account, that are entered in the account of a partner who retires, and say on what basis each is found.',
    heading: 'Entries in the account of the retiring partner',
    points: [
      { short: 'the share of the reserves', point: '**Share of the reserves.** Reserves are profits kept back in earlier years. They are credited to all partners in the old profit-sharing ratio.', guide: 'reserves in the old ratio, credited' },
      { short: 'the result of the revaluation', point: '**Result of the revaluation.** Assets and debts are brought to their value on the day. The profit is credited, or the loss debited, to all partners in the old ratio.', guide: 'profit or loss on revaluation in the old ratio' },
      { short: 'the share of the goodwill', point: '**Share of the goodwill.** The goodwill of the firm is valued, and the old share of the retiring partner is credited. The partners who gain are debited in the gaining ratio.', guide: 'old share of the goodwill, paid by those who gain' },
      { short: 'the profit up to the day of the retirement', point: '**Profit up to the day.** If the retirement falls within the year, the profit from the last balance sheet to that day is found or estimated. The share in it is credited.', guide: 'share of the profit since the last balance sheet' },
      { short: 'drawings and interest on them', point: '**Drawings and interest on them.** What the partner has taken out since the last balance sheet is debited. Interest on it is debited too, if the deed charges any.', guide: 'drawings, and interest on them if agreed, debited' },
    ],
  },
  contrasts: [
    {
      ask: 'the sacrificing ratio and the gaining ratio',
      points: [
        { point: '**Meaning.** The sacrificing ratio is old share less new share, and shows what partners give up. The gaining ratio is new share less old share, and shows what partners take over.', guide: 'old less new share against new less old share' },
        { point: '**Use.** The sacrificing ratio is used to credit a premium, mostly when a partner joins. The gaining ratio is used to debit the goodwill of a partner who retires or dies.', guide: 'credit of a premium on admission against debit of goodwill on retirement or death' },
      ],
      watch: 'When the ratio changes in any other way, some partners may gain while others give up. Work out every difference.',
    },
    {
      ask: 'the capital of a partner and the loan of a retired partner',
      points: [
        { point: '**Position of the person.** Capital belongs to an owner who shares gains and losses. The loan is owed to a creditor, whose claim does not change with the results of the firm.', guide: 'owner who shares results against creditor with a fixed claim' },
        { point: '**Interest.** Interest on capital divides the profit and is due only if it is agreed. Interest on the loan is a charge against profit and is due even in a year of loss.', guide: 'appropriation of profit against charge against profit' },
      ],
      watch: 'In the balance sheet, show the loan of a retired partner apart from the capitals.',
    },
  ],
  claims: [
    {
      say: 'I retired a year ago and have not been paid. Nothing was agreed, so I want 6% interest and my old share of the profits as well.',
      points: [
        { point: '**The rule.** Section 37 of the Partnership Act gives an unpaid partner a choice. It is either interest at 6% a year on the unpaid amount or the profit that comes from the use of that amount. Both together are not possible.', guide: 'section 37 gives a choice between the two, and not both' },
        { point: '**The share of profit.** It is not the old profit-sharing ratio. It depends on how much of the capital used in the business is the unpaid amount.', guide: 'the share of profit follows the use of the unpaid amount, and not the old ratio' },
      ],
    },
    {
      say: 'I have retired, and all the partners know it. The debts of the firm are no longer my concern.',
      points: [
        { point: '**Old debts.** A retired partner stays liable for what the firm did before the retirement. Only an agreement with the creditor and the partners who go on can end this.', guide: 'liability for earlier acts remains unless the creditor agrees to a release' },
        { point: '**New debts.** The partner may be liable even for later acts of the firm until public notice of the retirement is given. That the partners know of it is not enough.', guide: 'liability for later acts ends towards outsiders with public notice' },
      ],
    },
  ],
  watch: 'Give the basis with each item. A bare list of names earns less.',
};

export const theoryUnit = unitsFor('A44')(4, 'Theory: the claim of the partner who leaves', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });

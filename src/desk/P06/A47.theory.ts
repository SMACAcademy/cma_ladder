/** A47.d4: theory. Claims before capital, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'A dissolved firm pays out its cash step by step. Name three claims or amounts that have to be dealt with before any capital is repaid, and say why.',
    heading: 'What comes before capital',
    points: [
      { short: 'expected expenses of realisation', point: '**Expected expenses of realisation.** They are set aside from the first money. Without them the assets could not be sold, and later receipts may be too small.', guide: 'expected expenses set aside from the first money' },
      { short: 'secured debts', point: '**Secured debts.** The creditor has the first right to the price of the asset under the charge. A balance that is not covered ranks with the unsecured debts.', guide: 'secured debts paid out of their asset, balance unsecured' },
      { short: 'outside creditors', point: '**Outside creditors.** Section 48 of the Partnership Act puts third parties first. Those preferred by law are paid before the others, and equal claims at the same rate.', guide: 'outside creditors first under section 48, equal claims at the same rate' },
      { short: 'a discounted bill or a disputed claim', point: '**A discounted bill or a disputed claim.** The firm may have to pay it later. The amount is held back until the bill is met or the dispute is over.', guide: 'amounts held back for discounted bills or disputed claims' },
      { short: 'loans from partners', point: '**Loans from partners.** They are debts of the firm and rank after outsiders but before capital. If the cash is short, they are paid in proportion to the loans.', guide: 'loans from partners after outsiders, in proportion to the loans' },
    ],
  },
  contrasts: [
    {
      ask: 'the surplus capital method and the maximum loss method',
      points: [
        { point: '**Starting point.** The surplus capital method compares the capitals for one unit of profit share, and pays back what goes beyond the ratio. The maximum loss method assumes that nothing more comes in, and deducts this loss from the balances.', guide: 'comparison of capitals against an assumed loss' },
        { point: '**Work to be done.** With the first method one order of payment is found, and it serves for all instalments. With the second the assumed loss is worked out again at each date.', guide: 'one order for all dates against a new calculation at each date' },
      ],
      watch: 'Both methods give the same payments if balances below nothing are shared in the profit-sharing ratio.',
    },
    {
      ask: 'payment at one time and payment step by step after a dissolution',
      points: [
        { point: '**Knowledge of the loss.** With one payment at the end the loss is known and simply shared. With payments step by step each one is made before the loss is known, so it must be safe.', guide: 'loss known at the end against a loss still unknown' },
        { point: '**Record.** One payment is worked out in the capital accounts. Payments in steps need a statement of distribution, which shows for each date the cash, who receives it and what is still due.', guide: 'capital accounts alone against a statement of distribution' },
      ],
      watch: 'The way of paying changes the dates. It does not change the final loss of a solvent partner.',
    },
  ],
  claims: [
    {
      say: 'My capital is the largest, so the first money for the capitals must come to me.',
      points: [
        { point: '**What counts.** A capital is compared with the share of profits of its owner. The partner with the highest capital for one unit of profit share is paid first, and this may be someone with a small capital.', guide: 'highest capital for one unit of profit share counts' },
        { point: '**Why.** A partner with a large share of profits also bears a large share of a loss. A large part of this capital may still be needed for it.', guide: 'a large share of the loss may still use up the capital' },
      ],
    },
    {
      say: 'We share profits equally. So every instalment has to be shared equally among us.',
      points: [
        { point: '**Loss, not cash.** The profit-sharing ratio divides the loss. Cash is what remains of each capital after the loss, and the capitals may be unequal.', guide: 'the ratio divides the loss and not the cash' },
        { point: '**When it is right.** Equal payments are right from the moment when the balances still due are equal. Before that the surplus capitals have to be repaid.', guide: 'equal payments only when the balances still due are equal' },
      ],
    },
  ],
  watch: 'Give the reason with each claim. The word “prior” alone explains nothing.',
};

export const theoryUnit = unitsFor('A47')(4, 'Theory: paying out cash step by step', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });

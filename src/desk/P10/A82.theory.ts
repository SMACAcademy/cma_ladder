/** A82.d4: theory. Two of four short questions on the accounts of a life insurer. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { theoryOk, theorySheet, type Part } from './A78.kit';
import { unitsFor } from './kit';

const unitOf = unitsFor('A82');

const FIRST: Record<'surplus' | 'general', Part> = {
  surplus: {
    ask: 'Why is the balance of a life insurer’s Revenue Account not its profit? How is the surplus found, and who receives it?',
    title: 'From the life fund to the surplus',
    points: [
      { head: 'The fund is not profit', text: 'Premiums come in for many years before the claims. The money is needed to keep the promises under the policies.' },
      { head: 'Valuation', text: 'At least once a year an actuary finds the net liability. It is the present value of future benefits and costs less that of future premiums.' },
      { head: 'Surplus', text: 'It is the life fund less the net liability. An interim bonus that has been paid is added back.' },
      { head: 'Distribution', text: 'Shareholders may have at most 10% of the surplus on policies with profits, and the whole of it on other policies. The rest is for bonus or is carried forward.' },
    ],
  },
  general: {
    ask: 'How does life insurance differ from general insurance? Take the length of the contract, the sum paid, the money kept back at the year end, and the finding of the profit.',
    title: 'Life and general insurance',
    points: [
      { head: 'Length', text: 'A life policy runs for many years or for the whole life. A general policy usually covers one year.' },
      { head: 'Sum paid', text: 'A life policy pays a fixed sum, as a life has no price. General insurance makes good the loss and no more.' },
      { head: 'Money kept back', text: 'A life insurer keeps a life fund against the value of all promises. A general insurer keeps a reserve for unexpired risk and for claims outstanding.' },
      { head: 'Profit', text: 'A general insurer finds its operating profit in the Revenue Account. A life insurer has to have its policies valued first.' },
    ],
  },
};
const SECOND: Record<'bonus' | 'leaving', Part> = {
  bonus: {
    ask: 'Explain a reversionary bonus, an interim bonus, and a bonus in reduction of premium.',
    title: 'Kinds of bonus',
    points: [
      { head: 'Reversionary bonus', text: 'It is declared for each ₹ 1,000 assured, added to the policy and paid with it. Until then the money stays in the fund.' },
      { head: 'Interim bonus', text: 'It is paid with policies that fall due between two declarations. It is a part of the policyholders’ share of the surplus.' },
      { head: 'Bonus in reduction of premium', text: 'It is set against the next premium. The accounts show the full premium as income and the bonus as a benefit.' },
    ],
  },
  leaving: {
    ask: 'A policyholder can pay no more premiums. Explain the surrender value and the paid-up policy, and say how the insurer’s accounts show each.',
    title: 'Surrender and paid-up policy',
    points: [
      { head: 'Surrender value', text: 'The policyholder gives the policy up and receives a sum at once. All cover ends.' },
      { head: 'Paid-up policy', text: 'The policy goes on without premiums for a smaller sum: sum assured × premiums paid ÷ premiums payable.' },
      { head: 'Accounts', text: 'A surrender value is a benefit paid in the year of surrender. A paid-up policy brings no entry at once. Its smaller sum is a claim when it falls due.' },
    ],
  },
};

function build(rng: Rng): DeskSheet {
  return theorySheet({
    parts: [FIRST[rng.pick(['surplus', 'general'] as const)], SECOND[rng.pick(['bonus', 'leaving'] as const)]],
    conventions: ['Two or three short sentences for each point are enough.'],
    watch: ['Say whose money it is. This decides most questions on life insurance.', 'Keep a sum that is promised apart from a sum that is paid.'],
  });
}

export const theoryUnit = unitOf(4, 'Accounts of a life insurer in words', 'Short answers in seven points', { build, verify: (s) => theoryOk(s, 2) });

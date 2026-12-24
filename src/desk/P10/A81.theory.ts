/** A81.d4: theory. Two of four short questions on the accounts of a general insurer. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { theoryOk, theorySheet, type Part } from './A78.kit';
import { unitsFor } from './kit';

const unitOf = unitsFor('A81');

const FIRST: Record<'risk' | 'claims', Part> = {
  risk: {
    ask: 'What is the reserve for unexpired risk? Why is it needed, how is it worked out, and how does it move through the accounts?',
    title: 'Reserve for unexpired risk',
    points: [
      { head: 'Meaning', text: 'It is premium kept back at the year end for policies that still give cover afterwards.' },
      { head: 'Reason', text: 'Premium is taken in advance. A loss may happen on any day until the policy ends, and money has to be there for it.' },
      { head: 'Amount', text: 'It is either a percentage of the net premium of the year, or the premium of each policy for the days still to run. The management may add an additional reserve.' },
      { head: 'Accounts', text: 'The closing reserve lowers premium earned and stands under provisions in the Balance Sheet. In the next year it is set free and raises premium earned.' },
    ],
  },
  claims: {
    ask: 'How are claims incurred worked out? Say how unaccepted claims, unreported losses and the costs of settling claims are treated.',
    title: 'Claims incurred',
    points: [
      { head: 'Working', text: 'Net claims paid, plus claims outstanding at the end, less claims outstanding at the start. The share of reinsurers is deducted.' },
      { head: 'Claims not yet accepted', text: 'They are included in claims outstanding, as the insurer will probably have to pay.' },
      { head: 'Unreported losses', text: 'Losses that happened before the year end and are not yet reported are estimated and added.' },
      { head: 'Costs of settling', text: 'Fees of surveyors and lawyers for claims are a part of claims. Salvage is deducted if it is almost certain to be received.' },
    ],
  },
};
const SECOND: Record<'reinsurance' | 'accounts', Part> = {
  reinsurance: {
    ask: 'Explain reinsurance ceded and reinsurance accepted, and how each changes premium, claims and commission.',
    title: 'Reinsurance',
    points: [
      { head: 'Ceded', text: 'The insurer passes a part of the risk on to another. Premium ceded and claims recovered are deducted.' },
      { head: 'Accepted', text: 'The insurer takes over a part of the risk of another. The premium and the claims on it are added.' },
      { head: 'Commission', text: 'The one who accepts pays commission to the one who cedes. It is income of the first insurer and lowers its net commission.' },
    ],
  },
  accounts: {
    ask: 'Which accounts does a general insurer prepare at the year end, and what does each of them show?',
    title: 'The accounts',
    points: [
      { head: 'Revenue Accounts', text: 'One each for fire, marine and miscellaneous business. Each shows premium earned and income on policy funds, less claims, commission and expenses.' },
      { head: 'Profit and Loss Account', text: 'It adds up the results of all classes and the income of the shareholders’ funds, and deducts other expenses and tax.' },
      { head: 'Balance Sheet', text: 'It shows capital, reserves and borrowings on one side, and investments and other assets less current liabilities and provisions on the other.' },
    ],
  },
};

function build(rng: Rng): DeskSheet {
  return theorySheet({
    parts: [FIRST[rng.pick(['risk', 'claims'] as const)], SECOND[rng.pick(['reinsurance', 'accounts'] as const)]],
    conventions: ['Take the form of accounts used up to the year 2025-26. Two or three short sentences for each point are enough.'],
    watch: ['Say what is added and what is deducted. A bare definition is half an answer.', 'Keep the reserve for risks still to come apart from claims for losses that have happened.'],
  });
}

export const theoryUnit = unitOf(4, 'Accounts of a general insurer in words', 'Short answers in seven points', { build, verify: (s) => theoryOk(s, 2) });

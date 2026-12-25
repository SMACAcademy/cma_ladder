/** A79.d4: theory. Two of four short questions on the Reserve Bank's prudential rules. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickBank, theoryOk, theorySheet, type Part } from './A78.kit';
import { unitsFor } from './kit';

const unitOf = unitsFor('A79');

const FIRST: Record<'signs' | 'classes', Part> = {
  signs: {
    ask: 'State when a term loan, a cash credit, a bill and a crop loan become non-performing.',
    title: 'When an advance becomes non-performing',
    points: [
      { head: 'Term loan', text: 'Interest or an instalment of principal is overdue for more than 90 days.' },
      { head: 'Cash credit or overdraft', text: 'The account is out of order: for 90 days it is above the limit or drawing power, or has no credits, or its credits do not cover the interest debited.' },
      { head: 'Bill purchased or discounted', text: 'The bill is overdue for more than 90 days.' },
      { head: 'Crop loan', text: 'Dues are unpaid for two crop seasons for short duration crops, and for one season for long duration crops.' },
    ],
  },
  classes: {
    ask: 'Explain the four classes of a bank’s assets, with the provision for each.',
    title: 'Classes of assets',
    points: [
      { head: 'Standard', text: 'It performs and carries only normal risk. General provision: 0.40% for most loans, 0.25% or 1% for some sectors.' },
      { head: 'Sub-standard', text: 'Non-performing for twelve months or less. Provision: 15% of the balance, 25% if unsecured from the start.' },
      { head: 'Doubtful', text: 'Sub-standard for twelve months, or with security below half of its assessed value. Provision: 100% of the part without security, and 25%, 40% or 100% of the secured part by age.' },
      { head: 'Loss', text: 'Identified as uncollectible but not written off. It is written off or provided for in full.' },
    ],
  },
};
const SECOND: Record<'interest' | 'capital' | 'change', Part> = {
  interest: {
    ask: 'A loan becomes non-performing in November. What does the bank do with interest credited before, interest that accrues later, and interest that the borrower then pays?',
    title: 'Interest on a non-performing loan',
    points: [
      { head: 'Interest credited before', text: 'All of it that has not been collected is reversed, also that of earlier years.' },
      { head: 'Interest that accrues later', text: 'It is not credited to income. The bank notes it in a memorandum account.' },
      { head: 'Interest received', text: 'It is income when received, unless the money came from a new loan of the same bank.' },
    ],
  },
  capital: {
    ask: 'Explain risk-weighted assets, and the difference between Tier 1 and Tier 2 capital.',
    title: 'Capital and risk',
    points: [
      { head: 'Risk-weighted assets', text: 'Each asset is multiplied by a percentage that stands for its risk. Undertakings outside the Balance Sheet are converted into credit first.' },
      { head: 'Tier 1', text: 'Equity shares, their premium, free reserves and perpetual instruments. It bears losses while the bank goes on.' },
      { head: 'Tier 2', text: 'Subordinated debt with a maturity date, and general provisions up to a limit. It bears losses if the bank fails.' },
    ],
  },
  change: {
    ask: 'Why does a borrower’s good security not keep an overdue loan out of the non-performing class? What part does security play in the provisions?',
    title: 'The part that security plays',
    points: [
      { head: 'Class by record of payment', text: 'An asset is non-performing because it earns no income. Security does not pay interest until it is sold.' },
      { head: 'Sub-standard advances', text: 'The provision is worked on the whole balance without allowance for security. Only a loan that was unsecured from the start has a higher rate.' },
      { head: 'Doubtful advances', text: 'The part that the security covers has a lower rate that rises with time. The rest is provided for in full.' },
    ],
  },
};

function build(rng: Rng): DeskSheet {
  return theorySheet({
    story: `The auditors of ${pickBank(rng)} are training new staff on the accounts for the year ended 31 March 2026.`,
    parts: [FIRST[rng.pick(['signs', 'classes'] as const)], SECOND[rng.pick(['interest', 'capital', 'change'] as const)]],
    conventions: ['Take the Reserve Bank’s directions for commercial banks in force up to 31 March 2027. One or two sentences for each point are enough.'],
    watch: ['Give the number of days, months or seasons. A rule without its limit earns little.', 'Keep the test for the class apart from the rule for the provision.'],
  });
}

export const theoryUnit = unitOf(4, 'The Reserve Bank’s rules on bad loans', 'Short answers in seven points', { build, verify: (s) => theoryOk(s, 2) });

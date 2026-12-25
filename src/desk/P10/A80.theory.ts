/** A80.d5: theory. Two of four short questions on the law, deposits, contributions and the tariff. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { theoryOk, theorySheet, type Part } from './A78.kit';
import { unitsFor } from './kit';

const unitOf = unitsFor('A80');

const FIRST: Record<'tariff' | 'money', Part> = {
  tariff: {
    ask: 'Explain how the tariff of a coal-fired power station is built under the central regulations of 2024: its two charges, equity and loan, repayment, and depreciation.',
    title: 'The tariff of a power station',
    points: [
      { head: 'Two charges', text: 'The capacity charge recovers the annual fixed cost: return on equity, interest on loan, depreciation, interest on working capital, and operation and maintenance. The energy charge recovers fuel.' },
      { head: 'Equity and loan', text: 'The ratio is 70 : 30. Equity above 30% of the capital cost counts as loan. Lower equity counts as it is, and grants are left out.' },
      { head: 'Repayment', text: 'The repayment of a year is taken as equal to the depreciation allowed. Interest is on the average loan.' },
      { head: 'Depreciation', text: 'It follows the straight-line method at the rates of the regulations, up to 90% of the cost. Owned land is left out.' },
    ],
  },
  money: {
    ask: 'Compare a security deposit with a service line contribution: purpose, return, interest, and place in the accounts.',
    title: 'Security deposit and service line contribution',
    points: [
      { head: 'Purpose', text: 'The deposit covers unpaid bills, as consumers pay after using electricity. The contribution pays for a part of the line.' },
      { head: 'Return', text: 'The deposit is refunded when the supply ends. The contribution is not returned.' },
      { head: 'Interest', text: 'The supplier pays interest on the deposit at the bank rate or more, as the State Commission lays down. A contribution earns none.' },
      { head: 'Accounts', text: 'The deposit is a liability. The contribution is kept as capital reserve and released to income with the depreciation, or deducted from the cost of the line.' },
    ],
  },
};
const SECOND: Record<'law' | 'grant', Part> = {
  law: {
    ask: 'Which Act governs electricity companies today, and what do the commissions and the Appellate Tribunal do?',
    title: 'Law and regulators',
    points: [
      { head: 'The Act', text: 'The Electricity Act, 2003 is in force. It replaced the Acts of 1910, 1948 and 1998. The accounts follow the Companies Act, 2013.' },
      { head: 'The commissions', text: 'The Central Commission regulates central stations and transmission between states. A State Commission fixes what consumers of its state pay.' },
      { head: 'The Tribunal', text: 'It hears appeals against the orders of the commissions.' },
    ],
  },
  grant: {
    ask: 'A supplier receives a government grant for new lines. How is it treated when it is received, year by year, and in the Balance Sheet?',
    title: 'Grant for assets',
    points: [
      { head: 'Receipt', text: 'The grant is a capital receipt. Bank is debited and capital reserve credited. Nothing goes to income yet.' },
      { head: 'Year by year', text: 'A part becomes income each year. It is the same share of the grant as the depreciation is of the cost.' },
      { head: 'Balance Sheet', text: 'The rest stands under Reserves and Surplus. The lines are shown at cost less depreciation. The other way is to deduct the grant from their cost.' },
    ],
  },
};

function build(rng: Rng): DeskSheet {
  return theorySheet({
    parts: [FIRST[rng.pick(['tariff', 'money'] as const)], SECOND[rng.pick(['law', 'grant'] as const)]],
    conventions: ['State the law as it stands in December 2026. Two or three short sentences for each point are enough.'],
    watch: ['Do not describe the double account system as the form of today.', 'Say for each sum whether it is to be repaid. The treatment follows from this.'],
  });
}

export const theoryUnit = unitOf(5, 'Electricity companies in words', 'Short answers in seven points', { build, verify: (s) => theoryOk(s, 2) });

/** A78.d4: theory. Two of four short questions on the books and the published accounts of a bank. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { theoryOk, theorySheet, type Part } from './A78.kit';
import { unitsFor } from './kit';

const unitOf = unitsFor('A78');

const FIRST: Record<'slip' | 'bills' | 'limits', Part> = {
  limits: {
    ask: 'What limits does the Banking Regulation Act, 1949 set on the dividends of a bank, and on loans against its own shares and to its directors?',
    title: 'Limits on dividends and loans',
    points: [
      { head: 'Dividends', text: 'Section 15 allows a dividend only after all capitalised expenses have been written off. Examples are preliminary expenses, brokerage and commission on shares, and past losses.' },
      { head: 'What need not be written off', text: 'A fall in the value of approved securities, if it has not been capitalised. For other investments and for bad debts it is enough that the auditor is satisfied with the provisions made.' },
      { head: 'Own shares', text: 'Section 20 forbids loans against the security of the bank’s own shares.' },
      { head: 'Directors', text: 'The same section forbids loans to directors, to firms in which they are partners, managers, employees or guarantors, and to companies in which they hold office or have a substantial interest. The Reserve Bank may name exceptions.' },
    ],
  },
  slip: {
    ask: 'What is the slip system of posting? Give two advantages and one danger.',
    title: 'The slip system',
    points: [
      { head: 'Meaning', text: 'Ledgers are posted straight from slips, such as pay-in slips, cheques and withdrawal forms, and not from a book of first entry.' },
      { head: 'Speed', text: 'Customers write most of the slips themselves, so the accounts are up to date at any hour.' },
      { head: 'Division of work', text: 'Slips can go to several clerks at a time. One posts the ledger, another the day book, and the two are compared.' },
      { head: 'Danger', text: 'A loose slip can be lost, removed or changed. Slips have to be numbered, checked and filed each day.' },
    ],
  },
  bills: {
    ask: 'Explain the difference between bills discounted, bills for collection, and acceptances for customers. Say where each is shown.',
    title: 'Three kinds of bills',
    points: [
      { head: 'Bills discounted', text: 'The bank pays the customer at once and owns the bill. They are advances in Schedule 9.' },
      { head: 'Bills for collection', text: 'The bill stays with the customer as owner. The bank collects the money and then credits it. The total is stated below the Balance Sheet.' },
      { head: 'Acceptances', text: 'The bank lends its name and has to pay if the customer does not. They are contingent liabilities in Schedule 12.' },
      { head: 'When the bank has to pay', text: 'If the customer fails, the contingent liability ends and the sum becomes an advance to the customer.' },
    ],
  },
};
const SECOND: Record<'rebate' | 'reserve', Part> = {
  rebate: {
    ask: 'What is Rebate on Bills Discounted? Why is it made, and how is it treated in the next year?',
    title: 'Rebate on Bills Discounted',
    points: [
      { head: 'Meaning', text: 'It is discount received in advance for the days after the year end on bills that are still open.' },
      { head: 'Reason', text: 'Income belongs to the period in which the money is used. The rebate is a liability under Others in Schedule 5.' },
      { head: 'Next year', text: 'On the first day it is transferred to Discount on Bills Account and becomes income of that year.' },
    ],
  },
  reserve: {
    ask: 'State the rule on transfers to Statutory Reserve by a commercial bank, and how such a transfer differs from a provision for bad loans.',
    title: 'Statutory Reserve',
    points: [
      { head: 'Rule', text: 'Section 17 of the Banking Regulation Act asks for at least 20% of the profit of the year. The Reserve Bank directs commercial banks to transfer at least 25% of net profit.' },
      { head: 'Nature', text: 'The transfer is an appropriation of profit. It strengthens the owners’ funds and is shown in Schedule 2.' },
      { head: 'Difference', text: 'A provision for bad loans is a charge, made whether there is a profit or not. It is deducted before net profit and lowers advances.' },
    ],
  },
};

function build(rng: Rng): DeskSheet {
  return theorySheet({
    parts: [FIRST[rng.pick(['slip', 'bills', 'limits'] as const)], SECOND[rng.pick(['rebate', 'reserve'] as const)]],
    conventions: ['Two or three short sentences for each point are enough.'],
    watch: ['Name the schedule. An answer that says only “in the Balance Sheet” is half an answer.', 'Keep charges against profit apart from appropriations of profit.'],
  });
}

export const theoryUnit = unitOf(4, 'Books and published accounts of a bank', 'Short answers in seven points', { build, verify: (s) => theoryOk(s, 2) });

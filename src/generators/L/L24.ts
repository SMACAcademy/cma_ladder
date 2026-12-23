/** L24 Crossing of cheques: every template of the topic. */
import type { Template } from '../api';
import { COLLECTOR, COUNTER, FACES, PAIRS, PAYEES, TITLES } from './L24.scenes';
import { COLLECT, GENERAL, NOTNEG, PAYEE, PAYEE_NOTE, PAYING, SPECIAL, WHO, judge3, match, scenes, tf, which } from './L24.shared';
import { mayBePaid, stepsAllowed, whoOwns } from './L24.tables';

const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';
const BANKING = [PAYEE_NOTE];

export const templates: Template[] = [
  // Easy
  scenes('mcq-read-the-face', 'c1', 'easy', 'What is this?', FACES, ['Look for lines, then for the name of a bank, then for words.']),
  which('mcq-general-right', 'c1', 'easy', 'open cheques and general crossing', GENERAL, true, ['A crossing tells the bank how to pay.']),
  which('mcq-special-right', 'c2', 'easy', 'special crossing', SPECIAL, true, ['A special crossing names the bank that is to collect.']),
  which('mcq-payee-right', 'c4', 'easy', 'account payee crossing', PAYEE, true, ['Where do these words come from, and whom do they direct?'], BANKING),
  which('mcq-who-right', 'c5', 'easy', 'the persons who may cross a cheque', WHO, true, ['A crossing may be made stricter, not looser.']),
  match('mcq-match-sections', 'c2', 'easy', 'Provision', 'Subject', PAIRS, ['General comes before special; the two banks come near the end.']),
  tf('tf-general', 'c1', 'easy', GENERAL, ['Lines alone are enough for a general crossing.']),
  // Medium
  scenes('mcq-title', 'c3', 'medium', 'What is the position in law?', TITLES, ['The taker of a “not negotiable” cheque stands in the shoes of the giver.']),
  which('mcq-notneg-wrong', 'c3', 'medium', '“not negotiable” crossing', NOTNEG, false, ['The words concern title and not transfer or payment.']),
  scenes('mcq-account-payee', 'c4', 'medium', 'What is the right answer?', PAYEES, ['Whose account is the money meant for?'], BANKING),
  scenes('mcq-pay-or-refuse', 'c6', 'medium', 'What is the position in law?', COUNTER, ['To whom does the crossing allow payment?']),
  scenes('mcq-collecting-bank', 'c7', 'medium', 'Is the collecting bank protected by Section 131?', COLLECTOR, ['Crossed cheque, customer, good faith, no negligence: check all four.']),
  which('mcq-cross-wrong', 'c5', 'medium', 'crossing by a drawer, a holder or a bank', WHO, false, ['A crossing may be made stricter, not looser.']),
  tf('tf-paying', 'c6', 'medium', PAYING, ['Payment in due course protects; payment against the crossing does not.']),
  tf('tf-collecting', 'c7', 'medium', COLLECT, ['Crossed cheque, customer, good faith, no negligence.']),
  // Complex
  stepsAllowed,
  mayBePaid,
  whoOwns,
  judge3('mcq-special-three', 'c2', 'complex', 'special crossing', SPECIAL, [ONE_BY_ONE]),
  judge3('mcq-paying-three', 'c6', 'complex', 'the paying bank', PAYING, [ONE_BY_ONE]),
  judge3('mcq-collecting-three', 'c7', 'complex', 'the collecting bank', COLLECT, [ONE_BY_ONE]),
];

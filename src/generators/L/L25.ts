/** L25 Dishonour of cheques, Section 138: every template of the topic. */
import type { Template } from '../api';
import { awardSums, lastDate, limitAmount, stepFailed, whoAnswers } from './L25.numbers';
import { COURTS, DEFENCES, OFFENCES, OFFICERS, PAIRS } from './L25.scenes';
import { COMPANY, COURT, INGREDIENTS, PENALTY, PRESUME, TIMES, judge3, match, scenes, tf, which } from './L25.shared';

const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';

export const templates: Template[] = [
  // Easy
  scenes('mcq-is-it-covered', 'c1', 'easy', 'Can Section 138 apply, if every later step is taken in time?', OFFENCES, ['Was it a cheque, for an enforceable debt, returned because the account could not cover it?']),
  which('mcq-ingredients-right', 'c1', 'easy', 'the ingredients of the offence', INGREDIENTS, true, ['A cheque, a debt, a return for want of funds, a notice and a failure to pay.']),
  match('mcq-match-periods', 'c2', 'easy', 'Item', 'Limit', PAIRS, ['Begin with the periods for the notice and for payment.']),
  which('mcq-penalty-right', 'c3', 'easy', 'punishment and compensation', PENALTY, true, ['Limits are measured by the amount of the cheque.']),
  which('mcq-company-right', 'c5', 'easy', 'cheques drawn by companies and firms', COMPANY, true, ['Who was in charge of the business at the time?']),
  which('mcq-court-right', 'c6', 'easy', 'the complaint and the court', COURT, true, ['Section 142 says who complains, how, when and where.']),
  tf('tf-times', 'c2', 'easy', TIMES, ['From which event does the period run?']),
  // Medium
  which('mcq-times-wrong', 'c2', 'medium', 'the steps and their periods', TIMES, false, ['For each period, name the event from which it runs.']),
  limitAmount,
  scenes('mcq-defence', 'c4', 'medium', 'What is the position in law?', DEFENCES, ['Start from the presumption in Section 139, then test the plea.']),
  which('mcq-presume-wrong', 'c4', 'medium', 'the presumption and the defences', PRESUME, false, ['The presumption favours the holder, but it can be rebutted.']),
  scenes('mcq-officer', 'c5', 'medium', 'What is the position under Section 141?', OFFICERS, ['Look for charge of the business, or for consent, connivance or neglect.']),
  scenes('mcq-complaint', 'c6', 'medium', 'What is the position in law?', COURTS, ['Use Section 142 for who, when and where, and Section 147 for settlement.']),
  tf('tf-presume', 'c4', 'medium', PRESUME, ['The presumption favours the holder, but it can be rebutted.']),
  tf('tf-penalty', 'c3', 'medium', PENALTY, ['Which words are a ceiling, a floor or a choice?']),
  // Complex
  lastDate,
  stepFailed,
  awardSums,
  whoAnswers,
  judge3('mcq-ingredients-three', 'c1', 'complex', 'the ingredients of the offence', INGREDIENTS, [ONE_BY_ONE]),
  judge3('mcq-presume-three', 'c4', 'complex', 'the presumption and the defences', PRESUME, [ONE_BY_ONE]),
  judge3('mcq-court-three', 'c6', 'complex', 'the complaint and the court', COURT, [ONE_BY_ONE]),
];

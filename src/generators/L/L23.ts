/** L23 E-contracts and electronic signatures: every template of the topic. */
import type { Template } from '../api';
import { dispatchTime, placeOfRecord, receiptTime } from './L23.numbers';
import { BINDING, DOCS, KEYS5, KINDS, MESSAGES, PAIRS } from './L23.scenes';
import { CLOCK, EXCLUDED, SENDER, SIGNS, VALID, WRAPS, judge3, match, scenes, tf, which } from './L23.shared';

const THE_ACT = ['“The Act” means the Information Technology Act, 2000.'];
const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';

/** Raise the version of a template whose bank has changed. */
const v = <Q extends Template>(t: Q, version: number): Q => ({ ...t, version });

export const templates: Template[] = [
  // Easy
  which('mcq-valid-right', 'c1', 'easy', 'contracts made online', VALID, true, ['Section 10A deals with form; the Contract Act deals with the rest.']),
  scenes('mcq-kind-of-wrap', 'c2', 'easy', 'What kind of online contract is this?', KINDS, ['How is consent shown: by a click, by use, by opening a package or by words?']),
  scenes('mcq-key-or-certificate', 'c5', 'easy', 'Which answer is right?', KEYS5, ['One key signs and the other checks.']),
  scenes('mcq-may-be-electronic', 'c6', 'easy', 'Choose the right answer.', DOCS, ['Is the document on the list in the First Schedule, as changed in 2022?'], THE_ACT),
  match('mcq-match-terms', 'c5', 'easy', 'Term', 'Meaning', PAIRS, ['Begin with the two keys or the two Schedules.']),
  which('mcq-clock-right', 'c4', 'easy', 'the time and place of electronic messages', CLOCK, true, ['Section 13 asks when the message leaves one system and enters another.']),
  tf('tf-valid', 'c1', 'easy', VALID, ['Electronic form alone neither makes nor breaks a contract.']),
  // Medium
  scenes('mcq-is-it-a-contract', 'c1', 'medium', 'What is the position in law?', BINDING, ['Ask the ordinary questions about a contract first; form comes last.']),
  which('mcq-wrap-wrong', 'c2', 'medium', 'online terms and orders', WRAPS, false, ['Ask of each: was there notice, and was there assent?']),
  scenes('mcq-whose-message', 'c3', 'medium', 'What is the position in law?', MESSAGES, ['Section 11 is about who sent it; Section 12 is about acknowledgment.']),
  dispatchTime,
  v(which('mcq-sign-wrong', 'c5', 'medium', 'electronic and digital signatures', SIGNS, false, ['Keep the private key and the public key apart.']), 2),
  which('mcq-excluded-wrong', 'c6', 'medium', 'documents and the First Schedule', EXCLUDED, false, ['Use the First Schedule as changed in 2022.'], THE_ACT),
  tf('tf-sender', 'c3', 'medium', SENDER, ['Did the sender have authority, and was a condition made?']),
  tf('tf-excluded', 'c6', 'medium', EXCLUDED, ['Use the First Schedule as changed in 2022.'], THE_ACT),
  // Complex
  receiptTime,
  placeOfRecord,
  judge3('mcq-sender-three', 'c3', 'complex', 'attribution and acknowledgment', SENDER, [ONE_BY_ONE]),
  judge3('mcq-clock-three', 'c4', 'complex', 'the time and place of electronic messages', CLOCK, [ONE_BY_ONE]),
  v(judge3('mcq-sign-three', 'c5', 'complex', 'electronic and digital signatures', SIGNS, [ONE_BY_ONE]), 2),
  judge3('mcq-excluded-three', 'c6', 'complex', 'documents and the First Schedule', EXCLUDED, [ONE_BY_ONE], THE_ACT),
];

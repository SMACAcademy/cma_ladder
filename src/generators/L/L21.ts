/** L21 How law is made: every template of the topic. */
import type { Template } from '../api';
import { ordinanceEnd, readFee, readPenalty, specialMajority } from './L21.numbers';
import { ARTICLES, ARTICLE_PAIRS, FATES, KINDS, LISTS, PAIRS, PIECES, VALID, WORDS } from './L21.scenes';
import { BILLS, DELEGATED, FEDERAL, LIMITS, PARTS, SOURCES, SPECIAL, judge3, match, scenes, tf, which } from './L21.shared';

/** Raise the version of a template whose bank has changed. */
const v = <Q extends Template>(t: Q, version: number): Q => ({ ...t, version });

export const templates: Template[] = [
  // Easy
  scenes('mcq-who-legislates', 'c1', 'easy', 'Who can make this law in the ordinary course?', LISTS, ['Is the subject national, local or shared?'], ['Take the ordinary division of subjects in the Seventh Schedule; leave out emergencies and special powers.']),
  which('mcq-sources-right', 'c1', 'easy', 'the sources of law and who may make it', SOURCES, true, ['Rank the sources: the Constitution first, then Acts, then what is made under Acts.']),
  scenes('mcq-which-article', 'c1', 'easy', 'Which Article of the Constitution deals with this?', ARTICLES, ['Is it about who makes laws, how a law is made, or which law prevails?']),
  which('mcq-bill-right', 'c2', 'easy', 'how a Bill becomes an Act', BILLS, true, ['Follow the Bill: three readings, the other House, assent, commencement.']),
  scenes('mcq-kind-of-law', 'c4', 'easy', 'What kind of law is this?', KINDS, ['Ask who made it, and under what power.']),
  scenes('mcq-part-of-act', 'c6', 'easy', 'Which part of an Act are these words?', PIECES, ['Look at the opening words: they usually give the part away.'], ['The words are from an invented Act.']),
  which('mcq-parts-right', 'c6', 'easy', 'the parts of an Act', PARTS, true, ['Does this part make the rule, limit it, or only explain it?']),
  tf('tf-delegated', 'c4', 'easy', DELEGATED, ['Where does this law get its force from?']),
  // Medium
  which('mcq-federal-wrong', 'c1', 'medium', 'the Union, the States and local bodies', FEDERAL, false, ['Ask where each body gets its power from.']),
  match('mcq-match-articles', 'c3', 'medium', 'Article of the Constitution', 'What it deals with', ARTICLE_PAIRS, ['Fix the entries you are sure of first.']),
  v(scenes('mcq-bill-fate', 'c2', 'medium', 'What is the position in law?', FATES, ['Which kind of Bill is it, and which House or office acts next?']), 2),
  v(which('mcq-special-wrong', 'c3', 'medium', 'Money Bills, joint sittings, ordinances and amendments', SPECIAL, false, ['Test each statement against the special rule for that kind of law.']), 2),
  scenes('mcq-delegated-valid', 'c5', 'medium', 'What is the result?', VALID, ['Find the power given by the Act, then see whether it was kept to.']),
  which('mcq-limits-wrong', 'c5', 'medium', 'the limits on delegated legislation', LIMITS, false, ['Delegated law sits below its Act and below the Constitution.']),
  match('mcq-match-parts', 'c6', 'medium', 'Part of an Act', 'What it does', PAIRS, ['Fix the entries you are sure of first.']),
  scenes('mcq-words-effect', 'c7', 'medium', 'What is the answer?', WORDS, ['Pick out the one word on which the answer turns.'], ['The Act is invented for this question.']),
  v(tf('tf-special', 'c3', 'medium', SPECIAL, ['Which kind of Bill or law is it about?']), 2),
  tf('tf-parts', 'c6', 'medium', PARTS, ['Does this part make the rule, limit it, or only explain it?']),
  // Complex
  judge3('mcq-bill-three', 'c2', 'complex', 'the making of an Act', BILLS, ['Judge each statement on its own before you look at the options.']),
  ordinanceEnd,
  specialMajority,
  judge3('mcq-delegated-three', 'c4', 'complex', 'primary and delegated legislation', DELEGATED, ['Judge each statement on its own before you look at the options.']),
  judge3('mcq-limits-three', 'c5', 'complex', 'the control of delegated legislation', LIMITS, ['Judge each statement on its own before you look at the options.']),
  readFee,
  readPenalty,
];

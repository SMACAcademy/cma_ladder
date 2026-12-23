/** L22 Courts, tribunals and settling disputes: every template of the topic. */
import type { Template } from '../api';
import { appealPath, lowestCourt, placeOfSuit } from './L22.numbers';
import { ARTICLES, ARTICLE_PAIRS, FORUMS, METHODS, OUTCOMES, PAIRS, POWERS, RULINGS } from './L22.scenes';
import { ADR, CIVIL, CRIMINAL, LOK, PRECEDENT, TOP, judge3, match, scenes, tf, which } from './L22.shared';

const ACT_1996 = ['The Act of 1996 means the Arbitration and Conciliation Act, 1996.'];
const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';

/** Raise the version of a template whose bank has changed. */
const v = <Q extends Template>(t: Q, version: number): Q => ({ ...t, version });

export const templates: Template[] = [
  // Easy
  v(scenes('mcq-which-power', 'c1', 'easy', 'Which power of the court is used here?', POWERS, ['Is the case new, on appeal, or not a dispute at all?']), 2),
  v(which('mcq-civil-right', 'c2', 'easy', 'civil courts', CIVIL, true, ['Think of the place, the value and the subject of the suit.']), 2),
  which('mcq-criminal-right', 'c3', 'easy', 'criminal courts and the criminal laws', CRIMINAL, true, ['Keep apart the laws on offences, procedure and evidence, and the limits of each court.']),
  scenes('mcq-which-forum', 'c4', 'easy', 'Which forum deals with this?', FORUMS, ['What is the dispute about: a company, a tax, a loan, a purchase, the environment or a job?']),
  scenes('mcq-which-method', 'c5', 'easy', 'Which way of settling the dispute is this?', METHODS, ['Who decides: a judge, a chosen person, or the parties themselves?'], ACT_1996),
  which('mcq-lok-right', 'c6', 'easy', 'Lok Adalats', LOK, true, ['A Lok Adalat works by settlement and costs the parties little.']),
  tf('tf-lok-adalat', 'c6', 'easy', LOK, ['A Lok Adalat works by settlement.']),
  // Medium
  v(which('mcq-top-wrong', 'c1', 'medium', 'the Supreme Court and the High Courts', TOP, false, ['Test each statement against the powers of the two courts and the hierarchy.']), 2),
  scenes('mcq-which-article', 'c1', 'medium', 'Which Article of the Constitution deals with this?', ARTICLES, ['Which court is it, and is it hearing, supervising, punishing or looking again?']),
  match('mcq-match-articles', 'c1', 'medium', 'Article of the Constitution', 'What it deals with', ARTICLE_PAIRS, ['Fix the entries you are sure of first.']),
  match('mcq-match-appeal', 'c4', 'medium', 'Decision of', 'First appeal lies to', PAIRS, ['Start with the forum whose appellate body carries a similar name.']),
  scenes('mcq-adr-outcome', 'c5', 'medium', 'What is the position in law?', OUTCOMES, ['Which method is it, and does it end in a decision or in an agreement?'], ACT_1996),
  which('mcq-lok-wrong', 'c6', 'medium', 'Lok Adalats', LOK, false, ['Keep an ordinary Lok Adalat apart from a Permanent one.']),
  scenes('mcq-precedent-case', 'c7', 'medium', 'What is the position in law?', RULINGS, ['Compare the rank of the two courts, then the facts.']),
  v(which('mcq-adr-wrong', 'c5', 'medium', 'arbitration, conciliation and mediation', ADR, false, ['Only one of the three ends in a decision by the neutral person.'], ACT_1996), 2),
  tf('tf-precedent', 'c7', 'medium', PRECEDENT, ['Precedent binds downwards.']),
  tf('tf-criminal', 'c3', 'medium', CRIMINAL, ['Keep apart the laws on offences, procedure and evidence, and the limits of each court.']),
  // Complex
  placeOfSuit,
  lowestCourt,
  appealPath,
  v(judge3('mcq-courts-three', 'c1', 'complex', 'the higher courts', TOP, [ONE_BY_ONE]), 2),
  v(judge3('mcq-adr-three', 'c5', 'complex', 'arbitration, conciliation and mediation', ADR, [ONE_BY_ONE], ACT_1996), 2),
  judge3('mcq-precedent-three', 'c7', 'complex', 'precedent', PRECEDENT, [ONE_BY_ONE]),
];

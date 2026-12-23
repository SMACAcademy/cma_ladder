/**
 * E28 VUCAFU: question templates, all four-option MCQs as in the Paper 4 exam. The banks and figures live in helper files;
 * only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as figures from './E28.numbers';
import * as words from './E28.words';

export const templates: Template[] = [
  // easy
  words.lettersTemplate,
  words.meaningTemplate,
  words.vuTemplate,
  words.caTemplate,
  words.fnTemplate,
  words.answerTemplate,
  // medium
  words.originTemplate,
  words.differTemplate,
  words.findVuTemplate,
  words.findCaTemplate,
  words.findFnTemplate,
  words.respondTemplate,
  figures.maximaxTemplate,
  // complex
  words.pairOneTemplate,
  words.pairTwoTemplate,
  words.differTwoTemplate,
  words.whichTemplate,
  words.planTemplate,
  figures.minimaxTemplate,
  figures.bufferTemplate,
];

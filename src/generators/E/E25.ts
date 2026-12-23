/**
 * E25 Commercial banks and credit creation: question templates, all four-option MCQs as in the Paper 4 exam.
 * The banks and figures live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as figures from './E25.numbers';
import * as words from './E25.words';

export const templates: Template[] = [
  // easy
  words.principleTemplate,
  words.depositTemplate,
  words.serviceTemplate,
  words.sideTemplate,
  figures.firstLoanTemplate,
  figures.multiplierTemplate,
  // medium
  words.depositFactsTemplate,
  words.loanTemplate,
  words.serviceSpotTemplate,
  words.kindTemplate,
  words.sideSortTemplate,
  words.creditFactsTemplate,
  words.limitSortTemplate,
  figures.overdraftTemplate,
  figures.missingTemplate,
  figures.totalTemplate,
  figures.createdTemplate,
  figures.roundTemplate,
  // complex
  words.bankFactsTemplate,
  words.loanPairTemplate,
  words.kindFactsTemplate,
  words.limitTemplate,
  figures.afterTemplate,
  figures.ratioTemplate,
  figures.changeTemplate,
  figures.excessTemplate,
];

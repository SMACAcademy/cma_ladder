/**
 * E24 Demand forecasting: question templates, all four-option MCQs as in the Paper 4 exam. The banks and figures
 * live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as figures from './E24.numbers';
import * as words from './E24.words';

export const templates: Template[] = [
  // easy
  words.purposeTemplate,
  words.runTemplate,
  words.methodTemplate,
  words.experimentTemplate,
  figures.movingAverageTemplate,
  figures.surveyTemplate,
  // medium
  words.purposeTwoTemplate,
  words.runSortTemplate,
  words.meritTemplate,
  words.newProductTemplate,
  figures.trendTemplate,
  figures.growthTemplate,
  figures.slopeTemplate,
  figures.lineTemplate,
  figures.expectedTemplate,
  figures.effectTemplate,
  // complex
  words.runStatementsTemplate,
  words.methodPairTemplate,
  words.choiceTemplate,
  figures.movingChangeTemplate,
  figures.fitForecastTemplate,
  figures.opinionTemplate,
  figures.priceTestTemplate,
];

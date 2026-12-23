/**
 * E02 Basic problems, wealth and production: question templates, all four-option MCQs as in the Paper 4 exam. Word
 * questions come from banks of scenes, items and statements; the wrong options of the figure questions
 * are the exact results of named slips. Only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as figures from './E02.figures';
import * as market from './E02.market';
import * as ppc from './E02.ppc';
import * as words from './E02.words';

export const templates: Template[] = [
  // easy
  words.problemTemplate,
  ppc.ppcTermTemplate,
  market.systemFeatureTemplate,
  words.nationTemplate,
  words.productionTemplate,
  words.factorTemplate,
  words.investTemplate,
  // medium
  ppc.opportunityCostTemplate,
  words.marketTemplate,
  words.systemSpotTemplate,
  words.stockTemplate,
  words.marxTemplate,
  figures.netInvestmentTemplate,
  // complex
  words.problemPairTemplate,
  ppc.ppcEventTemplate,
  market.techniqueTemplate,
  words.systemPairTemplate,
  words.wealthTwoTemplate,
  figures.capitalStockTemplate,
  words.meansTemplate,
] as Template[];

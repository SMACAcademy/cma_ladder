/**
 * E26 The central bank and the money market: question templates, all four-option MCQs as in the Paper 4 exam.
 * The banks and figures live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as figures from './E26.numbers';
import * as words from './E26.words';

export const templates: Template[] = [
  // easy
  words.rbiTemplate,
  words.functionTemplate,
  words.featureTemplate,
  words.paperTemplate,
  words.marketTemplate,
  figures.gainTemplate,
  // medium
  words.centralSortTemplate,
  words.governmentTemplate,
  words.functionSpotTemplate,
  words.lastFactsTemplate,
  words.featureTwoTemplate,
  words.lengthTemplate,
  words.sectorTemplate,
  figures.clearingTemplate,
  figures.resaleTemplate,
  figures.discountTemplate,
  // complex
  words.functionPairTemplate,
  words.lastPickTemplate,
  words.structureTemplate,
  words.choiceTemplate,
  figures.shortfallTemplate,
];

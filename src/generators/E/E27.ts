/**
 * E27 PESTEL analysis: question templates, all four-option MCQs as in the Paper 4 exam. The banks live in the helper
 * file; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as words from './E27.words';

export const templates: Template[] = [
  // easy
  words.sideTemplate,
  words.nearTemplate,
  words.lettersTemplate,
  words.governTemplate,
  words.peopleTemplate,
  words.natureTemplate,
  // medium
  words.internalTemplate,
  words.ringTemplate,
  words.findGovernTemplate,
  words.findPeopleTemplate,
  words.findNatureTemplate,
  words.effectTemplate,
  words.useTemplate,
  words.limitsTemplate,
  // complex
  words.outsideTemplate,
  words.macroTemplate,
  words.governPairTemplate,
  words.peoplePairTemplate,
  words.naturePairTemplate,
  words.responseTemplate,
  words.limitTemplate,
  words.limitsTwoTemplate,
];

/**
 * E17 Money: types, features and functions: question templates, all one-mark, four-option MCQs. Numeric
 * templates offer the exact results of named slips; word templates cover barter, the types and functions of
 * money, the quantity theory and inflation. Only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { aggregateTemplate, valueOfMoneyTemplate } from './E17.figures';
import { cambridgeDemandTemplate, cambridgeKTemplate, cambridgePriceTemplate, fisherNewPriceTemplate, fisherVelocityTemplate } from './E17.numeric';
import { keynesMotiveTemplate, moneyFunctionTemplate, qualityTemplate } from './E17.theory';
import {
  barterPairTemplate,
  barterTemplate,
  causePairTemplate,
  causeTemplate,
  contingentTemplate,
  costPushTemplate,
  fisherFactsTemplate,
  groupTemplate,
  kindFactsTemplate,
  kindTemplate,
  supplyFactsTemplate,
  theoryTemplate,
} from './E17.words';

export const templates: Template[] = [
  // easy
  barterTemplate,
  kindTemplate,
  moneyFunctionTemplate,
  qualityTemplate,
  fisherVelocityTemplate,
  cambridgeDemandTemplate,
  keynesMotiveTemplate,
  causeTemplate,
  // medium
  groupTemplate,
  kindFactsTemplate,
  aggregateTemplate,
  valueOfMoneyTemplate,
  fisherFactsTemplate,
  cambridgeKTemplate,
  theoryTemplate,
  costPushTemplate,
  // complex
  barterPairTemplate,
  contingentTemplate,
  supplyFactsTemplate,
  fisherNewPriceTemplate,
  cambridgePriceTemplate,
  causePairTemplate,
] as Template[];

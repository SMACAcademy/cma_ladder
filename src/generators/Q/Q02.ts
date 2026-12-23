/**
 * Q02 Indices and logarithms: question templates. Every template is a one-mark, four-option MCQ
 * whose wrong options are the results of named slips. The templates live in helper files; only
 * this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  bothSidesTemplate,
  cubeOfIndexSumTemplate,
  cyclicTemplate,
  equalPowersTemplate,
  fractionalValueTemplate,
  indexChainTemplate,
  mixedBasesTemplate,
  monomialTemplate,
  negativeFractionTemplate,
  productQuotientTemplate,
  sameBaseTemplate,
  zeroNegativeTemplate,
} from './Q02.indices';
import {
  basePowerTemplate,
  chainTemplate,
  coefficientEquationTemplate,
  combineLogsTemplate,
  convertFormsTemplate,
  findBaseOrNumberTemplate,
  givenBaseTemplate,
  givenValuesTemplate,
  growthTemplate,
  logValueTemplate,
  logsInIndexTemplate,
  mixedBaseEquationTemplate,
  nestedEquationTemplate,
  reciprocalSumTemplate,
  relationOfTwoTemplate,
  specialValuesTemplate,
  sumEquationTemplate,
  toWholeTemplate,
} from './Q02.logs';
import { antilogTemplate, characteristicTemplate, digitsTemplate, shiftPointTemplate } from './Q02.tables';

export const templates: Template[] = [
  // easy
  productQuotientTemplate,
  zeroNegativeTemplate,
  fractionalValueTemplate,
  sameBaseTemplate,
  logValueTemplate,
  convertFormsTemplate,
  combineLogsTemplate,
  characteristicTemplate,
  coefficientEquationTemplate,
  // medium
  mixedBasesTemplate,
  monomialTemplate,
  negativeFractionTemplate,
  bothSidesTemplate,
  findBaseOrNumberTemplate,
  specialValuesTemplate,
  givenValuesTemplate,
  chainTemplate,
  basePowerTemplate,
  shiftPointTemplate,
  sumEquationTemplate,
  nestedEquationTemplate,
  // complex
  cyclicTemplate,
  equalPowersTemplate,
  toWholeTemplate,
  givenBaseTemplate,
  reciprocalSumTemplate,
  digitsTemplate,
  antilogTemplate,
  mixedBaseEquationTemplate,
  growthTemplate,
  cubeOfIndexSumTemplate,
  indexChainTemplate,
  logsInIndexTemplate,
  relationOfTwoTemplate,
] as Template[];

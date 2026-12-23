/**
 * E18 Credit control: question templates, all one-mark, four-option MCQs, on the central bank's quantitative
 * and qualitative tools. Numeric templates offer the exact results of named slips. How banks create credit is
 * E25's subject, and the other work of the central bank is E26's. Only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { bondPriceTemplate, bondYieldTemplate, extraInterestTemplate, fundsAfterChangeTemplate, lendableFundsTemplate, lendingRateTemplate, newRatioTemplate, ratioAndSaleTemplate } from './E18.figures';
import {
  bankRateTemplate,
  limitsTemplate,
  omoTemplate,
  quantitativeTemplate,
  rightPolicyTemplate,
  selectiveMethodTemplate,
  selectiveTemplate,
  squeezeTemplate,
  toolPairTemplate,
  toolTemplate,
  whyFailedTemplate,
} from './E18.words';

export const templates: Template[] = [
  // easy
  quantitativeTemplate,
  toolTemplate,
  bankRateTemplate,
  extraInterestTemplate,
  lendableFundsTemplate,
  selectiveMethodTemplate,
  // medium
  lendingRateTemplate,
  omoTemplate,
  bondYieldTemplate,
  fundsAfterChangeTemplate,
  selectiveTemplate,
  squeezeTemplate,
  rightPolicyTemplate,
  // complex
  toolPairTemplate,
  bondPriceTemplate,
  newRatioTemplate,
  ratioAndSaleTemplate,
  whyFailedTemplate,
  limitsTemplate,
] as Template[];

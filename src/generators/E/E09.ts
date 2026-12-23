/**
 * E09 Perfect competition: question templates. Every template is a one-mark, four-option MCQ, as in
 * the Paper 4 exam; figure questions offer the results of named slips as the wrong options, and
 * curves are given in words or tables. The templates live in helper files; only this file is picked
 * up by the catalogue.
 */
import type { Template } from '../api';
import { featurePairTemplate, featureSceneTemplate } from './E09.features';
import {
  longRunCheckTemplate,
  longRunPriceTemplate,
  lossAfterBestChoiceTemplate,
  marginalRevenueTemplate,
  marketPriceTemplate,
  maximumProfitTemplate,
  normalProfitPriceTemplate,
  numberOfFirmsTemplate,
  outputFromMcTemplate,
  priceThenProfitTemplate,
  profitOrLossTemplate,
  shutDownPriceTemplate,
  twoCrossingsTemplate,
} from './E09.figures';
import {
  closestMarketTemplate,
  entryExitTemplate,
  equilibriumConditionsTemplate,
  featureTemplate,
  firmDemandCurveTemplate,
  longRunConditionTemplate,
  priceAgainstCostsTemplate,
  priceTakerReasonTemplate,
} from './E09.words';

export const templates: Template[] = [
  // easy
  featureTemplate,
  closestMarketTemplate,
  firmDemandCurveTemplate,
  marginalRevenueTemplate,
  equilibriumConditionsTemplate,
  profitOrLossTemplate,
  priceAgainstCostsTemplate,
  longRunConditionTemplate,
  // medium
  featureSceneTemplate,
  priceTakerReasonTemplate,
  marketPriceTemplate,
  outputFromMcTemplate,
  maximumProfitTemplate,
  normalProfitPriceTemplate,
  shutDownPriceTemplate,
  longRunPriceTemplate,
  entryExitTemplate,
  // complex
  featurePairTemplate,
  twoCrossingsTemplate,
  priceThenProfitTemplate,
  lossAfterBestChoiceTemplate,
  numberOfFirmsTemplate,
  longRunCheckTemplate,
] as Template[];

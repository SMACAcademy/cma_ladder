/**
 * Q26 Index numbers: question templates. Every template is a one-mark, four-option MCQ whose wrong
 * options are the results of named slips. The templates live in helper files so each stays
 * readable; only this file is picked up by the catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import {
  laspeyresQuantityTemplate,
  laspeyresTemplate,
  missingPriceTemplate,
  paascheTemplate,
  priceRelativeTemplate,
  quantityRelativeTemplate,
  simpleAggregateTemplate,
  valueIndexTemplate,
} from './Q26.aggregate';
import {
  baseShiftTemplate,
  chainFromLinksTemplate,
  chainShiftedTemplate,
  linkFromFixedTemplate,
  pointsVsPercentTemplate,
} from './Q26.chain';
import {
  realWageChangeTemplate,
  realWageTemplate,
  wageToMaintainTemplate,
} from './Q26.deflate';
import { fisherQuantityTemplate } from './Q26.quantity';
import {
  methodFromFormulaTemplate,
  problemTemplate,
  trueStatementTemplate,
} from './Q26.theory';
import {
  bowleyTemplate,
  familyBudgetTemplate,
  fisherFromIndicesTemplate,
  fisherTableTemplate,
  geoMeanTemplate,
  meanOfRelativesTemplate,
  missingWeightTemplate,
  paascheFromFisherTemplate,
  weightedRelativesTemplate,
} from './Q26.weighted';

export const templates: Template[] = [
  // easy
  priceRelativeTemplate,
  quantityRelativeTemplate,
  simpleAggregateTemplate,
  valueIndexTemplate,
  laspeyresTemplate,
  paascheTemplate,
  methodFromFormulaTemplate,
  fisherFromIndicesTemplate,
  pointsVsPercentTemplate,
  realWageTemplate,
  trueStatementTemplate,
  // medium
  meanOfRelativesTemplate,
  weightedRelativesTemplate,
  familyBudgetTemplate,
  laspeyresQuantityTemplate,
  fisherTableTemplate,
  bowleyTemplate,
  geoMeanTemplate,
  problemTemplate,
  chainFromLinksTemplate,
  linkFromFixedTemplate,
  baseShiftTemplate,
  wageToMaintainTemplate,
  // complex
  missingWeightTemplate,
  missingPriceTemplate,
  paascheFromFisherTemplate,
  fisherQuantityTemplate,
  chainShiftedTemplate,
  realWageChangeTemplate,
] as Template[];

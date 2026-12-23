/**
 * E04 Consumer behaviour: question templates. Every template is a one-mark, four-option MCQ, as in
 * the Paper 4 exam; numeric questions offer the exact results of named slips as the wrong options.
 * The templates live in helper files by idea; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as law from './E04.law';
import {
  onePurchaseTemplate,
  priceFallTemplate,
  surplusFromTableTemplate,
  surplusTriangleTemplate,
  unitsBoughtTemplate,
} from './E04.surplus';
import {
  allocateTemplate,
  equalRatioTemplate,
  lawAssumptionsTemplate,
  lawStatementTemplate,
  muFromTuTemplate,
  partialScheduleTemplate,
  rearrangeTemplate,
  relationTemplate,
  scheduleShowingLawTemplate,
  tuFromMuTemplate,
  utilityMeaningTemplate,
  wantFeatureTemplate,
} from './E04.utility';

export const templates: Template[] = [
  // easy
  wantFeatureTemplate,
  muFromTuTemplate,
  tuFromMuTemplate,
  lawStatementTemplate,
  equalRatioTemplate,
  onePurchaseTemplate,
  unitsBoughtTemplate,
  law.lawUseTemplate,
  law.consumptionTemplate,
  // medium
  utilityMeaningTemplate,
  relationTemplate,
  lawAssumptionsTemplate,
  rearrangeTemplate,
  surplusFromTableTemplate,
  surplusTriangleTemplate,
  law.lawExceptionsTemplate,
  law.consumptionPairTemplate,
  // complex
  partialScheduleTemplate,
  scheduleShowingLawTemplate,
  allocateTemplate,
  priceFallTemplate,
  law.lawTwoTemplate,
  law.lawUsePairTemplate,
] as Template[];

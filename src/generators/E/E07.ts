/**
 * E07 Theory of cost: question templates. Paper 4 is MCQ-only in the exam, so all but two templates
 * are one-mark MCQs, and numeric ideas offer the results of named slips as the wrong options. Curves
 * are given in words or as tables. The templates live in helper files by idea; only this file is
 * picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  costSceneTemplate,
  costTermTemplate,
  economicProfitTemplate,
  explicitOrImplicitTemplate,
  fixedOrVariableTemplate,
  opportunityCostTemplate,
  profitVerdictTemplate,
  tfShortLongTemplate,
} from './E07.concepts';
import {
  internalKindTemplate,
  internalOrExternalTemplate,
  longRunStatementsTemplate,
  longRunTermTemplate,
  optimumOutputTemplate,
  plantChoiceTemplate,
  scaleGridTemplate,
  scaleStatementsTemplate,
  tfScaleTemplate,
} from './E07.long';
import {
  afcNewOutputTemplate,
  atcAfterNextUnitTemplate,
  atcFromScheduleTemplate,
  avcFromTotalTemplate,
  curveInWordsTemplate,
  diminishingReturnsTemplate,
  fixedCostRiseTemplate,
  lowestAtcTemplate,
  marginalCostTemplate,
  mcFromAveragesTemplate,
  mcOverRangeTemplate,
  totalFromAveragesTemplate,
} from './E07.short';

export const templates: Template[] = [
  // easy
  explicitOrImplicitTemplate,
  costTermTemplate,
  fixedOrVariableTemplate,
  atcFromScheduleTemplate,
  afcNewOutputTemplate,
  marginalCostTemplate,
  curveInWordsTemplate,
  longRunTermTemplate,
  internalOrExternalTemplate,
  // medium
  economicProfitTemplate,
  opportunityCostTemplate,
  costSceneTemplate,
  tfShortLongTemplate,
  avcFromTotalTemplate,
  mcOverRangeTemplate,
  mcFromAveragesTemplate,
  atcAfterNextUnitTemplate,
  plantChoiceTemplate,
  internalKindTemplate,
  // complex
  profitVerdictTemplate,
  totalFromAveragesTemplate,
  diminishingReturnsTemplate,
  fixedCostRiseTemplate,
  lowestAtcTemplate,
  longRunStatementsTemplate,
  optimumOutputTemplate,
  scaleStatementsTemplate,
  tfScaleTemplate,
  scaleGridTemplate,
] as Template[];

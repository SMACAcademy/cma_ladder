/**
 * Q29 Time series and moving averages: question templates. Every template is a one-mark, four-option
 * MCQ whose wrong options are the results of named slips. The templates live in helper files so each
 * stays readable; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { additiveMissingTemplate, additiveValueTemplate, multiplicativeMissingTemplate, multiplicativeValueTemplate } from './Q29.models';
import {
  bestPeriodTemplate,
  centredFromTotalsTemplate,
  centredMissingTemplate,
  centredTableTemplate,
  figureFromAveragesTemplate,
  fluctuationCentredTemplate,
  fluctuationTableTemplate,
  fluctuationTemplate,
  howManyTemplate,
  latestFromWeightedTemplate,
  nextAverageTemplate,
  oddAverageTemplate,
  placementTemplate,
  weightRatioTemplate,
  weightedTemplate,
} from './Q29.moving';
import { componentTemplate, trueStatementTemplate } from './Q29.theory';

export const templates: Template[] = [
  // easy
  componentTemplate,
  additiveValueTemplate,
  oddAverageTemplate,
  howManyTemplate,
  placementTemplate,
  weightedTemplate,
  fluctuationTemplate,
  // medium
  trueStatementTemplate,
  additiveMissingTemplate,
  multiplicativeValueTemplate,
  nextAverageTemplate,
  centredFromTotalsTemplate,
  weightRatioTemplate,
  bestPeriodTemplate,
  fluctuationTableTemplate,
  // complex
  multiplicativeMissingTemplate,
  figureFromAveragesTemplate,
  centredTableTemplate,
  centredMissingTemplate,
  latestFromWeightedTemplate,
  fluctuationCentredTemplate,
] as Template[];

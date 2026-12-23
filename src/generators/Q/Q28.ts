/**
 * Q28 Skewness: question templates. Every template is a one-mark, four-option MCQ whose wrong
 * options are the results of named slips. The templates live in helper files so each stays readable;
 * only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  averageFromCoefficientTemplate,
  meanFromCvTemplate,
  medianFromBowleyTemplate,
  modeFromCvTemplate,
  quartileFromBowleyTemplate,
  sdFromCoefficientTemplate,
} from './Q28.back';
import { bowleyListTemplate, bowleyQdTemplate, bowleyTableTemplate, bowleyTemplate } from './Q28.bowley';
import { pearsonMedianSumsTemplate, pearsonMedianTemplate, pearsonModeTemplate, pearsonRawTemplate, pearsonSumsTemplate, pearsonVarianceTemplate } from './Q28.pearson';
import { averagesForShapeTemplate, mostSkewedTemplate, shapeFromAveragesTemplate, shapeFromQuartilesTemplate, shapeFromSceneTemplate, trueStatementTemplate } from './Q28.theory';

export const templates: Template[] = [
  // easy
  shapeFromSceneTemplate,
  shapeFromAveragesTemplate,
  shapeFromQuartilesTemplate,
  pearsonModeTemplate,
  pearsonMedianTemplate,
  bowleyTemplate,
  // medium
  trueStatementTemplate,
  averagesForShapeTemplate,
  pearsonVarianceTemplate,
  pearsonSumsTemplate,
  mostSkewedTemplate,
  bowleyListTemplate,
  bowleyQdTemplate,
  averageFromCoefficientTemplate,
  sdFromCoefficientTemplate,
  medianFromBowleyTemplate,
  // complex
  pearsonRawTemplate,
  pearsonMedianSumsTemplate,
  bowleyTableTemplate,
  quartileFromBowleyTemplate,
  modeFromCvTemplate,
  meanFromCvTemplate,
] as Template[];

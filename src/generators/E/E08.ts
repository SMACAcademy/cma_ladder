/**
 * E08 Markets, revenue concepts and pricing strategies: question templates. Every template is a
 * one-mark, four-option MCQ, as in the Paper 4 exam. Numeric templates offer the exact results of
 * named slips (AR for MR, AR = MC for MR = MC, minimum ATC for the shut-down price); curves are given
 * as schedules or straight-line equations. The templates live in helper files; only this file is
 * picked up by the catalogue.
 */
import type { Template } from '../api';
import { firmAimTemplate, strategyPairTemplate, strategySceneTemplate, strategyStatementsTemplate } from './E08.pricing';
import {
  arVsMrTemplate,
  elasticityFromRevenueTemplate,
  lossOnEarlierTemplate,
  mrFromElasticityTemplate,
  mrScheduleTemplate,
  mrStepTemplate,
  profitFunctionsTemplate,
  profitTableTemplate,
  shutdownLossTemplate,
  shutdownPriceTemplate,
  trMaxTemplate,
} from './E08.numeric';
import {
  classifyExampleTemplate,
  marketClassesTemplate,
  marketMeaningTemplate,
  mrSignTemplate,
  principleTemplate,
  revenueTermsTemplate,
  shutdownDecisionTemplate,
  straightLineTemplate,
  structureFeatureTemplate,
  structureTraitsTemplate,
} from './E08.theory';

export const templates: Template[] = [
  // easy
  marketMeaningTemplate,
  marketClassesTemplate,
  structureFeatureTemplate,
  revenueTermsTemplate,
  arVsMrTemplate,
  mrStepTemplate,
  mrSignTemplate,
  principleTemplate,
  strategySceneTemplate,
  // medium
  classifyExampleTemplate,
  structureTraitsTemplate,
  mrScheduleTemplate,
  trMaxTemplate,
  mrFromElasticityTemplate,
  shutdownDecisionTemplate,
  strategyStatementsTemplate,
  firmAimTemplate,
  // complex
  lossOnEarlierTemplate,
  elasticityFromRevenueTemplate,
  straightLineTemplate,
  profitTableTemplate,
  profitFunctionsTemplate,
  shutdownPriceTemplate,
  shutdownLossTemplate,
  strategyPairTemplate,
] as Template[];

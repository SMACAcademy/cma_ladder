/**
 * E06 Theory of production: question templates. Every template is a one-mark, four-option MCQ, as in
 * the Paper 4 exam; schedule questions offer the results of named slips as the wrong options, and
 * curves are given as tables or in words. The templates live in helper files by idea; only this file
 * is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  factorRewardTemplate,
  isItProductionTemplate,
  landOrLabourTemplate,
} from './E06.factors';
import { capitalTwoTemplate, featureTemplate, lawsTwoTemplate, roleTemplate, taskPairTemplate, taskTemplate } from './E06.words';
import { returnsFromPercentTemplate, returnsFromTableTemplate, scaleCausesTemplate } from './E06.scale';
import {
  apAfterHireTemplate,
  apFromTpTemplate,
  functionIdeasTemplate,
  lawIdeasTemplate,
  marginalFallsFromTemplate,
  mpFromApTemplate,
  mpFromTpTemplate,
  mpMeetsApTemplate,
  shortOrLongRunTemplate,
  stageFromBehaviourTemplate,
  stageFromScheduleTemplate,
  stageTwoRangeTemplate,
  tpFromMpTemplate,
} from './E06.schedule';

export const templates: Template[] = [
  // easy
  factorRewardTemplate,
  featureTemplate,
  roleTemplate,
  shortOrLongRunTemplate,
  mpFromTpTemplate,
  apFromTpTemplate,
  tpFromMpTemplate,
  returnsFromPercentTemplate,
  // medium
  isItProductionTemplate,
  landOrLabourTemplate,
  taskTemplate,
  functionIdeasTemplate,
  mpFromApTemplate,
  mpMeetsApTemplate,
  stageFromBehaviourTemplate,
  marginalFallsFromTemplate,
  scaleCausesTemplate,
  // complex
  apAfterHireTemplate,
  stageFromScheduleTemplate,
  stageTwoRangeTemplate,
  lawIdeasTemplate,
  returnsFromTableTemplate,
  capitalTwoTemplate,
  taskPairTemplate,
  lawsTwoTemplate,
] as Template[];

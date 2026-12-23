/**
 * E11 Monopolistic competition, oligopoly and duopoly: question templates, all one-mark, four-option MCQs.
 * Theory banks use named confusions as wrong options, and schedule questions use the exact results of named
 * slips. Curves are given in words or tables. Only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  equilibriumConditionsTemplate,
  excessCapacityTemplate,
  featureTermTemplate,
  longRunStatementsTemplate,
  marketCompareTemplate,
  marketSceneTemplate,
  profitScheduleTemplate,
  sellingCostGainTemplate,
  sellingOrProductionTemplate,
  shortRunLossTemplate,
  supernormalProfitTemplate,
} from './E11.monopolistic';
import {
  cartelStatementsTemplate,
  kinkedCostChangeTemplate,
  kinkedStatementsTemplate,
  oligopolyStatementsTemplate,
} from './E11.oligopoly';
import { conductTemplate, cournotOutputTemplate, duopolyFactsTemplate, duopolyModelTemplate, duopolyPairTemplate, oligopolyFeatureTemplate, twoCurvesTemplate } from './E11.words';

export const templates: Template[] = [
  // easy
  featureTermTemplate,
  marketSceneTemplate,
  sellingOrProductionTemplate,
  supernormalProfitTemplate,
  oligopolyFeatureTemplate,
  conductTemplate,
  // medium
  shortRunLossTemplate,
  equilibriumConditionsTemplate,
  longRunStatementsTemplate,
  oligopolyStatementsTemplate,
  kinkedStatementsTemplate,
  cartelStatementsTemplate,
  twoCurvesTemplate,
  duopolyModelTemplate,
  cournotOutputTemplate,
  // complex
  marketCompareTemplate,
  sellingCostGainTemplate,
  profitScheduleTemplate,
  excessCapacityTemplate,
  kinkedCostChangeTemplate,
  duopolyPairTemplate,
  duopolyFactsTemplate,
] as Template[];

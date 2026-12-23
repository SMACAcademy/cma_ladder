/**
 * E05 Supply and market equilibrium: question templates. Every template is a one-mark, four-option
 * MCQ, as in the Paper 4 exam; numeric questions offer the results of named slips as the wrong
 * options. The templates live in helper files by idea; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  demandShiftTemplate,
  equilibriumPriceTemplate,
  equilibriumQuantityTemplate,
  excessAtPriceTemplate,
  scheduleEquilibriumTemplate,
  scheduleShiftTemplate,
} from './E05.market';
import {
  arcElasticityTemplate,
  capacityTemplate,
  elasticityAtEquilibriumTemplate,
  functionShiftTemplate,
  marketSupplyTemplate,
  percentElasticityTemplate,
  pointElasticityTemplate,
  priceForElasticityTemplate,
  quantityChangeTemplate,
  supplyFunctionTemplate,
} from './E05.supply';
import {
  bothShiftTemplate,
  degreeTemplate,
  determinantTemplate,
  directionTemplate,
  elasticityFactorTemplate,
  lawTemplate,
  movementOrShiftTemplate,
  offeredNotSoldTemplate,
  shiftEffectTemplate,
  timePeriodTemplate,
  unknownShiftsTemplate,
  whichShiftsTemplate,
} from './E05.theory';

export const templates: Template[] = [
  // easy
  offeredNotSoldTemplate,
  determinantTemplate,
  marketSupplyTemplate,
  supplyFunctionTemplate,
  movementOrShiftTemplate,
  percentElasticityTemplate,
  degreeTemplate,
  quantityChangeTemplate,
  timePeriodTemplate,
  scheduleEquilibriumTemplate,
  shiftEffectTemplate,
  // medium
  directionTemplate,
  lawTemplate,
  whichShiftsTemplate,
  arcElasticityTemplate,
  pointElasticityTemplate,
  elasticityFactorTemplate,
  equilibriumPriceTemplate,
  equilibriumQuantityTemplate,
  excessAtPriceTemplate,
  scheduleShiftTemplate,
  // complex
  functionShiftTemplate,
  priceForElasticityTemplate,
  elasticityAtEquilibriumTemplate,
  capacityTemplate,
  demandShiftTemplate,
  bothShiftTemplate,
  unknownShiftsTemplate,
] as Template[];

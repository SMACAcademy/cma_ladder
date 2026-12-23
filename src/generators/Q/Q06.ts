/**
 * Q06 Annuities, present and future value, sinking funds and perpetuity: question templates.
 * Every template is a one-mark, four-option MCQ whose wrong options are the results of named slips.
 * The templates live in helper files by concept; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  fvOrdinaryTemplate,
  fvPeriodicTemplate,
  fvThenGrowTemplate,
  instalmentTemplate,
  interestEarnedTemplate,
  loanBalanceTemplate,
  pvOrdinaryTemplate,
  pvPeriodicTemplate,
  yearsByLogTemplate,
} from './Q06.annuity';
import { dueGapTemplate, duePaymentTemplate, fvDueTemplate, pvDuePeriodicTemplate, pvDueTemplate } from './Q06.due';
import {
  cashOrInstalmentsTemplate,
} from './Q06.choice';
import {
  perpetuityPaymentTemplate,
  perpetuityTemplate,
} from './Q06.perpetuity';
import { pvSinglePeriodicTemplate, pvSingleTemplate, pvTwoSumsTemplate, discountFactorTemplate } from './Q06.single';
import { replacementFundTemplate, risingCostFundTemplate, sinkingFundTemplate } from './Q06.sinking';
import { definitionTemplate, formulaTemplate, situationTemplate } from './Q06.words';

export const templates: Template[] = [
  // easy
  definitionTemplate,
  situationTemplate,
  formulaTemplate,
  fvOrdinaryTemplate,
  pvOrdinaryTemplate,
  fvDueTemplate,
  pvDueTemplate,
  sinkingFundTemplate,
  pvSingleTemplate,
  discountFactorTemplate,
  perpetuityTemplate,
  // medium
  fvPeriodicTemplate,
  interestEarnedTemplate,
  pvPeriodicTemplate,
  instalmentTemplate,
  dueGapTemplate,
  pvDuePeriodicTemplate,
  replacementFundTemplate,
  pvSinglePeriodicTemplate,
  pvTwoSumsTemplate,
  perpetuityPaymentTemplate,
  // complex
  loanBalanceTemplate,
  cashOrInstalmentsTemplate,
  yearsByLogTemplate,
  fvThenGrowTemplate,
  duePaymentTemplate,
  risingCostFundTemplate,
] as Template[];

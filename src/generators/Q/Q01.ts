/**
 * Q01 Ratio, proportion and variation: question templates. Every template is a one-mark, four-option MCQ
 * whose wrong options are the results of named slips. The templates live in helper files by
 * concept; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  componendoRootsTemplate,
  componendoSolveTemplate,
  componendoValueTemplate,
  continuedFourTemplate,
  continuedRatioTemplate,
  fourthProportionalTemplate,
  meanProportionalTemplate,
  proportionalChainTemplate,
  subtractToProportionTemplate,
  thirdProportionalTemplate,
  whichProportionTemplate,
} from './Q01.proportion';
import {
  addToDuplicateTemplate,
  combineRatiosTemplate,
  compoundPowersTemplate,
  compoundedRatioTemplate,
  divideInRatioTemplate,
  duplicateRatioTemplate,
  incomeSavingsTemplate,
  missingRatioTemplate,
  ratioChangeTemplate,
  simplifyRatioTemplate,
  subDuplicateTemplate,
} from './Q01.ratio';
import {
  directAndInverseTemplate,
  directVariationTemplate,
  fixedPerHeadTemplate,
  fixedPlusVaryingTemplate,
  inversePercentTemplate,
  inverseVariationTemplate,
  jointVariationTemplate,
  squareVariationTemplate,
  variationKindTemplate,
} from './Q01.variation';

export const templates: Template[] = [
  // easy
  simplifyRatioTemplate,
  divideInRatioTemplate,
  duplicateRatioTemplate,
  compoundedRatioTemplate,
  whichProportionTemplate,
  fourthProportionalTemplate,
  meanProportionalTemplate,
  componendoValueTemplate,
  variationKindTemplate,
  directVariationTemplate,
  inverseVariationTemplate,
  // medium
  combineRatiosTemplate,
  ratioChangeTemplate,
  subDuplicateTemplate,
  compoundPowersTemplate,
  continuedRatioTemplate,
  subtractToProportionTemplate,
  thirdProportionalTemplate,
  componendoSolveTemplate,
  squareVariationTemplate,
  inversePercentTemplate,
  jointVariationTemplate,
  // complex
  incomeSavingsTemplate,
  addToDuplicateTemplate,
  missingRatioTemplate,
  continuedFourTemplate,
  proportionalChainTemplate,
  componendoRootsTemplate,
  directAndInverseTemplate,
  fixedPlusVaryingTemplate,
  fixedPerHeadTemplate,
] as Template[];

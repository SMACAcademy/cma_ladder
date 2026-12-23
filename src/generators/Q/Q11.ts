/**
 * Q11 Sets and Venn diagrams: question templates. Every template is a one-mark,
 * four-option MCQ whose wrong options are the results of named slips. The templates live in helper
 * files by concept; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  divisibleByEitherTemplate,
  elementsFromRuleTemplate,
  equalOrEquivalentTemplate,
  kindOfSetTemplate,
  regionSizeTemplate,
  rosterFromRuleTemplate,
} from './Q11.kinds';
import {
  orderedPairTemplate,
  productIntersectionTemplate,
} from './Q11.relations';
import {
  powerSetCountTemplate,
  setLawsTemplate,
  setOperationTemplate,
  setTermsTemplate,
  subsetsBySizeTemplate,
  subsetsWithElementTemplate,
} from './Q11.sets';
import {
  threeSetExactlyTemplate,
  threeSetNoneTemplate,
  threeSetOnlyOneTemplate,
  threeSetUnionTemplate,
  twoSetNeitherTemplate,
  twoSetPercentTemplate,
  unionCountTemplate,
} from './Q11.venn';

export const templates: Template[] = [
  // easy
  setOperationTemplate,
  setTermsTemplate,
  unionCountTemplate,
  powerSetCountTemplate,
  orderedPairTemplate,
  rosterFromRuleTemplate,
  kindOfSetTemplate,
  // medium
  setLawsTemplate,
  twoSetNeitherTemplate,
  threeSetUnionTemplate,
  threeSetExactlyTemplate,
  subsetsWithElementTemplate,
  productIntersectionTemplate,
  equalOrEquivalentTemplate,
  elementsFromRuleTemplate,
  // complex
  twoSetPercentTemplate,
  threeSetNoneTemplate,
  threeSetOnlyOneTemplate,
  subsetsBySizeTemplate,
  regionSizeTemplate,
  divisibleByEitherTemplate,
] as Template[];

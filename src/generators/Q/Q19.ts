/**
 * Q19 Tables, diagrams and frequency distributions: question templates. All are one-mark,
 * four-option MCQs, as in the paper, whose wrong options are the results of named slips. The templates
 * live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { percentageBarTemplate, pieAngleTemplate, pieValueTemplate, twoWayMissingTemplate } from './Q19.charts';
import {
  classificationTypeTemplate,
  collectionMethodTemplate,
  collectionSuitsTemplate,
  diagramChoiceTemplate,
  primaryOrSecondaryTemplate,
  tablePartTemplate,
  variableMatchTemplate,
  variableTypeTemplate,
} from './Q19.data';
import {
  classBoundariesTemplate,
  classMarkTemplate,
  cumulativeFrequencyTemplate,
  frequencyDensityTemplate,
  frequencyFromCumulativeTemplate,
  largestClassTemplate,
  ogiveCountTemplate,
  ogivePointTemplate,
  ogiveValueTemplate,
  polygonEndsTemplate,
  relativeFrequencyTemplate,
  tallestBarTemplate,
} from './Q19.frequency';
import { tfGraphsTemplate, tfTablesTemplate } from './Q19.tf';

export const templates: Template[] = [
  // easy
  primaryOrSecondaryTemplate,
  collectionMethodTemplate,
  variableTypeTemplate,
  classificationTypeTemplate,
  tablePartTemplate,
  diagramChoiceTemplate,
  pieAngleTemplate,
  classMarkTemplate,
  relativeFrequencyTemplate,
  // medium
  collectionSuitsTemplate,
  variableMatchTemplate,
  pieValueTemplate,
  percentageBarTemplate,
  classBoundariesTemplate,
  cumulativeFrequencyTemplate,
  frequencyFromCumulativeTemplate,
  frequencyDensityTemplate,
  polygonEndsTemplate,
  ogivePointTemplate,
  tfTablesTemplate,
  tfGraphsTemplate,
  // complex
  twoWayMissingTemplate,
  largestClassTemplate,
  ogiveCountTemplate,
  ogiveValueTemplate,
  tallestBarTemplate,
] as Template[];

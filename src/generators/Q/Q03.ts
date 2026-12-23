/**
 * Q03 Quadratic equations: question templates. Every template is a one-mark, four-option MCQ whose wrong
 * options are the results of named slips. The templates live in helper files by concept; only this
 * file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  fourthPowerTemplate,
  leadingCoefficientTemplate,
  lotPriceTemplate,
  nestedRootTemplate,
  otherRootTemplate,
  pureQuadraticTemplate,
  twoNumbersTemplate,
} from './Q03.more';
import {
  conjugateRootTemplate,
  discriminantTemplate,
  equalRootsTemplate,
  exponentialTemplate,
  factorRootsTemplate,
  formFromRootsTemplate,
  natureTemplate,
  newEquationTemplate,
  plotFencingTemplate,
  shareFallsTemplate,
  specialRootsTemplate,
  squareRootTemplate,
  sumOfCubesTemplate,
  sumOfSquaresTemplate,
  sumProductTemplate,
  xPlusReciprocalTemplate,
} from './Q03.quadratic';

export const templates: Template[] = [
  // easy
  factorRootsTemplate,
  discriminantTemplate,
  sumProductTemplate,
  formFromRootsTemplate,
  pureQuadraticTemplate,
  otherRootTemplate,
  twoNumbersTemplate,
  // medium
  natureTemplate,
  equalRootsTemplate,
  specialRootsTemplate,
  sumOfSquaresTemplate,
  conjugateRootTemplate,
  plotFencingTemplate,
  leadingCoefficientTemplate,
  fourthPowerTemplate,
  nestedRootTemplate,
  // complex
  sumOfCubesTemplate,
  shareFallsTemplate,
  exponentialTemplate,
  xPlusReciprocalTemplate,
  squareRootTemplate,
  newEquationTemplate,
  lotPriceTemplate,
] as Template[];

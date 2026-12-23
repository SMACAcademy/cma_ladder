/**
 * Q27 Time and distance: question templates. Every template is a one-mark, four-option MCQ whose
 * wrong options are the results of named slips. The templates live in helper files so each stays
 * readable; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { averageLegsTemplate, convertSpeedTemplate, distanceTemplate, speedForRestTemplate, thereAndBackTemplate, timeTemplate } from './Q27.basics';
import { boatDistanceTemplate, roundTripTemplate, stillFromTimesTemplate, streamSpeedTemplate } from './Q27.boats';
import {
  catchUpTemplate,
  distanceApartTemplate,
  inverseRatioTemplate,
  lateEarlyTemplate,
  meetingClockTemplate,
  meetingPointTemplate,
  percentTimeTemplate,
  usualTimeTemplate,
} from './Q27.compare';
import { platformTemplate, poleTemplate, trainLengthTemplate, twoTrainsTemplate, walkerTemplate } from './Q27.trains';

export const templates: Template[] = [
  // easy
  convertSpeedTemplate,
  distanceTemplate,
  timeTemplate,
  averageLegsTemplate,
  inverseRatioTemplate,
  distanceApartTemplate,
  poleTemplate,
  boatDistanceTemplate,
  // medium
  thereAndBackTemplate,
  percentTimeTemplate,
  usualTimeTemplate,
  meetingPointTemplate,
  catchUpTemplate,
  platformTemplate,
  walkerTemplate,
  streamSpeedTemplate,
  // complex
  speedForRestTemplate,
  lateEarlyTemplate,
  meetingClockTemplate,
  trainLengthTemplate,
  twoTrainsTemplate,
  roundTripTemplate,
  stillFromTimesTemplate,
] as Template[];

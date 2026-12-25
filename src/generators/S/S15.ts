/** S15 Digital transformation for advantage: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { journeyTemplates } from './S15.journey';
import { stageTemplates } from './S15.stages';

export const templates: Template[] = [...stageTemplates, ...journeyTemplates];

/** C52 Decision trees: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { stageTemplates } from './C52.figures';
import { planTemplates } from './C52.plans';
import { wordTemplates } from './C52.words';

export const templates: Template[] = [...wordTemplates, ...stageTemplates, ...planTemplates];

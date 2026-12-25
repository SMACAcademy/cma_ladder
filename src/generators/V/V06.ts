/** V06 Social cost benefit analysis: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { projectTemplates } from './V06.projects';
import { valueTemplates } from './V06.values';
import { wordTemplates } from './V06.words';

export const templates: Template[] = [...wordTemplates, ...valueTemplates, ...projectTemplates];

/** T23 Project planning, life cycle, Gantt charts and project software: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T23.figures';
import { wordTemplates } from './T23.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

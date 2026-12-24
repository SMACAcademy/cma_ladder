/** C31 Activity based costing in decisions: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C31.figures';
import { wordTemplates } from './C31.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

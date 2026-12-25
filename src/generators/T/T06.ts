/** T06 Material requirements and manufacturing resource planning: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T06.figures';
import { wordTemplates } from './T06.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

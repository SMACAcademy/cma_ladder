/** T26 PERT, three estimates and chances: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T26.figures';
import { wordTemplates } from './T26.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

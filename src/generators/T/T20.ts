/** T20 Lean operations and just in time: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T20.figures';
import { wordTemplates } from './T20.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

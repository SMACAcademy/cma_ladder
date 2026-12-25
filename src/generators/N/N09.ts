/** N09 Simulation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N09.figures';
import { wordTemplates } from './N09.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** T18 Simulation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T18.figures';
import { wordTemplates } from './T18.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** K09 Relevant costs: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K09.figures';
import { wordTemplates } from './K09.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

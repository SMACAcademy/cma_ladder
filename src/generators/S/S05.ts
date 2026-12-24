/** S05 Responsibility accounting driven by EVA: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './S05.figures';
import { wordTemplates } from './S05.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];

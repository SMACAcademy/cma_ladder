/** T03 Capacity planning: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T03.figures';
import { wordTemplates } from './T03.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

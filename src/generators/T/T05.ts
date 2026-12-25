/** T05 Aggregate planning: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T05.figures';
import { wordTemplates } from './T05.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

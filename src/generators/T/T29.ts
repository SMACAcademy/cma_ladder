/** T29 Spare parts management: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T29.figures';
import { wordTemplates } from './T29.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

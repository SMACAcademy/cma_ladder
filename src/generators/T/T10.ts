/** T10 Production planning and control: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T10.figures';
import { wordTemplates } from './T10.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

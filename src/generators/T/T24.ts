/** T24 Networks and the critical path: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T24.figures';
import { wordTemplates } from './T24.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

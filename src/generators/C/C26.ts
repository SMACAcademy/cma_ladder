/** C26 Labour variances: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C26.figures';
import { wordTemplates } from './C26.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

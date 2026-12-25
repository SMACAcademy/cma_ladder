/** N03 Duality and sensitivity: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N03.figures';
import { wordTemplates } from './N03.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** N07 Games with a saddle point, and dominance: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N07.figures';
import { wordTemplates } from './N07.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

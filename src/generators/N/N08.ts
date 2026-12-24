/** N08 Games with mixed strategies: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N08.figures';
import { wordTemplates } from './N08.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

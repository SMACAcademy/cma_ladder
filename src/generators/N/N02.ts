/** N02 The simplex method and special cases: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N02.figures';
import { wordTemplates } from './N02.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

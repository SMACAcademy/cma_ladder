/** N05 Transportation, special cases: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './N05.figures';
import { wordTemplates } from './N05.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

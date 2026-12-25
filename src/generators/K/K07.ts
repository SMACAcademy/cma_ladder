/** K07 Lean accounting: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './K07.figures';
import { wordTemplates } from './K07.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

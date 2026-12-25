/** T30 Stock when demand varies: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './T30.figures';
import { wordTemplates } from './T30.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

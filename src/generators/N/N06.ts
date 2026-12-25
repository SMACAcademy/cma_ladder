/** N06 Assignment and the travelling salesman: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './N06.figures';
import { wordTemplates } from './N06.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

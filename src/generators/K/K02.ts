/** K02 Cost control and cost reduction: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './K02.figures';
import { wordTemplates } from './K02.words';

export const templates: Template[] = [...wordTemplates, ...(figureTemplates as Template[])];

/** K04 Re-engineering and supply chain management: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './K04.figures';
import { wordTemplates } from './K04.words';

export const templates: Template[] = [...wordTemplates, ...(figureTemplates as Template[])];

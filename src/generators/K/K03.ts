/** K03 Value chain analysis and value engineering: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './K03.figures';
import { wordTemplates } from './K03.words';

export const templates: Template[] = [...wordTemplates, ...(figureTemplates as Template[])];

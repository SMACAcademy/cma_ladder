/** K01 Strategic cost management across the value chain: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './K01.figures';
import { wordTemplates } from './K01.words';

export const templates: Template[] = [...wordTemplates, ...(figureTemplates as Template[])];

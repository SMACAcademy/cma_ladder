/** A87 Earnings per share: all templates. */
import type { Template } from '../api';
import { figureTemplates } from './A87.figures';
import { tfTemplates, wordTemplates } from './A87.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

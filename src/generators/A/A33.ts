/** A33 Depreciation and amortisation: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './A33.figures';
import { wordTemplates } from './A33.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

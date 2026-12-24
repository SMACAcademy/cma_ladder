/** A34 Bad debts, provisions and discounts: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './A34.figures';
import { wordTemplates } from './A34.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

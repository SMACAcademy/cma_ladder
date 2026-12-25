/** V29 Diversification: naive and Markowitz. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { pairTemplates } from './V29.pairs';
import { setTemplates } from './V29.sets';
import { spreadTemplates } from './V29.spread';
import { wordTemplates } from './V29.words';

export const templates: Template[] = [...wordTemplates, ...spreadTemplates, ...pairTemplates, ...setTemplates];

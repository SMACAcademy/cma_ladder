/** V23 Mutual funds: parties, schemes and plans: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './V23.figures';
import { wordTemplates } from './V23.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

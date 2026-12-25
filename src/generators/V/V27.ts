/** V27 ETFs, REITs and InvITs: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './V27.figures';
import { wordTemplates } from './V27.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

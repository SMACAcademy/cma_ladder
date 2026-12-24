/** A36 Consignment, with invoice price, losses and commission: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './A36.figures';
import { wordTemplates } from './A36.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

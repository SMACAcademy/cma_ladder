/** F17 Weighted average and marginal cost of capital: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F17.figures';
import { wordTemplates } from './F17.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

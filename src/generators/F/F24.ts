/** F24 Managing receivables and payables: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F24.figures';
import { wordTemplates } from './F24.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

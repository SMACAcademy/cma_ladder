/** F19 Payback and accounting rate of return: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F19.figures';
import { wordTemplates } from './F19.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

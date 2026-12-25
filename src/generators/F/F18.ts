/** F18 Capital budgeting: the process and the cash flows: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F18.figures';
import { wordTemplates } from './F18.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

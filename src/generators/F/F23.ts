/** F23 Estimating the working capital needed: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F23.figures';
import { wordTemplates } from './F23.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

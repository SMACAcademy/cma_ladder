/** F11 Statements built from ratios: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F11.figures';
import { wordTemplates } from './F11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

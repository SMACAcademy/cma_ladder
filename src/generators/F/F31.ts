/** F31 Dividend decisions and theories: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F31.figures';
import { wordTemplates } from './F31.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

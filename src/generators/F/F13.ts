/** F13 Fund flow statement: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F13.figures';
import { wordTemplates } from './F13.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** A77 Cash flow statement of a company: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A77.figures';
import { wordTemplates } from './A77.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** A63 AS 16, borrowing costs: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A63.figures';
import { wordTemplates } from './A63.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

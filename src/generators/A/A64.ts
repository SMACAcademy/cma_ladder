/** A64 AS 22, taxes on income: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A64.figures';
import { wordTemplates } from './A64.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

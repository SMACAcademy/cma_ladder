/** A61 AS 11, changes in foreign exchange rates: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A61.figures';
import { wordTemplates } from './A61.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

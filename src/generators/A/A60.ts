/** A60 AS 10, property, plant and equipment: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A60.figures';
import { wordTemplates } from './A60.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

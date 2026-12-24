/** A62 AS 12, government grants: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A62.figures';
import { wordTemplates } from './A62.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

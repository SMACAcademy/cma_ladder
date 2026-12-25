/** A84 Inventories, Ind AS 2 and AS 2: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A84.figures';
import { tfTemplates, wordTemplates } from './A84.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

/** A88 Provisions and contingencies, Ind AS 37 and AS 29: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A88.figures';
import { tfTemplates, wordTemplates } from './A88.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

/** A86 Employee benefits, Ind AS 19 and AS 15: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A86.figures';
import { tfTemplates, wordTemplates } from './A86.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

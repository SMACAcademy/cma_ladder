/** A54 Departmental accounts and transfers between departments: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A54.figures';
import { tfTemplates, wordTemplates } from './A54.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

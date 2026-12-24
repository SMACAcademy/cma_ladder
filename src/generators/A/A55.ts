/** A55 Insurance claim for loss of stock: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A55.figures';
import { tfTemplates, wordTemplates } from './A55.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

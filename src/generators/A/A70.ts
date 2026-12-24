/** A70 Debentures: every kind of issue, interest and discount: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A70.figures';
import { tfTemplates, wordTemplates } from './A70.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

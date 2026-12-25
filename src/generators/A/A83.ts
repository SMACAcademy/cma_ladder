/** A83 Conceptual framework, and presentation under Ind AS 1: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A83.figures';
import { tfTemplates, wordTemplates } from './A83.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

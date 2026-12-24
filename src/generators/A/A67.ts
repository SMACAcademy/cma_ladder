/** A67 Employee stock options and stock purchase schemes: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A67.figures';
import { tfTemplates, wordTemplates } from './A67.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

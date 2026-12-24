/** A52 Dependent branches: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A52.figures';
import { tfTemplates, wordTemplates } from './A52.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];

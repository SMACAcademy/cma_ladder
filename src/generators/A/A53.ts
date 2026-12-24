import type { Template } from '../api';
import { figureTemplates } from './A53.figures';
import { tfTemplates, wordTemplates } from './A53.words';

/** A53 Independent branches and foreign branches: question templates. Only this file is picked up by the catalogue. */
export const templates: Template[] = [...wordTemplates, ...tfTemplates, ...figureTemplates];

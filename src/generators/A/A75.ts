/** A75 Division II of Schedule III: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A75.figures';
import { wordTemplates } from './A75.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

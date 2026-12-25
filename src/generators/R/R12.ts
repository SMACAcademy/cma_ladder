/** R12 Raising foreign currency: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './R12.figures';
import { wordTemplates } from './R12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

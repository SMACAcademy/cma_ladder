/** T08 Product design, product life cycle and design thinking: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T08.figures';
import { wordTemplates } from './T08.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

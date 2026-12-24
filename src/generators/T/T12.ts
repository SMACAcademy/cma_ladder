/** T12 Linear programming by graph: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T12.figures';
import { wordTemplates } from './T12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** N01 Linear programming: models and the graph: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N01.figures';
import { wordTemplates } from './N01.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

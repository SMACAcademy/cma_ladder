/** K08 Six Sigma: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './K08.figures';
import { wordTemplates } from './K08.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

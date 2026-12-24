/** K05 Quality in a competitive market, and total quality management: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './K05.figures';
import { wordTemplates } from './K05.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

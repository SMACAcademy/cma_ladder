/** N04 Transportation, from the first plan to the best: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N04.figures';
import { wordTemplates } from './N04.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

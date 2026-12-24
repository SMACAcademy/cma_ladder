/** C38 Transfer prices: methods and goal congruence: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C38.figures';
import { wordTemplates } from './C38.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

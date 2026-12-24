/** N15 Optimising within a limit: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N15.figures';
import { wordTemplates } from './N15.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

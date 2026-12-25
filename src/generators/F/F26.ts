/** F26 Managing cash: motives and models: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F26.figures';
import { wordTemplates } from './F26.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

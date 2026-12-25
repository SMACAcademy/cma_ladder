/** K14 Transfer pricing: methods and the general rule: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K14.figures';
import { wordTemplates } from './K14.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

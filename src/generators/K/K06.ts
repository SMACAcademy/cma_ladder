/** K06 Cost of quality: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K06.figures';
import { wordTemplates } from './K06.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

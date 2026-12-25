/** K11 Shut down, sell or process further, and product mix: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K11.figures';
import { wordTemplates } from './K11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

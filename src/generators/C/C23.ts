/** C23 Cost, volume and profit; margin of safety: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C23.figures';
import { wordTemplates } from './C23.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

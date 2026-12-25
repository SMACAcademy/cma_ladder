/** R22 Digital assets, regulation and governance: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './R22.figures';
import { wordTemplates } from './R22.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

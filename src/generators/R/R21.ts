/** R21 Digital finance, digital money and payments: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './R21.figures';
import { wordTemplates } from './R21.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

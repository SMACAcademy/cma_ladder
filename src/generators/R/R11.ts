/** R11 International financial institutions and markets: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './R11.figures';
import { wordTemplates } from './R11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

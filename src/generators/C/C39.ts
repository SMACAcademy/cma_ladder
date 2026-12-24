/** C39 Setting a transfer price, at home and abroad: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C39.figures';
import { wordTemplates } from './C39.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

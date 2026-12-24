/** K10 Make or buy, outsourcing and special orders: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K10.figures';
import { wordTemplates } from './K10.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

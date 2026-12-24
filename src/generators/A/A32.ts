/** A32 Rectification of errors: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A32.figures';
import { wordTemplates } from './A32.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

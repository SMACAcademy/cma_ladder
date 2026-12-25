/** A73 Statement of Profit and Loss under Schedule III: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A73.figures';
import { wordTemplates } from './A73.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

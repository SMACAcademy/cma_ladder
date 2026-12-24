/** F10 Ratios: meaning, working and reading: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F10.figures';
import { wordTemplates } from './F10.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

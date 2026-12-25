/** F12 Financial scores: Altman, Beneish and Piotroski: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F12.figures';
import { wordTemplates } from './F12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** F30 Leverage and EBIT-EPS analysis: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F30.figures';
import { wordTemplates } from './F30.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

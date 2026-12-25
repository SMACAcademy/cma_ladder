/** F02 Time value of money, and growth rates: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F02.figures';
import { wordTemplates } from './F02.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

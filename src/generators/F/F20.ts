/** F20 NPV, IRR, profitability index and discounted payback: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F20.figures';
import { wordTemplates } from './F20.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

/** F22 Working capital: policy, operating cycle and cash cycle: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F22.figures';
import { wordTemplates } from './F22.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

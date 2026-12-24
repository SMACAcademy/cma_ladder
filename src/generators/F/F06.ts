/** F06 Capital market: instruments and ways to issue them: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './F06.figures';
import { wordTemplates } from './F06.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];

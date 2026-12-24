/** F05 Alternative investment funds, and the rules of SEBI: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './F05.figures';
import { wordTemplates } from './F05.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];

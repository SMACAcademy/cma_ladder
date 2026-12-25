/** F07 Trading, depositories, insider trading and credit rating: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './F07.figures';
import { wordTemplates } from './F07.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];

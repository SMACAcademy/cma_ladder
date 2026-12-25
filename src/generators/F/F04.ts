/** F04 Reserve Bank, banks, NBFCs, insurers and pension funds: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './F04.figures';
import { wordTemplates } from './F04.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];

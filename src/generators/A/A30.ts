/** A30 Accounting cycle, codes, journal, ledger and trial balance: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './A30.figures';
import { wordTemplates } from './A30.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

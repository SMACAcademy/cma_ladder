/** R01 Financial risks, their management and value at risk: all question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { creditTemplates } from './R01.credit';
import { marketTemplates } from './R01.market';
import { wordTemplates } from './R01.words';

export const templates: Template[] = [...wordTemplates, ...marketTemplates, ...creditTemplates];

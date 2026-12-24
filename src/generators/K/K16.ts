/** K16 Target costing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { closingTemplates } from './K16.closing';
import { targetTemplates } from './K16.figures';
import { wordTemplates } from './K16.words';

export const templates: Template[] = [...wordTemplates, ...targetTemplates, ...closingTemplates];

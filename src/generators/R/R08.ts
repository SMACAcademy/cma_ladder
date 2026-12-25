/** R08 Interest rate and credit default swaps: all templates. */
import type { Template } from '../api';
import { gainTemplates } from './R08.gain';
import { payTemplates } from './R08.pay';
import { wordTemplates } from './R08.words';

export const templates: Template[] = [...wordTemplates, ...gainTemplates, ...payTemplates];

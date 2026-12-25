/** R10 Caps, floors and collars: all templates. */
import type { Template } from '../api';
import { payTemplates } from './R10.pay';
import { toolTemplates } from './R10.tools';
import { wordTemplates } from './R10.words';

export const templates: Template[] = [...wordTemplates, ...payTemplates, ...toolTemplates];

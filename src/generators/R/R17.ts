/** R17 Currency futures, options and swaps. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { futuresTemplates } from './R17.futures';
import { optionTemplates } from './R17.options';
import { swapTemplates } from './R17.swaps';
import { wordTemplates } from './R17.words';

export const templates: Template[] = [...wordTemplates, ...futuresTemplates, ...optionTemplates, ...swapTemplates];

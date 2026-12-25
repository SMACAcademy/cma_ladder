/** R04 Options: features, pay-off and value. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { resultTemplates } from './R04.result';
import { useTemplates } from './R04.uses';
import { valueTemplates } from './R04.value';
import { wordTemplates } from './R04.words';

export const templates: Template[] = [...wordTemplates, ...valueTemplates, ...resultTemplates, ...useTemplates];

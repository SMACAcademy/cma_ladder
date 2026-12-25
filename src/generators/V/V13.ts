/** V13 Lease or buy. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { choiceTemplates } from './V13.choice';
import { partTemplates } from './V13.parts';
import { wordTemplates } from './V13.words';

export const templates: Template[] = [...wordTemplates, ...partTemplates, ...choiceTemplates];

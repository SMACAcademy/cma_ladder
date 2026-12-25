/** R05 Option strategies: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { choiceTemplates } from './R05.choice';
import { spreadTemplates } from './R05.spreads';
import { swingTemplates } from './R05.swings';
import { wordTemplates } from './R05.words';

export const templates: Template[] = [...wordTemplates, ...swingTemplates, ...spreadTemplates, ...choiceTemplates];

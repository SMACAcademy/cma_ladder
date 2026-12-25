/** K17 Product life cycle costing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { choiceTemplates } from './K17.choices';
import { lifeTemplates } from './K17.life';
import { wordTemplates } from './K17.words';

export const templates: Template[] = [...wordTemplates, ...lifeTemplates, ...choiceTemplates];

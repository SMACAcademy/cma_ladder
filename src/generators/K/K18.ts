/** K18 Asset life cycle costing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { choiceTemplates } from './K18.choices';
import { lifeTemplates } from './K18.life';
import { wordTemplates } from './K18.words';

export const templates: Template[] = [...wordTemplates, ...lifeTemplates, ...choiceTemplates];

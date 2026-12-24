/** S10 Stages and alternatives in strategic planning: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { decideTemplates } from './S10.decide';
import { planTemplates } from './S10.plan';

export const templates: Template[] = [...planTemplates, ...decideTemplates];

/** S11 Strategies for each function of the business: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { peopleTemplates } from './S11.people';
import { workTemplates } from './S11.work';

export const templates: Template[] = [...workTemplates, ...peopleTemplates];

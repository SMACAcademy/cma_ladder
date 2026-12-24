/** S03 Organisational genomics, and goals of people and firm: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { changeTemplates } from './S03.change';
import { peopleTemplates } from './S03.people';

export const templates: Template[] = [...peopleTemplates, ...changeTemplates];

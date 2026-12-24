/** S14 Management, operational and task control, and goal congruence: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { controlTemplates } from './S14.control';
import { goalTemplates } from './S14.goals';

export const templates: Template[] = [...controlTemplates, ...goalTemplates];

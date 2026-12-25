/** U12 Cost audit: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { limitTemplates } from './U12.limits';
import { stepTemplates } from './U12.steps';

export const templates: Template[] = [...limitTemplates, ...stepTemplates];

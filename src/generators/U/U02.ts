/** U02 Standards on Auditing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { forceTemplates } from './U02.force';
import { useTemplates } from './U02.use';

export const templates: Template[] = [...forceTemplates, ...useTemplates];

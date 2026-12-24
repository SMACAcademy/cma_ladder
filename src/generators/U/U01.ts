/** U01 Auditing: nature, scope, aims and kinds: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { kindsTemplates } from './U01.kinds';
import { natureTemplates } from './U01.nature';

export const templates: Template[] = [...natureTemplates, ...kindsTemplates];

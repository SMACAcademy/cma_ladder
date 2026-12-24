/** C29 Management accounting and the management accountant: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { natureTemplates } from './C29.nature';
import { roleTemplates } from './C29.role';

export const templates: Template[] = [...natureTemplates, ...roleTemplates];

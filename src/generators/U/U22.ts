/** U22 Audit of co-operative societies and local bodies: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { localTemplates } from './U22.local';
import { societyTemplates } from './U22.society';

export const templates: Template[] = [...societyTemplates, ...localTemplates];

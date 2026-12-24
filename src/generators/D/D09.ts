/** D09 XBRL, cloud, business intelligence, AI and automation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { machineTemplates } from './D09.machines';
import { taggingTemplates } from './D09.tagging';

export const templates: Template[] = [...taggingTemplates, ...machineTemplates];

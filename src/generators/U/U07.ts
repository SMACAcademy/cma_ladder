/** U07 Technology in audit, and the audit trail: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { systemTemplates } from './U07.system';
import { trailTemplates } from './U07.trail';

export const templates: Template[] = [...systemTemplates, ...trailTemplates];

/** U05 Internal audit, and internal financial controls: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { auditTemplates } from './U05.audit';
import { ifcTemplates } from './U05.ifc';

export const templates: Template[] = [...auditTemplates, ...ifcTemplates];

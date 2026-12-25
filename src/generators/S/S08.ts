/** S08 SWOTC analysis: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { cellTemplates } from './S08.cells';
import { useTemplates } from './S08.use';

export const templates: Template[] = [...cellTemplates, ...useTemplates];

/** U19 Reporting on internal financial controls, and the NFRA: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { controlTemplates } from './U19.controls';
import { nfraTemplates } from './U19.nfra';

export const templates: Template[] = [...controlTemplates, ...nfraTemplates];

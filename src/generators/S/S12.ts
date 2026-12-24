/** S12 Structure, and strategic business units: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { typeTemplates } from './S12.types';
import { unitTemplates } from './S12.units';

export const templates: Template[] = [...typeTemplates, ...unitTemplates];

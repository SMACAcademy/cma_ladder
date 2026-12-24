/** D01 Data: nature, kinds, digitisation and use in decisions: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { kindTemplates } from './D01.kinds';
import { useTemplates } from './D01.use';

export const templates: Template[] = [...kindTemplates, ...useTemplates];

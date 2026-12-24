/** S01 Strategy and strategic management: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { advantageTemplates } from './S01.advantage';
import { natureTemplates } from './S01.nature';
import { processTemplates } from './S01.process';

export const templates: Template[] = [...natureTemplates, ...advantageTemplates, ...processTemplates];

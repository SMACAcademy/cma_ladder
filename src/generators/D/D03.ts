/** D03 Data processing and organisation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { chanceTemplates } from './D03.chance';
import { processTemplates } from './D03.process';

export const templates: Template[] = [...processTemplates, ...chanceTemplates];

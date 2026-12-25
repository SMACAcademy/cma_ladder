/** D04 Data cleaning and validation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { cleanTemplates } from './D04.clean';
import { checkTemplates } from './D04.checks';

export const templates: Template[] = [...cleanTemplates, ...checkTemplates];

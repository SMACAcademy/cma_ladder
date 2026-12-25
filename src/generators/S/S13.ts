/** S13 Business process re-engineering: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { designTemplates } from './S13.design';
import { ideaTemplates } from './S13.idea';

export const templates: Template[] = [...ideaTemplates, ...designTemplates];

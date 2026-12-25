/** S16 Innovation and disruptive business models: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { ideaTemplates } from './S16.ideas';
import { toolTemplates } from './S16.tools';

export const templates: Template[] = [...ideaTemplates, ...toolTemplates];

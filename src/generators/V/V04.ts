/** V04 Inflation in capital budgeting: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { flowTemplates } from './V04.flows';
import { projectTemplates } from './V04.projects';
import { wordTemplates } from './V04.words';

export const templates: Template[] = [...wordTemplates, ...flowTemplates, ...projectTemplates];

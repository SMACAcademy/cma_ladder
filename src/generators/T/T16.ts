/** T16 Scheduling and sequencing of jobs: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T16.figures';
import { wordTemplates } from './T16.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

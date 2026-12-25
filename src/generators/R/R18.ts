/** R18 Transaction exposure: choosing the hedge. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { coverTemplates } from './R18.cover';
import { openTemplates } from './R18.open';
import { wordTemplates } from './R18.words';

export const templates: Template[] = [...wordTemplates, ...openTemplates, ...coverTemplates];

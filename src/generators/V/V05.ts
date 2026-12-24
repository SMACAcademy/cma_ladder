/** V05 Capital rationing and integer programming: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { lineTemplates } from './V05.lines';
import { setTemplates } from './V05.sets';
import { wordTemplates } from './V05.words';

export const templates: Template[] = [...wordTemplates, ...setTemplates, ...lineTemplates];

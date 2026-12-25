/** V35 Measures of portfolio performance. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { ratioTemplates } from './V35.ratio';
import { splitTemplates } from './V35.split';
import { wordTemplates } from './V35.words';

export const templates: Template[] = [...wordTemplates, ...ratioTemplates, ...splitTemplates];

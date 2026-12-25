/** V26 Judging a mutual fund. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { costTemplates } from './V26.cost';
import { returnTemplates } from './V26.return';
import { wordTemplates } from './V26.words';

export const templates: Template[] = [...wordTemplates, ...returnTemplates, ...costTemplates];

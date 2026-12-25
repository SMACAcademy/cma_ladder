/** V02 NPV against IRR, and the modified IRR. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { conflictTemplates } from './V02.conflict';
import { modifiedTemplates } from './V02.modified';
import { wordTemplates } from './V02.words';

export const templates: Template[] = [...wordTemplates, ...conflictTemplates, ...modifiedTemplates];

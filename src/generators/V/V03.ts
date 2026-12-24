/** V03 Unequal lives, replacement and abandonment. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { chainTemplates } from './V03.chains';
import { leaveTemplates } from './V03.leave';
import { wordTemplates } from './V03.words';

export const templates: Template[] = [...wordTemplates, ...chainTemplates, ...leaveTemplates];

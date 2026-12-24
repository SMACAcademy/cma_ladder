/** V09 Decision trees for projects: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { choiceTemplates } from './V09.choices';
import { treeTemplates } from './V09.trees';
import { wordTemplates } from './V09.words';

export const templates: Template[] = [...wordTemplates, ...treeTemplates, ...choiceTemplates];

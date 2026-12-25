/** V10 Real options: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { formulaTemplates } from './V10.formula';
import { treeTemplates } from './V10.trees';
import { wordTemplates } from './V10.words';

export const templates: Template[] = [...wordTemplates, ...treeTemplates, ...formulaTemplates];

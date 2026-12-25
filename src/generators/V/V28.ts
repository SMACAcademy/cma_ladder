/** V28 Return and risk of a portfolio. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { matrixTemplates } from './V28.matrix';
import { returnTemplates } from './V28.returns';
import { splitTemplates } from './V28.split';
import { wordTemplates } from './V28.words';

export const templates: Template[] = [...wordTemplates, ...returnTemplates, ...matrixTemplates, ...splitTemplates];

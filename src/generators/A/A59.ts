/** A59 GAAP, accounting standards, Ind AS and AS 1: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A59.figures';
import { wordTemplates } from './A59.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

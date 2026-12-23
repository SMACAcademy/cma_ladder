/**
 * C01 Cost accounting: meaning, purpose and use in decisions: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C01.figures';
import { wordTemplates } from './C01.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];

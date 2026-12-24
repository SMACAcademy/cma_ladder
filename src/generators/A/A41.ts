/**
 * A41 Incomplete records: building the final accounts: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A41.figures';
import { wordTemplates } from './A41.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
